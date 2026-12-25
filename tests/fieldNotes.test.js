import test from 'node:test'
import assert from 'node:assert/strict'
import { reckoningCap, reckoningExample, reckoningScores, venomous } from '../src/data/fieldNotes.js'
import { enchantments, outfits, accessories, wornItems } from '../src/data/equipment.js'
import { equipmentStats, gearItem } from '../src/gear.js'
import { empty, sanitize, serialize, deserialize } from '../src/model.js'

test('The Reckoning keeps the 372-point example separate from a fresh score', () => {
  const total = (points) => Object.values(points).reduce((sum, value) => sum + value, 0)
  assert.equal(reckoningCap, 500)
  assert.equal(total(reckoningScores()), 0)
  assert.equal(total(reckoningScores(reckoningExample)), 372)
  assert.deepEqual(reckoningScores(reckoningExample), reckoningExample)
})

test('Each Reckoning category caps its own points and ignores invalid or extra values', () => {
  assert.deepEqual(
    reckoningScores({
      'Cantos climbed': 400,
      'Classes taken': -1,
      'Decks opened': 17.6,
      'Jobs finished': Number.NaN,
      'Bosses felled': 55,
      'Bounty claimed': 55,
      'Roads and banners': 'invalid',
      Unknown: 100,
    }),
    {
      'Cantos climbed': 250,
      'Classes taken': 0,
      'Decks opened': 17,
      'Jobs finished': 0,
      'Bosses felled': 50,
      'Bounty claimed': 25,
      'Roads and banners': 0,
    },
  )
})

test('Venomous can travel as a custom note without adding a gem or changing gear totals', () => {
  assert.match(venomous.description, /one in four chance to poison the attacker/)
  assert.ok(!JSON.stringify([enchantments, outfits, accessories, wornItems]).includes(venomous.name))
  const passive = venomous.name + ' · ' + venomous.description
  const plan = sanitize({
    ...empty,
    custom: { Arms: 'Custom gear' },
    rolls: { Arms: { item: 'Custom gear', passive } },
  })
  const restored = deserialize(serialize(plan))
  assert.equal(gearItem(restored, 'Arms').passive, passive)
  assert.deepEqual(equipmentStats(restored), equipmentStats(empty))
})
