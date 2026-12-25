import test from 'node:test'
import assert from 'node:assert/strict'
import LZString from 'lz-string'
import { tagOptions, tagGroups, sanitizeTags, maxTags } from '../src/data/tags.js'
import { example, weapons, trees, sanitize, serialize, deserialize } from '../src/model.js'

test('All tag choices are unique and match their catalogue and share-code labels', () => {
  const names = tagOptions.map(({ name }) => name.toLowerCase())
  assert.equal(new Set(names).size, names.length)
  assert.deepEqual(new Set(tagGroups.Weapons), new Set(weapons.map(({ type }) => type)))
  assert.deepEqual(new Set(tagGroups.Remnants), new Set(Object.keys(trees)))
  for (const { name, group } of tagOptions) {
    assert.ok(tagGroups[group].includes(name))
    const code = serialize({ ...example, tags: [name.toUpperCase()] })
    assert.deepEqual(deserialize(code).tags, [name])
  }
})

test('Keep the first five distinct valid choices in their original order', () => {
  const inputs = [
    '<b>PvE</b>',
    'PVp',
    'pvp',
    'guardbreak',
    'Guard Break',
    '  GuaRD    BREAk  ',
    'Gladiator Call',
    'Pulse Gain',
    'DPS',
    'Solo',
  ]
  const tags = sanitizeTags(inputs)
  assert.equal(tags.length, maxTags)
  assert.deepEqual(tags, ['PvP', 'Guard Break', 'Gladiator Call', 'Pulse Gain', 'DPS'])
  assert.deepEqual(sanitizeTags(tags), tags)
})

test('Old preset names still load and only approved spellings survive in old links', () => {
  for (const label of ['PvE', 'PvP', 'Solo', 'Group', 'DPS', 'Tank', 'Support', 'Hybrid']) {
    assert.deepEqual(sanitizeTags([label]), [label])
  }
  const before = {
    ...example,
    tags: ['Endgame', 'custom label', '1 v 1', '2 v 2', 'bossing'],
    notes: 'Keep the original build notes.',
  }
  const after = { ...before, tags: ['End Game', '1v1', '2v2', 'Boss Hunting'] }
  const code = '1.' + LZString.compressToEncodedURIComponent(JSON.stringify(before)).replaceAll('+', '_')
  assert.deepEqual(deserialize(code), after)
  assert.deepEqual(sanitize(before), after)
})

test('Invalid and arbitrary tag data cannot enter the planner through JSON or sharing', () => {
  const invalid = [
    'Foo',
    'Solo!!!!!',
    ['Solo'],
    { name: 'Tank' },
    10,
    null,
    'toString',
    '__proto__',
    'PvP'.repeat(1000),
  ]
  for (const tags of [invalid, null, { name: 'DPS' }, 'PvE']) {
    const plan = { ...example, tags }
    assert.deepEqual(sanitize(plan), example)
    assert.deepEqual(deserialize(serialize(plan)), example)
  }
})
