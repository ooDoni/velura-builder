import test from 'node:test'
import assert from 'node:assert/strict'
import { gearItem, gearRarities, equipmentStats, wornChange } from '../src/gear.js'
import { sanitize, serialize, deserialize } from '../src/model.js'

function equip(build, ...args) {
  return sanitize({ ...build, ...wornChange(build, ...args) })
}

test('A new crown and charm keep their names and rarity without inheriting sample bonuses', () => {
  const crown = 'Stormwake Crown'
  const charm = 'Omamori of Safe Roads'
  const older = sanitize({ accessory: crown, custom: { 'Charm 2': charm } })
  assert.equal(equipmentStats(older).posture, 4)
  assert.equal(equipmentStats(older).fallResistance, 11.1)
  const head = equip({}, 'Head', crown, 'Rare', {}, gearItem(older, 'Head').setBonus)
  const current = equip(head, 'Charm 2', charm, 'Common')
  assert.deepEqual(current.rolls.Head, { item: crown, rarity: 'Rare' })
  assert.deepEqual(current.rolls['Charm 2'], { item: charm, rarity: 'Common' })
  const restored = deserialize(serialize(current))
  assert.deepEqual(restored, current)
  assert.deepEqual(equipmentStats(restored), equipmentStats({}))
  assert.match(gearItem(restored, 'Head').setBonus, /Stormwake/)
  const cleared = equip(current, 'Head', crown, '')
  assert.equal(gearItem(deserialize(serialize(cleared)), 'Head').rarity, '')
  assert.deepEqual(gearItem(cleared, 'Head').stats, {})
})

test('Changing rarity never scales rolls, adds a stat or changes a second copy', () => {
  const base = equip({ outfit: 'Court General' }, 'Charm 1', 'Jade', 'Rare', { speed: 1.2 })
  for (const rarity of ['', ...gearRarities]) {
    const build = equip(base, 'Charm 2', 'Jade', rarity, { damage: 2.5 }, 'A note')
    const saved = deserialize(serialize(build))
    assert.equal(gearItem(saved, 'Charm 1').rarity, 'Rare')
    assert.equal(gearItem(saved, 'Charm 2').rarity, rarity)
    assert.equal(gearItem(saved, 'Charm 2').passive, 'A note')
    assert.equal(equipmentStats(saved).speed, 1.2)
    assert.equal(equipmentStats(saved).damage, 2.5)
    assert.equal(equipmentStats(saved).health, 50)
    assert.deepEqual(equip(saved, 'Charm 2', ''), base)
  }
})

test('Stale or malformed metadata does not follow a different piece', () => {
  const build = equip({}, 'Face', 'Visor', 'Rare')
  assert.deepEqual(sanitize({ ...build, custom: { Face: 'Mask' } }).rolls, {})
  for (const rarity of ['unknown-tier', ['Rare'], 42]) {
    const plan = sanitize({ ...build, rolls: { Face: { rarity, stats: { health: 4 } } } })
    assert.deepEqual(plan.rolls.Face, { item: 'Visor', stats: { health: 4 } })
  }
})

test('Manual pieces accept decimal commas and keep heat affinity separate from percent resistance', () => {
  const rolls = { health: '+4', heatAffinity: '0,12', speed: '5' }
  const plan = equip({ outfit: 'Crag Furs' }, 'Head', 'Head', 'Uncommon', rolls, 'You move 5% faster.', 'Light')
  const restored = deserialize(serialize(plan))
  assert.deepEqual(restored, plan)
  assert.equal(gearItem(restored, 'Head').weight, 'Light')
  assert.deepEqual(gearItem(restored, 'Head').stats, { health: 4, heatAffinity: 0.12, speed: 5 })
  const totals = equipmentStats(restored)
  assert.equal(totals.health, 14)
  assert.equal(totals.heatAffinity, 0.12)
  assert.equal(totals.heatResistance, 0)
  assert.equal(totals.speed, 5)
  assert.equal(equipmentStats(equip(restored, 'Head', '')).health, 10)
  const known = equip({}, 'Head', 'Stormwake Crown', 'Uncommon', { health: 4 })
  assert.equal(gearItem(known, 'Head').passive, '')
  assert.equal(gearItem(known, 'Head').weight, undefined)
  assert.deepEqual(gearItem(known, 'Head').stats, { health: 4 })
})

test('All eleven randomized slots have independent values and the fixed outfit stays intact', () => {
  const slots = ['Head', 'Face', 'Neck', 'Arms', 'Shoulders', 'Pants', 'Legs', 'Torso', 'Charm 1', 'Charm 2', 'Charm 3']
  let build = { outfit: 'Court General' }
  for (const [i, slot] of slots.entries()) build = equip(build, slot, slot, 'Rare', { health: i + 1, heatAffinity: 0.1 })
  const restored = deserialize(serialize(build))
  assert.equal(equipmentStats(restored).heatAffinity, 1.1)
  assert.equal(equipmentStats(restored).health, 116)
  assert.equal(restored.outfit, 'Court General')
  assert.equal(equipmentStats(equip(restored, 'Head', 'Head', 'Mythic', { health: -2 })).health, 113)
})

test('Bindings follow the accessory and slot independently of notes, rolls and saved rarity', () => {
  for (const [slot, name, binding, effect, requirements] of [
    ['Face', 'Crimson Oni Mask', "Ogre's Appetite", /3%.*20s/, 'Sinew + Vitality 30'],
    ['Head', 'Blackscale Kabuto', 'Scale Wall', /15%.*3 seconds.*6s/, 'Sinew + Vitality 30, Sinew 35'],
    ['Torso', 'Gatewarden Lamellar', 'Hold the Line', /20%.*3 seconds.*5s/, 'Sinew + Vitality 30, Sinew 45'],
    ['Charm 3', 'Omamori of Safe Roads', 'Vampiric', /10%.*against players/, undefined],
  ]) {
    const onlyItem = equip({}, slot, name)
    assert.deepEqual(equipmentStats(onlyItem), equipmentStats({}))
    assert.equal(gearItem(onlyItem, slot).binding.name, binding)
    const saved = deserialize(serialize(equip(onlyItem, slot, name.toUpperCase(), 'Rare',
      { health: 9, speed: -2.5 }, 'Manual seam', 'Heavy')))
    const item = gearItem(saved, slot)
    assert.equal(item.binding.name, binding)
    assert.match(item.binding.text, effect)
    assert.equal(item.requirements, requirements)
    assert.equal(item.passive, 'Manual seam')
    assert.equal(item.rarity, 'Rare')
    assert.deepEqual(item.stats, { health: 9, speed: -2.5 })
    assert.equal(gearItem(equip(saved, slot, 'Another'), slot).binding, undefined)
    assert.equal(gearItem(equip(saved, slot, ''), slot).binding, undefined)
    assert.equal(gearItem(equip({}, 'Legs', name), 'Legs').binding, undefined)
  }
})

test('The War Belt Binding and Ashina Vanguard set do not add conditional or rolled stats', () => {
  const belt = equip({}, 'Torso', 'Gilded War Belt')
  const armor = equip(belt, 'Torso', 'Ashina Do')
  assert.equal(gearItem(belt, 'Torso').binding.name, 'Unbowed')
  assert.equal(gearItem(armor, 'Torso').binding, undefined)
  assert.equal(gearItem(armor, 'Torso').setName, 'Ashina Vanguard')
  assert.match(gearItem(armor, 'Torso').setBonus, /6 Posture.*Unbroken Gate.*10 posture/)
  for (const build of [belt, armor]) assert.deepEqual(equipmentStats(build), equipmentStats({}))
})
