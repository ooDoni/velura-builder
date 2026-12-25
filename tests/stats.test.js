import test from 'node:test'
import assert from 'node:assert/strict'
import { statInfo, statGroups } from '../src/data/statInfo.js'
import { attributes, breakdown, serialize, deserialize, sanitize, statLabels } from '../src/model.js'
import { gearUnits } from '../src/gear.js'

test('Each inventory cell, bonus and Codex attribute has an explanation', () => {
  const keys = Object.values(statGroups).flat()
  assert.equal(new Set(keys).size, 15)
  for (const key of keys) assert.ok(statLabels[key])
  assert.deepEqual(new Set(Object.keys(statInfo)), new Set([...attributes, ...Object.keys(statLabels)]))
  for (const description of Object.values(statInfo)) assert.ok(description.trim())
})

test('Toxin and injury rolls survive saving and contribute only through equipment', () => {
  const build = sanitize({
    accessory: 'Visor',
    custom: { Legs: 'Boots' },
    rolls: {
      Head: { stats: { toxinResistance: 4.5, injuryResistance: 2.3 } },
      Legs: { stats: { toxinResistance: 2.3, injuryResistance: 1.2 } },
    },
  })
  const restored = deserialize(serialize(build))
  const { total, equipment, remnants, base } = breakdown(restored)
  for (const [key, amount] of Object.entries({ toxinResistance: 6.8, injuryResistance: 3.5 })) {
    assert.equal(gearUnits[key], '%')
    assert.equal(total[key], amount)
    assert.equal(equipment[key], amount)
    assert.equal(base[key] + remnants[key], 0)
  }
})

test('Scalen innate adds Pulse Gain, separate from the maximum Pulse bonus', () => {
  const { base, total } = breakdown(sanitize({ race: 'Scalen' }))
  assert.equal(base.pulseGain, 10)
  assert.equal(total.pulseGain, 10)
  assert.equal(total.pulse, 0)
})
