import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handleBuild } from '../worker/builds.js'
import { cards } from '../src/model.js'

const migration = readFileSync(new URL('../drizzle/0000_builds.sql', import.meta.url), 'utf8')
const id = 'a2'.repeat(16)
const path = '/api/builds/' + id
const key = 'cd'.repeat(32)
const wrong = 'ab'.repeat(32)
const build = {
  name: 'Vesper Candlebane',
  firstName: 'Vesper',
  surname: 'Candlebane',
  className: 'Heart Path',
  secondClass: 'Martial Pinnacle',
  extraClass: 'Kazekiri',
  points: { Sinew: 75, Breath: 30, Resolve: 20, Vitality: 75, Mushin: 0 },
  cards: ['Thick Skin', 'Gale Step'],
  tags: ['PvE', 'Solo'],
  custom: { Face: 'Blackglass Visor' },
  accessory: 'Head',
  rolls: {
    Face: { item: 'Blackglass Visor', rarity: 'Rare', stats: { health: 4, speed: 1.5 } },
    Head: { item: 'Head', rarity: 'Uncommon', weight: 'Light', stats: { heatAffinity: 0.12, health: 4 } },
  },
  weapon: 'Night Tanto',
  secondWeapon: 'Recurve Bow',
  enchantment: 'Moonstone',
  secondEnchantment: 'Amethyst',
  bindings: { Moonstone: 'Example note' },
  scaling: { Jian: 1.4 },
  notes: '雪 • ação',
}

// SQLite runs the real migration and SQL. Only D1's statement interface is mocked.
function setup(t) {
  const sql = new DatabaseSync(':memory:')
  t.after(() => sql.close())
  sql.exec(migration)
  const db = {
    prepare(query) {
      const statement = sql.prepare(query)
      return {
        bind: (...args) => ({
          first: async () => statement.get(...args) ?? null,
          run: async () => ({ meta: { changes: statement.run(...args).changes } }),
        }),
      }
    },
  }

  async function send(
    method = 'GET',
    { url = path, editKey = method === 'GET' ? null : key, headers, body } = {},
  ) {
    const request = new Request('https://example.org' + url, {
      method,
      headers: {
        ...(method === 'PUT' && { 'Content-Type': 'application/json; charset=utf-8' }),
        ...(editKey && { 'X-Build-Key': editKey }),
        ...headers,
      },
      body,
      duplex: 'half',
    })
    const response = await handleBuild(request, db)
    assert.equal(response.headers.get('Cache-Control'), 'no-store')
    assert.equal(response.headers.has('Access-Control-Allow-Origin'), false)
    const data = await response.json()
    if (!response.ok) assert.equal(typeof data.error, 'string')
    return { status: response.status, data }
  }
  const put = (revision, value = build, options) =>
    send('PUT', { body: JSON.stringify({ build: value, revision }), ...options })
  const remove = (revision, options) =>
    send('DELETE', { url: path + '?revision=' + revision, ...options })
  return { sql, send, put, remove }
}

test('shared builds can preserve the entire Remnant catalogue and dormancy flags', async (t) => {
  const { put, send } = setup(t)
  const names = cards.map(c => c.name)
  const plan = { ...build, className: 'Wind Dancer', secondClass: '', extraClass: '', cards: names, dormant: names }
  assert.equal((await put(0, plan)).status, 201)
  assert.deepEqual((await send()).data.build, plan)
})

test('a stable public URL exposes the current build and revision only', async (t) => {
  const { sql, send, put, remove } = setup(t)
  assert.equal((await send()).status, 404)
  assert.equal((await put(1)).status, 404)
  assert.equal((await remove(1)).status, 404)
  assert.deepEqual(await put(0), { status: 201, data: { revision: 1 } })
  assert.deepEqual(await send(), { status: 200, data: { build, revision: 1 } })

  const row = sql.prepare('SELECT * FROM builds').get()
  assert.equal(row.key_hash, createHash('sha256').update(key).digest('hex'))
  assert.equal(JSON.stringify(row).includes(key), false)
  const updated = { ...build, name: '雪', notes: 'Example digest ' + 'ef'.repeat(32) }
  assert.deepEqual(await put(1, updated), { status: 200, data: { revision: 2 } })
  assert.deepEqual((await send()).data, { build: updated, revision: 2 })
  assert.deepEqual(await remove(2), { status: 200, data: { deleted: true } })
  assert.equal((await send()).status, 404)
  assert.equal((await put(2)).status, 404)
  assert.equal((await put(0, build, { editKey: wrong })).status, 409)
  assert.equal((await put(0)).status, 409)
  assert.equal((await remove(3)).status, 404)
  const tombstone = sql.prepare('SELECT * FROM builds').get()
  assert.equal(tombstone.id, id)
  assert.equal(tombstone.payload, null)
  assert.equal(tombstone.key_hash, null)
})

test('missing, wrong and invalid keys cannot create over, modify or delete a build', async (t) => {
  const { send, put, remove } = setup(t)
  const invalid = [null, key.toUpperCase(), key.slice(1), key + '0', 'g'.repeat(64)]
  for (const editKey of invalid) assert.equal((await put(0, build, { editKey })).status, 403)
  assert.equal((await put(0)).status, 201)
  assert.equal((await put(0, build, { editKey: wrong })).status, 403)
  for (const editKey of [...invalid, wrong]) {
    assert.equal((await put(1, { ...build, name: 'Invalid' }, { editKey })).status, 403)
    assert.equal((await remove(1, { editKey })).status, 403)
  }
  assert.deepEqual((await send()).data, { build, revision: 1 })
})

