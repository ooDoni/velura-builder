import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handleDiscord } from '../worker/discord.js'
import { handleBuild } from '../worker/builds.js'
import { showcase } from '../src/model.js'

const origin = 'https://velurabuilder.cc'
const prefix = origin+'/api/discord/'
const client = '123456789012345678'
const path = 'builds/'+'a1'.repeat(16)
function setup(t) {
  const sql = new DatabaseSync(':memory:')
  t.after(()=>sql.close())
  for (const name of ['0000_builds','0001_discord']) {
    sql.exec(readFileSync(new URL('../drizzle/'+name+'.sql',import.meta.url),'utf8'))
  }
  const env = {DISCORD_CLIENT_ID:client,DB:{prepare(query) {
    const stmt = sql.prepare(query)
    return {bind:(...args)=>({
      first:async()=>stmt.get(...args) ?? null,
      all:async()=>({results:stmt.all(...args)}),
      run:async()=>({meta:{changes:stmt.run(...args).changes}}),
    })}
  }}}
  const calls = []
  let identity = client
  async function provider(url,opts) {
    calls.push([url,opts])
    if (url==='https://discord.com/api/oauth2/token')
      return Response.json({access_token:'test-only',token_type:'Bearer',scope:'identify',refresh_token:'temporary'})
    if(url==='https://discord.com/api/v10/users/@me')
      return Response.json({id:identity,username:'tester',email:'ignored'})
    throw Error('Unexpected URL')
  }
  function send(route, method='GET', auth={}, data, extra={}) {
    const headers = {Origin:origin,'X-Velura':'library','Sec-Fetch-Site':'same-origin',
      Cookie:auth.cookie || '','X-Velura-View':auth.tag || '', 'Content-Type':'application/json', ...extra}
    return handleDiscord(new Request(prefix+route,{method,headers,body:data && JSON.stringify(data)}),env,provider)
  }
  async function begin() {
    const start = await send('start','POST')
    const url = new URL((await start.json()).url)
    assert.equal(url.origin+url.pathname,'https://discord.com/oauth2/authorize')
    const params = url.searchParams
    assert.equal(params.get('scope'),'identify')
    assert.equal(params.get('redirect_uri'),prefix+'callback')
    assert.equal(params.get('code_challenge_method'),'S256')
    assert.equal(params.get('client_id'),client)
    assert.equal(params.has('code_verifier'),false)
    const cookie = start.headers.get('set-cookie')
    assert.match(cookie,/; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=600/)
    return {params,cookie:cookie.split(';')[0]}
  }
  async function connect(id=client) {
    identity=id
    const pending = await begin()
    const state = pending.params.get('state')
    const done = await send('callback?iss=https%3A%2F%2Fdiscord.com&state='+state+'&code=example','GET',pending)
    assert.equal(done.status,303)
    assert.equal(done.headers.get('location'),origin+'/?discord=connected')
    assert.match(done.headers.get('cache-control'),/no-store/)
    const [url,opts]=calls.at(-2)
    assert.equal(url,'https://discord.com/api/oauth2/token')
    assert.equal(opts.body.get('grant_type'),'authorization_code')
    assert.equal(opts.body.get('client_secret'),null)
    assert.equal(createHash('sha256').update(opts.body.get('code_verifier')).digest('base64url'),pending.params.get('code_challenge'))
    assert.equal(calls.at(-1)[1].headers.Authorization,'Bearer test-only')
    const cookie=done.headers.getSetCookie().find(s=>s.startsWith('__Host-velura_library=')).split(';')[0]
    const account=await (await send('account','GET',{cookie})).json()
    assert.deepEqual(Object.keys(account.user).sort(),['name','tag'])
    assert.equal(account.user.name,'tester')
    return {cookie,tag:account.user.tag}
  }
  return {sql,env,send,calls,begin,connect}
}

test('Discord without an application ID never starts a broken sign-in',async t=>{
  const {env,send,calls}=setup(t)
  delete env.DISCORD_CLIENT_ID
  assert.deepEqual(await (await send('account')).json(),{configured:false,user:null})
  assert.equal((await send('start','POST')).status,503)
  assert.equal(calls.length,0)
})

test('Discord rejects forged origins, state, issuer and cancellation before exchange',async t=>{
  const {send,calls,begin}=setup(t)
  assert.equal((await send('start','POST',{},null,{Origin:'https://example.org'})).status,403)
  const auth=await begin()
  const route='callback?state='+auth.params.get('state')
  for (const value of ['callback?state=no&code=a',route+'&iss=https://example.org&code=a',route+'&state=b&code=a']) {
    assert.equal((await send(value,'GET',auth)).headers.get('location'),origin+'/?discord=failed')
  }
  assert.equal((await send(route+'&error=access_denied','GET',auth)).headers.get('location'),origin+'/?discord=cancelled')
  assert.equal(calls.length,0)
})

test('Private builds stay isolated from links and other accounts, including stale tabs',async t=>{
  const {env,sql,send,connect}=setup(t)
  const a=await connect(),b=await connect('292345678901234567')
  const data={revision:0,build:showcase}
  assert.equal((await send(path,'PUT',{},data)).status,401)
  assert.equal((await send(path,'PUT',a,{...data,build:{...showcase,editKey:'oops'}})).status,400)
  assert.equal((await send(path,'PUT',a,data)).status,201)
  assert.equal((await send(path,'GET',b)).status,404)
  assert.equal((await send(path,'DELETE',b)).status,400)
  assert.equal((await send(path+'?revision=1','DELETE',b)).status,409)
  assert.equal((await send(path,'PUT',{cookie:b.cookie,tag:a.tag},data)).status,403)
  assert.equal((await send(path,'PUT',a,data,{'Sec-Fetch-Site':'cross-site'})).status,403)
  assert.equal((await handleBuild(new Request(origin+'/api/'+path),env.DB)).status,404)
  assert.equal((await (await send('builds','GET',b)).json()).items.length,0)
  const otherDevice=await connect()
  assert.equal((await (await send('builds','GET',otherDevice)).json()).items.length,1)
  assert.deepEqual((await (await send(path,'GET',otherDevice)).json()).build,showcase)
  assert.equal((await send(path,'PUT',otherDevice,{...data,revision:1})).status,200)
  assert.equal((await send(path,'PUT',a,{...data,revision:1})).status,409)
  assert.equal((await send(path+'?revision=1','DELETE',a)).status,409)
  assert.equal((await send(path+'?revision=2','DELETE',a)).status,200)
  assert.equal((await send(path,'GET',otherDevice)).status,404)
  assert.equal((await send('logout','POST',a)).status,200)
  assert.equal((await send('builds','GET',a)).status,401)
  const grants=JSON.stringify(sql.prepare('SELECT * FROM discord_grants').all())
  for(const privateData of ['test-only','temporary','ignored',client,b.cookie.split('=')[1]]) assert.ok(!grants.includes(privateData))
  sql.exec('UPDATE discord_grants SET expires_at=0')
  assert.equal((await send('builds','GET',b)).status,401)
})
