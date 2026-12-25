import { hashKey, readPut } from './builds.js'

// This grant applies only to the private Discord library, independent of
// public link keys and Sites access. Never send the provider tokens to the UI.
const origin = 'https://velurabuilder.cc'
const callback = origin + '/api/discord/callback'
const pending = '__Host-velura_oauth'
const library = '__Host-velura_library'
const ttl = 7 * 86400
const headers = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
}
const reply = (body, status = 200) => Response.json(body, { status, headers })
const fail = (status, error) => reply({ error }, status)
const missing = () => fail(404, 'Private build not found.')
const conflict = () => fail(409, 'Library changed. Refresh before trying again.')
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '')
const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)))
function cookie(request, key) {
  const item = (request.headers.get('Cookie') || '').split(/;\s*/).find(v => v.startsWith(key + '='))
  return item?.slice(key.length + 1) || ''
}
function setCookie(response, key, value = '', seconds = 0) {
  response.headers.append('Set-Cookie', key + '=' + value +
    '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + seconds)
  return response
}

async function start(client) {
  const state = random(), verifier = random()
  const challenge = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  const params = new URLSearchParams({
    client_id: client, redirect_uri: callback, response_type:'code', scope:'identify',
    state, code_challenge: base64url(new Uint8Array(challenge)), code_challenge_method:'S256',
  })
  return setCookie(reply({url:'https://discord.com/oauth2/authorize?' + params}),
    pending, state + '.' + verifier, 600)
}

function finish(result) {
  const response = new Response(null, {status:303, headers:{...headers, Location:origin+'/?discord='+result}})
  return setCookie(response,pending)
}
async function exchange(request, query, db, client, send) {
  const [state,verifier] = cookie(request,pending).split('.')
  if (![state,verifier].every(s=>/^[a-zA-Z0-9_-]{43}$/.test(s || '')) ||
      query.getAll('state').length !== 1 || state !== query.get('state') ||
      (query.has('iss') && query.get('iss') !== 'https://discord.com')) return finish('failed')
  if (query.has('error')) return finish('cancelled')
  const code = query.get('code')
  if (!code || code.length > 1024 || query.getAll('code').length !== 1) return finish('failed')
  const token = await send('https://discord.com/api/oauth2/token', {
    method: 'POST', redirect:'error', signal:AbortSignal.timeout(10000),
    headers:{'User-Agent':'VeluraBuilder (https://velurabuilder.cc, 1.0)','Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'authorization_code', client_id:client, redirect_uri:callback,
      code, code_verifier:verifier}),
  })
  if (!token.ok) return finish('failed')
  const {access_token,token_type,scope} = await token.json()
  if (!access_token || token_type?.toLowerCase() !== 'bearer' ||
      !scope?.split(' ').includes('identify')) return finish('failed')
  const me = await send('https://discord.com/api/v10/users/@me', {
    headers:{'User-Agent':'VeluraBuilder (https://velurabuilder.cc, 1.0)',Authorization:'Bearer '+access_token}, redirect:'error', signal:AbortSignal.timeout(10000),
  })
  if (!me.ok) return finish('failed')
  const {id,username} = await me.json()
  if (typeof id !== 'string' || !/^\d{15,20}$/.test(id) || typeof username !== 'string' || !username)
    return finish('failed')
  const key = random()
  const now = Date.now()
  await db.prepare('DELETE FROM discord_grants WHERE expires_at <= ? OR digest = ?')
    .bind(now,await hashKey(cookie(request,library))).run()
  await db.prepare('INSERT INTO discord_grants (digest,owner,display_name,expires_at) VALUES (?,?,?,?)')
    .bind(await hashKey(key), await hashKey('discord:'+id), username.slice(0,64), now+1000*ttl).run()
  return setCookie(finish('connected'), library, key, ttl)
}

