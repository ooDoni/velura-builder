import React, { useEffect, useState } from 'react'
import { FaDiscord } from 'react-icons/fa'
import { Panel, SectionTitle, Modal } from './ui'
import { buildTitle, sanitize } from './model'
import { randomHex } from './links'
import './discord.css'

async function api(path, method='GET', tag, body) {
  const headers = { 'X-Velura':'library' }
  if (tag) headers['X-Velura-View'] = tag
  if (body) headers['Content-Type'] = 'application/json'
  const res = await fetch('/api/discord/'+path, {
    method, headers, body:body && JSON.stringify(body), credentials:'same-origin',
    redirect:'error', cache:'no-store', signal:AbortSignal.timeout(18000),
  })
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.error || 'Could not load your library.'), {status:res.status})
  return data
}

export default function DiscordLibrary({build, onLoad, result, needsCopy}) {
  const [account,setAccount] = useState(null)
  const [items,setItems] = useState([])
  const [busy,setBusy] = useState(false)
  const [confirm,setConfirm] = useState(null)
  const [notice,setNotice] = useState(
    result==='failed' ? 'Discord could not verify your account. Please try again.' :
    result==='cancelled' ? 'Connection cancelled.' : '')
  const user = account?.user
  async function run(action,clear=true) {
    if (busy) return
    setBusy(true)
    if (clear) setNotice('')
    try {
      await action()
    } catch (e) {
      if ([401,403].includes(e.status)) {
        setAccount(null)
        setItems([])
      }
      setNotice(e.status ? e.message : 'Could not reach the library. Your browser saves are still available.')
    } finally {
      setBusy(false)
    }
  }
  async function refresh() {
    setItems([])
    const data = await api('account')
    setAccount(data)
    if (data.user) setItems((await api('builds','GET',data.user.tag)).items)
  }
  useEffect(()=>{
    run(refresh,false)
  },[])
  async function connect() {
    const {url} = await api('start','POST')
    const next = new URL(url)
    if (next.origin !== 'https://discord.com' || next.pathname !== '/oauth2/authorize') throw Error()
    location.assign(next.href)
  }
  async function logout() {
    await api('logout','POST',user.tag)
    setAccount({configured:true,user:null})
    setItems([])
    setNotice('Disconnected. Copies you opened or saved in this browser remain here.')
  }
  async function save(item) {
    const data = {build:sanitize(build),revision:item?.revision || 0}
    await api('builds/'+(item?.id || randomHex(16)), 'PUT', user.tag, data)
    setNotice('Private copy saved.')
    await refresh()
  }
  async function remove(item) {
    await api('builds/'+item.id+'?revision='+item.revision, 'DELETE', user.tag)
    setNotice('Private copy deleted.')
    await refresh()
  }
  async function open(item) {
    const data = await api('builds/'+item.id, 'GET', user.tag)
    onLoad(sanitize(data.build))
  }
  if (account?.configured === false) return null
  if (!account && !notice) return null
  return (
    <Panel className="discord-library" aria-busy={busy}>
      <SectionTitle icon={FaDiscord} action={
        <button disabled={busy} className="text-link" onClick={()=>run(refresh)}>Refresh</button>
      }>Discord library</SectionTitle>
      {account && !user && <div className="discord-row">
        <p>{needsCopy
          ? 'Signing in reloads the page. Save your changes in the Builder first if you want to keep them.'
          : 'Keep private builds across devices. Discord shares your identity. Only builds you choose are saved online.'}</p>
        <button className="btn primary" disabled={busy} onClick={()=>run(connect)}>
          {needsCopy ? 'Connect Discord without saving' : 'Connect Discord'}
        </button>
      </div>}
      {user && <>
        <div className="discord-row">
          <p>Connected as <strong>@{user.name}</strong> · {items.length} / 100</p>
          <button className="text-link" disabled={busy} onClick={()=>run(logout)}>Disconnect</button>
        </div>
        <div className="discord-row">
          <p>Current build · <strong>{buildTitle(build)}</strong></p>
          <button className="btn primary" disabled={busy || items.length>=100} onClick={()=>run(()=>save())}>Save a private copy</button>
        </div>
        {items.length>0 && <p>Open a copy to edit it on this device. Choose Replace to save your changes here.</p>}
        {items.map(item => <div key={item.id} className="discord-row discord-entry">
          <p><strong>{buildTitle(item)}</strong> · {item.className || 'No class'} · Canto {item.canto ?? '–'}
            <small>{new Date(item.updated).toLocaleString()}</small></p>
          <div className="actions">
            <button className="btn" disabled={busy} onClick={()=>run(()=>open(item))}>Open a copy</button>
            <button className="btn" disabled={busy} onClick={()=>setConfirm({item,replace:true})}>Replace</button>
            <button className="text-link" disabled={busy} onClick={()=>setConfirm({item})}>Delete</button>
          </div>
        </div>)}
      </>}
      {notice && <p role="status">{notice}</p>}
      {confirm && <Modal title={confirm.replace?'Replace private build?':'Delete private build?'} onClose={()=>setConfirm(null)}>
        <p>{confirm.replace ? 'Replace “'+buildTitle(confirm.item)+'” with “'+buildTitle(build)+'”?' :
          'Delete “'+buildTitle(confirm.item)+'” from your Discord library?'} Browser saves and public links stay unchanged.</p>
        <div className="actions">
          <button className="btn" onClick={()=>setConfirm(null)}>Cancel</button>
          <button className="btn primary" onClick={()=>{
            setConfirm(null)
            run(()=>confirm.replace?save(confirm.item):remove(confirm.item))
          }}>{confirm.replace?'Replace':'Delete'}</button>
        </div>
      </Modal>}
    </Panel>
  )
}
