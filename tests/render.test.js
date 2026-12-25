import test from 'node:test'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { renderBuild } from '../worker/render.js'
import { empty, showcase } from '../src/model.js'

function decode(bytes) {
  assert.ok(bytes instanceof Uint8Array)
  assert.ok(bytes.length < 250_000)
  const img = PNG.sync.read(Buffer.from(bytes), { checkCRC: true })
  assert.equal(img.width, 1200)
  assert.equal(img.height, 630)
  return img
}

test('Discord preview returns independent 1200 × 630 PNGs for each build', async () => {
  const [a, b] = await Promise.all([renderBuild(showcase), renderBuild(empty)])
  const first = decode(a)
  const second = decode(b)
  const bar = (85 * 1200 + 536) * 4
  assert.ok(first.data[bar] < second.data[bar], 'full Sinew bar on the example only')
  assert.deepEqual(await renderBuild(showcase), a)
})

test('Discord uses the selected outfit image inside the portrait', async () => {
  const portrait = async outfit => {
    const { data } = decode(await renderBuild({ ...showcase, outfit }))
    const center = (315 * 1200 + 162) * 4
    return data.subarray(center - 80, center + 80)
  }
  assert.notDeepEqual(await portrait('Rust Robe'), await portrait('Heart Path'))
})

test('Preview uses displayed public values, omits notes and handles incomplete builds', async () => {
  const base = await renderBuild()
  assert.deepEqual(await renderBuild({ notes: 'private message', secret: 'editor metadata' }), base)
  const named = await renderBuild({ name: 'São José', race: 'Shízhī-hǔ' })
  assert.notDeepEqual(named, base)
  assert.deepEqual(await renderBuild({ name: 'São José'.normalize('NFD'), race: 'Shízhī-hǔ' }), named)
  const oversized = await renderBuild({ name: '🌿'.repeat(90), outfit: 'W'.repeat(200) })
  decode(oversized)
})

test('the second weapon and its binding change separate rows in the social preview', async () => {
  const plan = { ...showcase, secondWeapon: 'Recurve Bow', secondEnchantment: 'Ruby' }
  const a = decode(await renderBuild(plan)).data
  const b = decode(await renderBuild({ ...plan, secondWeapon: 'Night Tanto' })).data
  const c = decode(await renderBuild({ ...plan, secondEnchantment: 'Amethyst' })).data
  const row = (bytes, y) => bytes.subarray(4800*y, 4800*(y+27))
  assert.deepEqual(row(a,344), row(b,344))
  assert.notDeepEqual(row(a,376), row(b,376))
  assert.notDeepEqual(row(a,376), row(c,376))
})