async function builds(request, url, db, owner, id) {
  const {method} = request
  if (!id) {
    if (method !== 'GET') return fail(405,'Method not allowed.')
    const {results} = await db.prepare(`SELECT id,revision,updated_at AS updated,
      json_extract(payload,'$.name') AS name, json_extract(payload,'$.firstName') AS firstName,
      json_extract(payload,'$.surname') AS surname, json_extract(payload,'$.className') AS className,
      json_extract(payload,'$.canto') AS canto FROM discord_builds WHERE owner=? ORDER BY updated_at DESC`)
      .bind(owner).all()
    return reply({items:results})
  }
  if (method === 'GET') {
    const row = await db.prepare('SELECT payload,revision FROM discord_builds WHERE owner=? AND id=?')
      .bind(owner,id).first()
    return row ? reply({build:JSON.parse(row.payload), revision:row.revision}) : missing()
  }
  if (method === 'DELETE') {
    const revision = Number(url.searchParams.get('revision'))
    if (!Number.isSafeInteger(revision) || revision<1) return fail(400,'Invalid revision.')
    const result = await db.prepare('DELETE FROM discord_builds WHERE owner=? AND id=? AND revision=?')
      .bind(owner,id,revision).run()
    return result.meta.changes ? reply({deleted:true}) : conflict()
  }
  if (method !== 'PUT') return fail(405,'Method not allowed.')
  const input = await readPut(request)
  if (input instanceof Response) return input
  const {revision,payload} = input
  const statement = revision === 0
    ? db.prepare(`INSERT OR IGNORE INTO discord_builds (owner,id,payload,revision,updated_at)
        SELECT ?,?,?,1,? WHERE (SELECT count(*) FROM discord_builds WHERE owner=?) < 100`)
        .bind(owner,id,payload,Date.now(),owner)
    : db.prepare(`UPDATE discord_builds SET payload=?, revision=revision+1, updated_at=?
        WHERE owner=? AND id=? AND revision=?`).bind(payload,Date.now(),owner,id,revision)
  const result = await statement.run()
  if (!result.meta.changes) return revision ? conflict() : fail(409,'Could not add build. Check the 100-build limit.')
  return reply({revision:revision+1},revision ? 200 : 201)
}

export async function handleDiscord(request, env, send = fetch) {
  const url = new URL(request.url)
  const path = url.pathname.slice('/api/discord/'.length)
  const {method} = request
  const db = env.DB, client = env.DISCORD_CLIENT_ID
  const configured = typeof client === 'string' && /^[1-9]\d{16,19}$/.test(client) && !!db
  try {
    if (path === 'callback' && method === 'GET')
      return configured ? await exchange(request,url.searchParams,db,client,send) : finish('failed')
    if (method !== 'GET' && (request.headers.get('Origin') !== origin ||
        ![null,'same-origin'].includes(request.headers.get('Sec-Fetch-Site')) ||
        request.headers.get('X-Velura') !== 'library')) return fail(403,'Use the Velura Builder website.')
    if (!configured) return path === 'account' && method === 'GET'
      ? reply({configured:false,user:null}) : fail(503,'Discord is not configured.')
    if (path === 'start' && method === 'POST') return await start(client)
    const key = cookie(request,library)
    const digest = /^[a-zA-Z0-9_-]{43}$/.test(key) ? await hashKey(key) : null
    const grant = digest && await db.prepare('SELECT owner,display_name FROM discord_grants WHERE digest=? AND expires_at>?')
      .bind(digest,Date.now()).first()
    // Bind actions to the library shown in this tab even after switching accounts.
    const tag = grant && (await hashKey('view:'+digest)).slice(0,32)
    if (path === 'account' && method === 'GET')
      return reply({configured:true,user:grant ? {name:grant.display_name,tag} : null})
    if (!grant) return fail(401,'Connect Discord again to open your library.')
    if (request.headers.get('X-Velura-View') !== tag) return fail(403,'The account changed. Refresh the library.')
    if (path === 'logout' && method === 'POST') {
      await db.prepare('DELETE FROM discord_grants WHERE digest=?').bind(digest).run()
      return setCookie(setCookie(reply({user:null}),library),pending)
    }
    const route = /^builds(?:\/([a-f0-9]{32}))?$/.exec(path)
    if (route) return await builds(request,url,db,grant.owner,route[1])
    return fail(404,'Unknown library endpoint.')
  } catch {
    return path === 'callback' ? finish('failed') : fail(503,'Library temporarily unavailable.')
  }
}