test('a single writer wins each revision, including concurrent creates and deletes', async (t) => {
  const { send, put, remove } = setup(t)
  const created = await Promise.all([put(0), put(0)])
  assert.deepEqual(created.map((r) => r.status).sort(), [201, 409])
  const contenders = ['Alpha', 'Beta'].map((name) => ({ ...build, name }))
  const saved = await Promise.all(contenders.map((candidate) => put(1, candidate)))
  assert.deepEqual(saved.map((r) => r.status).sort(), [200, 409])
  const winner = contenders[saved.findIndex((r) => r.status === 200)]
  assert.equal((await put(0)).status, 409)
  assert.equal((await remove(1)).status, 409)
  assert.deepEqual((await send()).data, { build: winner, revision: 2 })
  const results = await Promise.all([put(2), remove(2)])
  assert.equal(results.filter((r) => r.status === 200).length, 1)
  if (results[0].status === 200) {
    assert.equal(results[1].status, 409)
    assert.deepEqual((await send()).data, { build, revision: 3 })
  } else {
    assert.equal(results[0].status, 404)
    assert.equal((await send()).status, 404)
  }
})

test('exact paths, no listing, strict revisions and no cross-site mutations', async (t) => {
  const { send, put, remove } = setup(t)
  for (const url of [
    '/api/builds',
    '/api/builds/',
    path.slice(0, -1),
    path + 'a',
    path + '/',
    '/api/builds/' + id.toUpperCase(),
    '/api/builds/' + 'z'.repeat(32),
  ]) {
    assert.equal((await send('GET', { url })).status, 404)
  }
  for (const method of ['OPTIONS', 'POST', 'PATCH']) assert.equal((await send(method)).status, 405)
  for (const revision of [null, '0', 1.1, -1, Number.MAX_SAFE_INTEGER, false, {}])
    assert.equal((await put(revision)).status, 400)
  assert.equal((await put(0, build, { url: path + '?key=' + key })).status, 400)
  for (const site of ['cross-site', 'same-site']) {
    const headers = { 'Sec-Fetch-Site': site }
    assert.equal((await put(0, build, { headers })).status, 403)
    assert.equal((await remove(1, { headers })).status, 403)
  }
  assert.equal((await put(0, build, { headers: { 'Sec-Fetch-Site': 'same-origin' } })).status, 201)
  for (const bad of ['', '0', '-1', '01', '1.2', '1e2', '1&revision=1', '1&key=' + key])
    assert.equal((await remove(bad)).status, 400)
  assert.equal((await remove(1, { headers: { 'Sec-Fetch-Site': 'none' } })).status, 200)
})

test('only bounded, structured public build data can be saved', async (t) => {
  const { send, put } = setup(t)
  for (const body of [
    '{',
    'null',
    '[]',
    '{}',
    '{"revision":0}',
    '{"build":{}}',
    JSON.stringify({ revision: 0, build, key }),
  ]) {
    assert.equal((await send('PUT', { body })).status, 400)
  }
  assert.equal((await put(0, build, { headers: { 'Content-Type': 'text/plain' } })).status, 415)
  for (const value of [
    null,
    [],
    'build',
    {},
    { points: {}, cards: [] },
    { points: {}, tags: [] },
    { cards: [], tags: [] },
    { ...build, points: [] },
    { ...build, points: { Breath: 76 } },
    { ...build, points: { ...build.points, Mushin: 1 } },
    { ...build, cards: [null] },
    { ...build, tags: 'Solo' },
    { ...build, tags: Array(6).fill('Solo') },
    { ...build, notes: 'a'.repeat(2001) },
    { ...build, firstName: 'x'.repeat(41) },
    { ...build, surname: 'x'.repeat(41) },
    { ...build, firstName: ['Rui'] },
    { ...build, cards: Array(cards.length + 1).fill('Mire') },
    { ...build, dormant: Array(cards.length + 1).fill('Mire') },
    { ...build, editKey: key },
    { ...build, notes: 'Oops ' + key },
    { ...build, custom: { editKey: 'private' } },
    { ...build, bindings: { Ruby: key } },
    { ...build, rolls: { Head: { stats: { health: {} } } } },
    { ...build, rolls: { Head: { rarity: 'unknown-tier' } } },
    { ...build, rolls: { Head: { weight: 'x'.repeat(25) } } },
    { ...build, ['__proto__']: { key } },
  ])
    assert.equal((await put(0, value)).status, 400)
  assert.equal((await send()).status, 404)
})

test('oversize requests are rejected before parsing, including streamed UTF-8', async (t) => {
  const { send, put } = setup(t)
  assert.equal((await put(0, build, { headers: { 'Content-Length': '65537' } })).status, 413)
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('雪'.repeat(20000)))
      controller.enqueue(new TextEncoder().encode('雪'.repeat(2000)))
      controller.close()
    },
  })
  assert.equal((await send('PUT', { body })).status, 413)
  assert.equal((await send()).status, 404)
})

test('shared builds retain numeric starting stats and reject unrelated or invalid fields', async t => {
  const { put, send } = setup(t)
  const baseStats = { health: 135, posture: 0, pulse: 80.5 }
  assert.equal((await put(0, { ...build, baseStats })).status, 201)
  assert.deepEqual((await send()).data.build.baseStats, baseStats)
  for (const invalid of [{ health: -1 }, { arbitrary: 5 }, { pulse: '100' }, null, []])
    assert.equal((await put(1, { ...build, baseStats: invalid })).status, 400)
})
