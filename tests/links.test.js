import test from 'node:test'
import assert from 'node:assert/strict'
import { linkId, linkPath, isLinked, randomHex } from '../src/links.js'
import { cards, sanitize, stats, requirement } from '../src/model.js'

test('Public build paths are short, portable to custom domains, and canonical', () => {
  for (const id of ['0'.repeat(32), 'f'.repeat(32), randomHex(16)]) {
    const path = linkPath(id)
    assert.match(path, /^\/b\/[A-Za-z0-9_-]{22}$/)
    assert.equal(linkId('https://example.org' + path), id)
    assert.equal(linkId('https://builder.example.net' + path + '/'), id)
    assert.equal(isLinked({id, revision:1}), true)
    assert.equal(isLinked({id}), false)
  }
  for (const url of ['file:///b/aaaaaaaaaaaaaaaaaaaaaa', 'https://example.org/b/short',
    'https://example.org/b/AAAAAAAAAAAAAAAAAAAAAB', 'https://example.org/b/../../bad']) {
    assert.equal(linkId(url), null)
  }
})

test('Virtuous is a classification without a known Karma gate. Only documented stats apply.', () => {
  const virtuous = cards.filter(c => c.category === 'Virtuous')
  assert.deepEqual(virtuous.map(c => c.name).sort(), ['Guardian', 'Shield Bearer', 'Steadfast'])
  const plan = sanitize({ xpLevel: 20, cards: virtuous.map(c => c.name) })
  for (const card of virtuous) assert.equal(requirement(plan, card), '')
  const totals = stats(plan)
  assert.equal(totals.health, 80 + 5 + 6)
  assert.equal(totals.posture, 4)
  assert.equal(totals.pulse, 0)
  assert.equal(totals.speed, 0)
  assert.deepEqual(stats({...plan, malice:100}), totals)
})

test('Effects without visible stat bonuses do not turn into unconditional stat increases', () => {
  const plan = sanitize({xpLevel:20, points:{Sinew:75, Vitality:75}, cards:['Anger','Tidewalker','Warlord','Beastbane']})
  assert.deepEqual(stats(plan), stats({...plan,cards:[]}))
})
