import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { FaDiscord } from 'react-icons/fa'
import { X, ArrowUpRight, Undo2, Redo2, RotateCcw, TriangleAlert } from 'lucide-react'
import './style.css'
import { Glyph } from './Glyph'
import { Summary } from './Summary.jsx'
import { Character } from './Character'
import { Equipment } from './Equipment.jsx'
import { hands } from './weapons.js'
import { Weapons } from './Weapons.jsx'
import { WeaponPicker } from './WeaponPicker.jsx'
import { Cards } from './Deck'
import Credits from './Credits'
import { StatHints } from './StatHint'
import { readWikiLocation } from './wikiLinks.js'
import { Compendium, byName } from './Catalog'
import { classLevel } from './choices.js'
import { classKeys, changeClass, classBlock } from './classPlan.js'
import { ImportBuild, BuildMeta, BuildForm, MyBuilds, Share } from './Builds'
import { Panel, Modal, trello } from './ui'
import Help from './Help'
import { WorldMap } from './WorldMap'
import { ThemePicker } from './ThemePicker'
import {
  showcase,
  empty,
  sanitize,
  deserialize,
  classes,
  cards,
  canPickCard,
} from './model'

import '@fontsource/source-serif-4/latin-400.css'
import '@fontsource/source-serif-4/latin-400-italic.css'
import '@fontsource/source-serif-4/latin-600.css'
import '@fontsource/source-serif-4/latin-700.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-500.css'
import '@fontsource/source-sans-3/latin-500-italic.css'
import '@fontsource/source-sans-3/latin-600.css'
import '@fontsource/source-sans-3/latin-700.css'
import './planner.css'
import './frames.css'
import './stats.css'
import './toolbar.css'
import './atlas.css'
import './velura.css'
import './choice.css'
import './summary.css'
import './wiki.css'
import './cardViews.css'
import './themes.css'
import './rarity.css'
import { isLinked, linkPath, linkId, hasEditor, openLink, publishBuild, unpublish, randomHex } from './links'

const hosted = !!document.querySelector('meta[name="velura-build-service"]')
const incoming = hosted && !location.hash.startsWith('#b=') ? linkId(location.href) : null

