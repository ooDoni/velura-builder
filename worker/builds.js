import { gearRarities } from '../src/gear.js'
import { maxRemnants } from '../src/model.js'

const maxBytes = 64 * 1024

function reply(status, body, headers = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  })
}

const error = (status, message) => reply(status, { error: message })
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const text = (limit) => (v) => typeof v === 'string' && v.length <= limit
const integer = (limit) => (v) => Number.isInteger(v) && v >= 0 && v <= limit
const list = (limit) => (v) => Array.isArray(v) && v.length <= limit && v.every(text(96))

// Only accept public build fields. Library metadata and editing credentials stay local.
function fields(value, validators) {
  return (
    object(value) &&
    Object.entries(value).every(
      ([key, entry]) => Object.hasOwn(validators, key) && validators[key](entry),
    )
  )
}

function dictionary(limit, valid) {
  return (value) =>
    object(value) &&
    Object.keys(value).length <= limit &&
    Object.entries(value).every(
      ([key, entry]) =>
        key.length > 0 &&
        key.length <= 96 &&
        !/^(?:__proto__|prototype|constructor)$|key$|secret|token|password|credential/i.test(key) &&
        valid(entry),
    )
}

const pointFields = Object.fromEntries(
  ['Sinew', 'Breath', 'Resolve', 'Vitality', 'Mushin'].map((key) => [key, integer(75)]),
)

const initialValue = (v) => Number.isFinite(v) && v >= 0 && v <= 1000000
const buildFields = {
  baseStats: (v) => fields(v, {
    health: initialValue, posture: initialValue, blood: initialValue, pulse: initialValue,
  }),
  name: text(60),
  firstName: text(40),
  surname: text(40),
  notes: text(2000),
  race: text(96),
  className: text(96),
  secondClass: text(96),
  extraClass: text(96),
  weapon: text(96),
  secondWeapon: text(96),
  secondEnchantment: text(96),
  outfit: text(48),
  accessory: text(48),
  enchantment: text(96),
  grace: integer(9999),
  malice: integer(9999),
  canto: integer(20),
  xpLevel: (v) => v === null || integer(20)(v),
  lessonCount: (v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 252),
  cards: list(maxRemnants),
  dormant: list(maxRemnants),
  tags: list(5),
  points: (v) => fields(v, pointFields) && Object.values(v).reduce((sum, n) => sum + n, 0) <= 200,
  custom: dictionary(11, text(48)),
  rolls: dictionary(11, (v) =>
    fields(v, {
      item: text(48),
      rarity: (value) => value === '' || gearRarities.includes(value),
      weight: text(24),
      passive: text(300),
      stats: dictionary(32, Number.isFinite),
    }),
  ),
  scaling: dictionary(64, (v) => Number.isFinite(v) && v >= 0 && v <= 100),
  bindings: dictionary(32, text(280)),
}

export async function readPut(request, key) {
  const type = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  if (type !== 'application/json') return error(415, 'Expected application/json.')
  if (!request.body) return error(400, 'Missing request body.')
  const oversized = () => error(413, 'Build is too large.')
  if (Number(request.headers.get('Content-Length')) > maxBytes) return oversized()

  let data
  try {
    // Enforce a byte limit even if Content-Length is missing or incorrect.
    const reader = request.body.getReader()
    const buffer = new Uint8Array(maxBytes)
    let length = 0
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      if (length + value.byteLength > maxBytes) {
        await reader.cancel()
        return oversized()
      }
      buffer.set(value, length)
      length += value.byteLength
    }
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length)))
  } catch {
    return error(400, 'Invalid JSON.')
  }

  if (
    !object(data) ||
    Object.keys(data).length !== 2 ||
    !integer(Number.MAX_SAFE_INTEGER - 1)(data.revision)
  )
    return error(400, 'Expected build and revision.')
  const { build, revision } = data
  if (!fields(build, buildFields) || !build.points || !build.cards || !build.tags)
    return error(400, 'Invalid build.')
  // Earlier clients allowed roll overrides on crafted outfits.
  if (build.rolls) delete build.rolls.Outfit
  const payload = JSON.stringify(build)
  // Catch a key accidentally pasted into a public field, including escaped JSON strings.
  if (key && payload.toLowerCase().includes(key)) return error(400, 'Remove the edit key from the build.')
  return { payload, revision }
}

export async function hashKey(key) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function handleBuild(request, db) {
  const url = new URL(request.url)
  const id = /^\/api\/builds\/([0-9a-f]{32})$/.exec(url.pathname)?.[1]
  if (!id) return error(404, 'Build not found.')
  const { method } = request
  if (!['GET', 'PUT', 'DELETE'].includes(method))
    return reply(405, { error: 'Method not allowed.' }, { Allow: 'GET, PUT, DELETE' })
  if (method !== 'DELETE' && url.search) return error(400, 'Unexpected query parameters.')

  try {
    if (method === 'GET') {
      const row = await db
        .prepare('SELECT payload, revision FROM builds WHERE id = ? AND payload IS NOT NULL')
        .bind(id)
        .first()
      if (!row) return error(404, 'Build not found.')
      return reply(200, { build: JSON.parse(row.payload), revision: row.revision })
    }

    // Reverse proxies can rewrite the host. Keep browser writes same-origin, with no CORS.
    const site = request.headers.get('Sec-Fetch-Site')
    if (site !== null && site !== 'same-origin' && site !== 'none')
      return error(403, 'Cross-origin writes are not allowed.')
    const key = request.headers.get('X-Build-Key')
    if (!/^[a-f0-9]{64}$/.test(key ?? '')) return error(403, 'Invalid edit key.')
    const hash = await hashKey(key)

    let statement, revision
    if (method === 'DELETE') {
      const raw = url.searchParams.get('revision')
      revision = Number(raw)
      if (
        [...url.searchParams].length !== 1 ||
        !/^[1-9]\d*$/.test(raw) ||
        !Number.isSafeInteger(revision)
      )
        return error(400, 'Invalid revision.')
      // Keep the public ID reserved, erasing the content and editor hash together.
      statement = db
        .prepare(
          'UPDATE builds SET payload = NULL, key_hash = NULL, revision = revision + 1 WHERE id = ? AND key_hash = ? AND revision = ?',
        )
        .bind(id, hash, revision)
    } else {
      const input = await readPut(request, key)
      if (input instanceof Response) return input
      revision = input.revision
      statement =
        revision === 0
          ? db
              .prepare(
                'INSERT INTO builds (id, key_hash, revision, payload) VALUES (?, ?, 1, ?) ON CONFLICT(id) DO NOTHING',
              )
              .bind(id, hash, input.payload)
          : db
              .prepare(
                'UPDATE builds SET payload = ?, revision = revision + 1 WHERE id = ? AND key_hash = ? AND revision = ?',
              )
              .bind(input.payload, id, hash, revision)
    }

    // Each mutation is a single compare-and-set. Read only to explain a rejected write.
    const result = await statement.run()
    if (result.meta.changes === 1) {
      if (method === 'DELETE') return reply(200, { deleted: true })
      return reply(revision === 0 ? 201 : 200, { revision: revision + 1 })
    }
    const row = await db
      .prepare('SELECT key_hash = ? AS authorized FROM builds WHERE id = ? AND payload IS NOT NULL')
      .bind(hash, id)
      .first()
    if (!row)
      return revision === 0 ? error(409, 'Build ID is retired.') : error(404, 'Build not found.')
    if (!row.authorized) return error(403, 'Invalid edit key.')
    return error(409, 'Build has changed. Reload before saving.')
  } catch {
    return error(503, 'Build service unavailable.')
  }
}
