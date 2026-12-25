import assert from 'node:assert/strict'
import test from 'node:test'
import { outfits, weapons, sanitize } from '../src/model.js'
import { gearItem, gearStats, gearUnits } from '../src/gear.js'
import { itemFacts, parseRecipe } from '../src/itemFacts.js'
import { choiceGroups } from '../src/choices.js'
import { weaponDamage } from '../src/weapons.js'

const outfit = name => outfits.find(item => item.name === name)
const build = sanitize({})

test('Crafting separates cost, restrictions and material names with quantities', () => {
  assert.deepEqual(parseRecipe(outfit('Evil Swordsman').crafting), {
    priced: true, cost: '333',
    materials: [
      { name: 'String', count: 8 },
      { name: 'Coarse Fur', count: 8 },
      { name: 'Tempering Cinder', count: 1 },
    ],
  })
  const exclusive = parseRecipe(outfit('Heart Path').crafting)
  assert.equal(exclusive.priced, false)
  assert.equal(exclusive.cost, 'Heart Path only')
  assert.equal(parseRecipe(outfit('Crag Furs').crafting), null)
  for (const item of [...outfits, ...weapons].filter(i => i.crafting)) {
    const { materials } = parseRecipe(item.crafting)
    assert.ok(materials.length > 0 && materials.every(m => m.count > 0 && m.name.length), item.name)
  }
})

test('Wiki and worn outfit list the same permanent stats, leaving passives separate', () => {
  for (const item of outfits) {
    const equipped = gearItem({ outfit: item.name }, 'Outfit')
    assert.deepEqual(itemFacts(equipped, build), itemFacts(item, build), item.name)
  }
  assert.deepEqual(itemFacts(outfit('Nomad of the Scorched'), build).map(f => [f.key, f.value]), [
    ['health', 10], ['speed', 2], ['heatResistance', 49], ['durability', 125],
  ])
  assert.deepEqual(itemFacts(outfit('Lost Traveler'), build), [])
})

test('Gear inspection respects removed bonuses, units and the stat keys used for icons', () => {
  const item = { health: 10, stats: { heatResistance: 0, blood: 3, damage: 2.5 } }
  const facts = itemFacts(item, build)
  const choices = choiceGroups(facts.map(({ key }) => ({ stat: key, name: key, label: gearStats[key] })))
  assert.equal(facts.length, 3)
  for (const [i, fact] of facts.entries()) {
    assert.equal(fact.unit, gearUnits[fact.key])
    assert.equal(choices[0].options[i].stat, fact.key)
    assert.notEqual(fact.key, 'health')
  }
})

test('A forge preview is distinct from inventory damage, critical and posture', () => {
  const raiun = weapons.find(item => item.name === 'Raiun')
  assert.deepEqual(itemFacts(raiun, build, true).map(f => f.value), [11.8, 11.8, 13, 24])
  const jian = weapons.find(item => item.name === 'Jian Han')
  const facts = itemFacts(jian, build, true)
  assert.equal(facts.find(f => f.label === 'Trello damage').value, 5)
  assert.ok(!facts.some(f => f.key === 'Sinew'))
  assert.equal(facts.find(f => f.key === 'critical').value, jian.critical)
})

test('Tatsunami preserves the observed Jian roll without auto-equipping the sample binding', () => {
  const sword = weapons.find(w => w.name === 'Tatsunami')
  assert.deepEqual([sword.type, sword.family, sword.rarity], ['Katana', 'Jian', 'Mythic'])
  assert.deepEqual(sword.inventorySample, { damage: 10.6, criticalBonus: 12, enchantments: ['Onyx'] })
  assert.match(sword.passive, /Heart Path, Martial Pinnacle or Three Flowers.*glass sword.*critical hit.*cooldown/)
  const plan = sanitize({ weapon: sword.name, points: { Sinew: 75 } })
  assert.equal(plan.weapon, sword.name)
  assert.equal(plan.enchantment, '')
  assert.equal(sanitize({ ...plan, enchantment: 'Onyx' }).enchantment, 'Onyx')
  assert.equal(weaponDamage(sword, plan), 10.6)
  assert.deepEqual(itemFacts(sword, plan, true).map(f => [f.label, f.value]),
    [['Inventory damage', 10.6], ['Critical', 15], ['Posture', 24]])
})

test('Beast Hunter keeps the inspected roll independent of build attributes', () => {
  const gun = weapons.find(item => item.name === 'Beast Hunter')
  assert.deepEqual(gun.otherSample, { damage: 7.3, criticalBonus: 13, sellPrice: 38 })
  for (const Sinew of [0, 75]) {
    const plan = sanitize({ weapon: gun.name, points: { Sinew }, scaling: { [gun.name]: 1 } })
    assert.equal(plan.weapon, gun.name)
    assert.equal(plan.enchantment, '')
    assert.equal(plan.scaling[gun.name], undefined)
    assert.equal(weaponDamage(gun, plan), 7.3)
    assert.deepEqual(itemFacts(gun, plan, true).map(f => [f.label, f.value]),
      [['Inventory damage', 7.3], ['Critical', 12], ['Posture', 20]])
  }
})

test('Bone Maws keeps its crafting value separate from the catalogue', () => {
  const item = weapons.find(w => w.name === 'Bone Maws')
  assert.deepEqual(itemFacts(item, build, true).filter(f => f.key === 'damage').map(f => [f.label, f.value]),
    [['Crafting damage · Tetsugen', 6], ['Trello damage', 8]])
  assert.equal(item.crafting, '400 · 5 Steel Ore · 2 Gold Ore · 4 Coal · 2 Scorpion Stinger')
  for (const weapon of weapons) {
    assert.equal(weaponDamage(weapon), weapon.craftDamage ?? weapon.inventorySample?.damage ?? null, weapon.name)
    if (weapon.craftDamage != null) assert.ok(weapon.crafting && weapon.craftSmith)
  }
})