const tabs = ['Stats', 'Cards', 'Equipment', 'Weapons', 'Summary']
const tabIcons = ['Resolve', 'Remnants', 'Head', 'Temper', 'Manual']
const nav = ['Builder', 'Wiki', 'Map', 'My Builds', 'Credits']
const mapPage = nav.indexOf('Map')
const discordResult = hosted && new URLSearchParams(location.search).get('discord')
const onMap = () => /^\/map\/?$/.test(location.pathname)
const blank = sanitize(empty)
const savesKey = 'velura:saved:1'
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
function write(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
function library() {
  const saved = read(savesKey)
  return Array.isArray(saved)
    ? saved.filter((s) => s?.build && s.id).map((s) => ({
        ...s, build: sanitize(s.build),
      }))
    : []
}
function Header({ page, go, help }) {
  return (
    <header className="site-header">
      <nav aria-label="Navigation">
        {nav.map((name, i) => (
          <button
            key={name}
            className={page === i ? 'active' : ''}
            onClick={() => go(i)}
            aria-current={page === i ? 'page' : undefined}
          >
            {name}
          </button>
        ))}
        <a href={trello} target="_blank" rel="noreferrer">
          Trello <ArrowUpRight size={12} />
        </a>
        <a href="https://discord.gg/velura" className="community-discord" target="_blank"
          rel="noopener noreferrer" title="Velura Discord" aria-label="Velura Discord">
          <FaDiscord size={18} aria-hidden="true" /><span>Velura Discord</span>
        </a>
        <button onClick={help}>Help</button>
      </nav>
      <ThemePicker />
      <button onClick={() => go(0)} className="brand" aria-label="Velura Builder">
        <img alt="Velura" className="wordmark" src="/art/velura.png" />
        <img alt="" className="moon-emblem" src="/art/moon.png" />
        <span>Builder</span>
      </button>
    </header>
  )
}
function App() {
  // A build lives only in this tab until the player explicitly saves it.
  const [state, setState] = useState({ id: null, build: blank })
  const { build, id } = state
  const [saved, setSaved] = useState(library)
  const current = saved.find((item) => item.id === id)
  const linked = hosted && isLinked(current)
  const owner = linked && hasEditor(id)
  const publicId = linked ? id : state.originId
  const dirty = JSON.stringify(build) !== JSON.stringify(current?.build ?? state.original ?? blank)
  const [opening, setOpening] = useState(Boolean(incoming))
  const [page, setPage] = useState(() => readWikiLocation(location) ? 1 : onMap() ? mapPage : discordResult ? nav.indexOf('My Builds') : 0)
  const [tab, changeTab] = useState(0)
  const [hand, setHand] = useState(0)
  function editHand(index) {
    setHand(index)
    open('pick-weapon')
  }
  function setTab(index) {
    changeTab(index)
    const controls = document.querySelector('.builder-tools')
    if (controls?.getBoundingClientRect().top < 0) {
      window.scrollTo(0, Math.max(0, controls.offsetTop - 12))
    }
  }
  const [version, setVersion] = useState(0)
  const [modal, setModal] = useState(null)
  const [past, setPast] = useState([])
  const [future, setFuture] = useState([])
  const [toast, setToast] = useState('')
  const timeout = useRef(),
    lastAction = useRef({})
  const notify = (message) => {
    setToast(message)
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setToast(''), 3000)
  }
  const close = () => setModal(null)
  const open = (type) => setModal({ type })
  const confirm = (title, text, action, label = 'Confirm') =>
    setModal({ type: 'confirm', title, text, action, label })
  const go = (p) => {
    setPage(p)
    window.scrollTo(0, 0)
    close()
  }
  function push(next, key) {
    if (JSON.stringify(next) === JSON.stringify(state)) return
    const now = Date.now()
    if (!key || key !== lastAction.current.key || now - lastAction.current.time > 500) {
      setPast((prev) => [...prev.slice(-79), state])
    }
    lastAction.current = { key, time: now }
    setFuture([])
    setState(next)
  }
  function undo(redo = false) {
    const source = redo ? future : past
    if (!source.length) return
    lastAction.current = {}
    setState(source.at(-1))
    if (redo) {
      setFuture(source.slice(0, -1))
      setPast([...past, state])
    } else {
      setPast(source.slice(0, -1))
      setFuture([...future, state])
    }
  }
  function change(patch, value) {
    if (typeof patch === 'string') patch = { [patch]: value }
    const drag =
      patch.points && Object.keys(patch.points).filter((k) => patch.points[k] !== build.points[k])
    push({ ...state, build: sanitize({ ...build, ...patch }) }, drag?.length === 1 ? drag[0] : 'name' in patch ? 'name' : 'notes' in patch ? 'notes' : null)
  }
  function load(build, id = null) {
    push({ build: sanitize(build), id })
    setHand(0)
    setTab(0)
    setVersion((v) => v + 1)
    go(0)
  }
  useEffect(() => {
    if (!incoming) return
    let cancelled = false
    openLink(incoming).then((remote) => {
      if (cancelled) return
      if (hasEditor(incoming)) {
        const local = saved.find((entry) => entry.id === incoming)
        const entry = { ...remote, date: local?.date ?? Date.now() }
        remember(entry)
        setState({ id: incoming, build: remote.build })
      } else {
        setState({ id: null, originId: incoming, original: remote.build, build: remote.build })
      }
    }).catch((error) => {
      if (!cancelled) setModal({ type: 'link-error', message: error.message })
    }).finally(() => {
      if (!cancelled) setOpening(false)
    })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    // Returning from another document can revive a frozen copy of the page.
    function revisit(event) { if (event.persisted) location.reload() }
    window.addEventListener('pageshow', revisit)
    return () => window.removeEventListener('pageshow', revisit)
  }, [])
  useEffect(() => {
    if (opening) return
    if (location.protocol !== 'file:' && !location.hash.startsWith('#b=')) {
      const path = page === 1 ? (readWikiLocation(location) ? location.pathname : '/wiki') : page === mapPage ? '/map' : publicId ? linkPath(publicId) : '/'
      if (location.pathname !== path || (discordResult && location.search.includes('discord='))) history.replaceState(null, '', path + (onMap() && page === mapPage ? location.search : ''))
    }
    if (location.protocol === 'file:') {
      if (page === 1 && !readWikiLocation(location)) history.replaceState(null, '', '#wiki')
      else if (page !== 1 && location.hash.startsWith('#wiki')) history.replaceState(null, '', location.pathname + location.search)
    }
  }, [opening, publicId, page])
  useEffect(() => {
    function navigate() { setPage(readWikiLocation(location) ? 1 : onMap() ? mapPage : 0) }
    window.addEventListener('popstate', navigate)
    window.addEventListener('hashchange', navigate)
    return () => {
      window.removeEventListener('popstate', navigate)
      window.removeEventListener('hashchange', navigate)
    }
  }, [])
  useEffect(() => {
    function receive() {
      if (!location.hash.startsWith('#b=')) return
      const fromLink = deserialize(location.hash.slice(3))
      history.replaceState(null, '', location.pathname + location.search)
      if (fromLink) {
        load(fromLink)
        notify('Shared build opened. Save it to keep a copy.')
      } else notify('Invalid build link.')
    }
    receive()
    window.addEventListener('hashchange', receive)
    return () => window.removeEventListener('hashchange', receive)
  }, [state])
  useEffect(() => {
    function shortcuts(e) {
      if (
        opening ||
        modal ||
        document.querySelector('dialog[open]') ||
        page !== 0 ||
        !(e.ctrlKey || e.metaKey) ||
        (e.key.toLowerCase() !== 's' && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))
      )
        return
      if (e.key.toLowerCase() === 'z') {
        e.preventDefault()
        undo(e.shiftKey)
      }
      if (e.key.toLowerCase() === 'y') {
        e.preventDefault()
        undo(true)
      }
      if (e.key.toLowerCase() === 's') {
        e.preventDefault()
        open('save')
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  })
  function remember(entry, previous) {
    const list = [entry, ...library().filter((item) => entry.id !== item.id && previous !== item.id)]
    const ok = write(savesKey, list)
    setSaved(list)
    return ok
  }

  async function save(patch, mode) {
    const nextBuild = sanitize({ ...build, ...patch })
    const publishing = hosted && mode === 'link'
    const retire = owner && mode === 'local'
    const transfer = publishing && current && !linked
    const update = mode !== 'copy' && (publishing ? owner : !linked && current)
    if (publishing && !write(savesKey, library())) {
      throw new Error('Browser storage is unavailable. Use Share to download a backup.')
    }
    const entry = publishing
      ? await publishBuild(nextBuild, update ? current : null)
      : { id: update ? id : 'local-' + randomHex(16), build: nextBuild, date: Date.now() }
    if (retire) {
      // Save a local backup before requesting a revision-checked deletion.
      if (!remember(entry)) throw new Error('Storage is full. Your existing link was left active.')
      try {
        await unpublish(current)
      } catch (err) {
        throw new Error('Private copy saved. Could not confirm link removal. ' + err.message)
      }
    }
    const stored = remember(entry, retire || transfer ? id : null)
    if (!stored && !publishing) throw new Error('Storage is full. Use Share to download a backup.')
    setState({ id: entry.id, build: nextBuild })
    setFuture([])
    if (retire || transfer) setPast([])
    if (publishing && !update) open('share')
    else close()
    if (!stored) notify('Link created. Bookmark it because your local library is full.')
    else if (!publishing) notify('Saved in this browser.')
    else if (update) notify('Build updated. Your link stays the same.')
  }

  function deleteBuild(key, name) {
    const entry = saved.find((item) => item.id === key)
    const removeLink = hosted && isLinked(entry) && hasEditor(key)
    confirm(
      'Delete Build',
      'Delete “' + name + '” from this browser' + (removeLink ? ' and disable its public link permanently?' : '?'),
      async () => {
        if (removeLink) await unpublish(entry)
        const next = library().filter((item) => item.id !== key)
        if (!write(savesKey, next)) throw new Error('Could not remove the local copy.')
        setSaved(next)
        if (id === key) setState({ build, id: null })
        notify('Build deleted.')
      },
      'Delete',
    )
  }
  function pick(key, value) {
    if (classKeys.includes(key)) {
      const plan = changeClass(build, key, value)
      if (!plan) return notify(classBlock(build, value))
      const cl = byName(classes, value)
      if (cl && classLevel(cl) > build.canto)
        notify(cl.name + ' requires Canto ' + classLevel(cl) + ' or higher.')
      return change(plan)
    }
    if (value === 'Hairui' && hands.some((h) => key === h.weapon && build[h.gem]))
      notify('Enchantment removed. Hairui cannot be enchanted.')
    change({ [key]: value })
  }
  function toggle(c) {
    if (build.cards.includes(c.name)) change({ cards: build.cards.filter((n) => n !== c.name) })
    else if (canPickCard(build, c))
      change({ cards: [...build.cards, c.name] })
  }
  const newBuild = () => {
    const reset = () => {
      load(empty)
      notify('Blank build ready. Undo to restore the previous draft.')
    }
    if (!publicId && !id && JSON.stringify(build) === JSON.stringify(sanitize(empty))) reset()
    else confirm('Reset Build', 'Start with a blank build? This clears the current draft. Saved builds and links stay intact.', reset, 'Reset Build')
  }
  const help = () => open('help')
  const onSleep = (card) =>
    change({
      dormant: build.dormant.includes(card.name)
        ? build.dormant.filter((n) => n !== card.name)
        : [...build.dormant, card.name],
    })
  if (opening) return <main className="wrap"><Panel className="builder" role="status">Opening build…</Panel></main>
  const canUpdate = !!current && (!linked || owner)
  const tierReq = classLevel(byName(classes, build.className))
  return (
    <>
      <Header page={page} help={help} go={go} />
      <main className={page === mapPage ? 'wrap map-wrap' : 'wrap'}>
        {page === 0 ? (
          <div className={'builder tab-' + tabs[tab].toLowerCase()}>
            <div className="builder-tools">
              <BuildMeta build={build} change={change} status={publicId ? (owner ? 'Link access' : 'Shared copy')
                : !current ? (dirty ? 'Unsaved · Save to keep' : 'New build') : dirty ? 'Private · Unsaved changes' : 'Private · Saved'}/>
              <Panel className="build-actions">
                <div className="history-actions">
                  <button
                    title="Undo (Ctrl+Z)"
                    aria-label="Undo"
                    onClick={() => undo()}
                    disabled={!past.length}
                  >
                    <Undo2 size={14} />
                    <span>Undo</span>
                  </button>
                  <button
                    title="Redo (Ctrl+Y)"
                    aria-label="Redo"
                    onClick={() => undo(true)}
                    disabled={!future.length}
                  >
                    <Redo2 size={14} />
                    <span>Redo</span>
                  </button>
                </div>
                <button className="reset-build" onClick={newBuild}>
                  <RotateCcw size={14} />
                  Reset Build
                </button>
                <button className="btn share" aria-label="Share" onClick={() => open('share')}>
                  Share
                </button>
                <button className="btn primary commit-build" onClick={() => open('save')}>
                  {owner ? 'Update Build' : 'Save Build'}
                </button>
              </Panel>
              {publicId && (
                <div className="build-context">
                  <span>{owner
                    ? (dirty ? 'Unpublished changes' : 'Saved · Anyone with the link can view')
                    : (dirty ? 'Your edits affect only this copy' : 'Shared build · Edit a copy')}</span>
                  <button className="text-link" onClick={() => open('share')}>View link</button>
                </div>
              )}
              <div className="editor-tabs" aria-label="Build sections">
                {tabs.map((name, i) => (
                  <button
                    key={name}
                    aria-pressed={tab === i}
                    className={tab === i ? 'active' : ''}
                    onClick={() => setTab(i)}
                  >
                    <Glyph name={tabIcons[i]} size={15} />
                    {name}
                  </button>
                ))}
              </div>
            </div>
            {tierReq > build.canto && (
              <div className="warning level">
                <TriangleAlert size={15} />
                {build.secondClass ? 'Planned Super classes require' : build.className + ' requires'} Canto {tierReq} or higher.
              </div>
            )}
            {tab === 0 ? (
              <Character {...{ build, change, pick, setTab, editHand, saved }} edit={() => open('edit')} />
            ) : tab === 1 ? (
              <Cards
                key={version}
                {...{ build, toggle, onSleep }}
                goToStats={() => setTab(0)}
                goToWiki={() => go(1)}
                onClear={() =>
                  confirm(
                    'Clear selection',
                    'Remove all Remnants from this build?',
                    () => change({ cards: [] }),
                    'Clear',
                  )
                }
              />
            ) : tab === 4 ? (
              <Summary {...{ build, change, setTab, editHand }} />
            ) : (
              <Panel className="gear-panel" key={tab}>
                {tab === 2 ? (
                  <Equipment {...{ build, change, saved }} />
                ) : (
                  <Weapons {...{ build, pick, change, hand, editHand }} />
                )}
              </Panel>
            )}
          </div>
        ) : page === 1 ? (
          <Compendium build={build} goToBuilder={() => go(0)} />
        ) : page === nav.indexOf('Credits') ? (
          <Credits />
        ) : page === mapPage ? (
          <WorldMap hosted={hosted} />
        ) : (
          <MyBuilds
            build={build}
            discordResult={discordResult}
            needsCopy={dirty}
            hosted={hosted}
            saved={saved}
            onLoad={load}
            onDelete={deleteBuild}
            onNew={newBuild}
            onImport={() => open('import')}
            goToBuilder={() => go(0)}
          />
        )}
      </main>
      {modal?.type === 'pick-weapon' && (
        <WeaponPicker {...{ build, hand, close }}
          choose={name => { if (build[hands[hand].weapon] !== name) pick(hands[hand].weapon, name); close() }}
          manage={tab === 3 ? null : () => { close(); setTab(3) }} />
      )}
      {modal?.type === 'help' && <Help onClose={close} example={() => load(showcase)} />}
      {['save', 'publish', 'edit'].includes(modal?.type) && (
        <BuildForm
          build={build}
          save={modal.type !== 'edit'}
          publish={modal.type === 'publish'}
          current={canUpdate}
          linked={owner}
          hosted={hosted}
          onClose={close}
          onApply={
            modal.type !== 'edit'
              ? save
              : (patch) => {
                  change(patch)
                  close()
                }
          }
        />
      )}
      {modal?.type === 'share' && <Share {...{ build, owner, dirty, publicId, hosted }} onSave={() => open('publish')} onClose={close} />}
      {modal?.type === 'import' && <ImportBuild hosted={hosted} onClose={close} onLoad={load} />}
      {modal?.type === 'link-error' && (
        <Modal title="Build unavailable" onClose={close}>
          <p role="alert">{modal.message}</p>
          <div className="modal-actions">
            <button className="btn" onClick={close}>Back to Builder</button>
            {incoming && <a className="btn" href={linkPath(incoming)}>Retry</a>}
          </div>
        </Modal>
      )}
      {modal?.type === 'confirm' && (
        <Modal title={modal.title} onClose={close}>
          <p>{modal.text}</p>
          {modal.error && <p className="warning" role="alert">{modal.error}</p>}
          <div className="modal-actions">
            <button className="btn" onClick={close}>
              Cancel
            </button>
            <button
              className="btn primary"
              disabled={modal.busy}
              onClick={async () => {
                setModal({ ...modal, busy: true })
                try {
                  await modal.action()
                  close()
                } catch (error) {
                  setModal({ ...modal, busy: false, error: error.message })
                }
              }}
            >
              {modal.label}
            </button>
          </div>
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
          <button className="icon-btn" aria-label="Dismiss" onClick={() => setToast('')}>
            <X size={14} />
          </button>
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(
  <StatHints>
    <App />
  </StatHints>,
)
