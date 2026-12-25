import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cards, classes, racial, trees, canPickCard, deckLimit, deserialize, requirement,
  sanitize, serialize, stats,
} from '../src/model.js'
import { match } from '../src/choices.js'

const card = name => cards.find(c => c.name === name)
const points = { Sinew: 75, Vitality: 75, Resolve: 50 }
const oneSea = [
  'Practiced Draw',
  'Cracked Facade', 'Dual Flow', 'Mirror Mask', 'Twin Currents',
  'Dark Tithe', 'Light Returns', 'Sealed Fate', 'Yin Yang Ward',
  'Pressing On', 'Reversal', 'Riposte Timing', 'Shatterpoint', 'Perfect Form', 'Stillwater',
  'Heavy Hand', 'Close Shave', 'Edge Discipline', 'Pinning Strike', 'Thousand Cuts',
  'Butcher', 'Cull the Weak', 'Finality', 'Blood Harvest', 'Cold Hands',
  'Beastbane', 'Hamstring', 'Plunderer', 'Dragonslayer',
  'Blood Rush', 'Quarry', 'Relentless Pursuit', "Tracker's Eye",
  'Stone Face', 'Measured Guard', 'Saltwater',
  'Concussion', 'Dread', 'Warlord',
  'Pain Endures', 'Immovable', "Cucco's Wrath", 'Scars', 'Sure Hands',
]

test('All 44 photographed One Sea picks fit, with only unconditional bonuses counted', () => {
  const plan = sanitize({ points, className: 'One Sea' })
  for (const name of oneSea) {
    assert.ok(canPickCard(plan, card(name)), name)
    plan.cards.push(name)
  }
  assert.equal(plan.cards.length, 44)
  assert.equal(deckLimit(20, 'One Sea'), 40)
  assert.equal(deckLimit(19, 'One Sea'), 33)
  assert.ok(canPickCard(plan, card('Keen Eye')))
  assert.deepEqual(deserialize(serialize(plan)), plan)
  const result = stats(plan)
  assert.equal(result.bonuses.length, 10)
  assert.deepEqual(result, {
    ...stats({ ...plan, cards: [] }), bonuses: result.bonuses,
    health: 107, posture: 122, blood: 56, pulse: 15,
    speed: 3, postureRecovery: 32, damage: 12, postureDamage: 4,
  })
  const changed = sanitize({ ...plan, className: 'Stalker' })
  assert.equal(requirement(changed, card('Sure Hands')), '')
  assert.match(requirement(changed, card('Dark Tithe')), /One Sea/)
  assert.deepEqual(sanitize({ ...changed, className: 'One Sea' }), plan)
})

test('Both photographed Ultras can use the preceding class cards without unlocking other paths', () => {
  const available = (className, xpLevel, name) =>
    canPickCard(sanitize({ className, xpLevel }), card(name))
  assert.ok(available('Stalker', 1, 'Practiced Draw'))
  assert.ok(!available('Stalker', 20, 'Cracked Facade'))
  assert.ok(available('Two-Rivers', 10, 'Practiced Draw'))
  assert.ok(available('Two-Rivers', 10, 'Cracked Facade'))
  assert.ok(!available('Two-Rivers', 20, 'Dark Tithe'))
  assert.ok(!available('One Sea', 14, 'Yin Yang Ward'))
  assert.ok(available('One Sea', 15, 'Yin Yang Ward'))
  assert.ok(!available('One Sea', 20, 'Wind Cutter'))
  for (const name of ['Honest Footing', 'Wind Cutter', 'Red Leaves', 'Steel Tempest'])
    assert.ok(available('Wind Dancer', 20, name))
  assert.ok(!available('Wind Dancer', 20, 'Practiced Draw'))
  assert.ok(match('Two Rivers', 'Two-Rivers'))
  assert.ok(match('Two-Rivers', 'Two Rivers'))
})

test('Offers and inventory share a pick, while passives and uninspected details stay distinct', () => {
  assert.equal(card('Red Leaves').handRarity, 'Legendary')
  assert.equal(card('Red Leaves').rarity, 'Indelible')
  assert.match(card('Red Leaves').description, /0\.3 second cooldown/)
  assert.equal(card('Red Leaves').blood, 8)
  assert.equal(card('Pressing On').posture, 3)
  assert.equal(card('Relentless Pursuit').speed, 3)
  assert.equal(card('Bob and Weave').description, null)
  assert.equal(card('Firm Footing').posture, 3)
  assert.match(card('Firm Footing').description, /Blocking takes 6% less posture damage/)
  assert.equal(card("Cucco's Wrath").required, 15)
  assert.equal(card("Cucco's Wrath").attribute, 'Resolve')
  assert.deepEqual(trees['Hero of Time'].effects, { 3: { speed: 3 }, 5: { pulse: 15 } })
  assert.deepEqual(trees.Survivor.effects, { 5: { injuryResistance: 20 } })
  assert.equal(card('Scars').attribute, 'Sinew')
  assert.equal(card('War Chest').inferred, 'postureDamage')
  for (const [name, passive, clue] of [
    ['Heaven-Defying Fist', 'Hang Time', /light attacks.*aloft.*juggles/],
    ['Two-Rivers', 'Facade', /M2.*Rushdown.*6 seconds/],
    ['One Sea', 'Taiji', /11 true damage.*10 seconds.*30 seconds.*25 seconds/],
    ['Wind Dancer', 'Seiran no Kamae', /three gusts/],
  ]) {
    const trait = classes.find(c => c.name === name).trait
    assert.equal(trait.name, passive)
    assert.match(trait.description, clue)
    assert.equal(card(passive), undefined)
  }
})

test('The Canto 17 inventory keeps its ten class cards awake across both Super slots', () => {
  const names = ['Unmoved', 'Heart Rhythm', 'Empty Shell', 'Hollowed', "Puppet's Patience",
    'Strung Up', 'Threadbare', 'Brush Rhythm', 'Brushstroke', 'Unbounded']
  const plan = sanitize({ xpLevel: 17, race: 'Noctari', className: 'Heart Path',
    secondClass: 'Hollow Vessel', extraClass: 'Martial Pinnacle' })
  for (const name of names) {
    assert.ok(canPickCard(plan, card(name)), name)
    plan.cards.push(name)
    assert.equal(requirement(plan, card(name)), '')
  }
  assert.deepEqual(deserialize(serialize(plan)), plan)
  assert.deepEqual(stats(plan), { ...stats({ ...plan, cards: [] }), health: 80, posture: 34, reduction: 4 })
  const only = sanitize({ xpLevel: 17, className: 'Hollow Vessel' })
  assert.ok(!canPickCard(only, card('Unmoved')))
  assert.ok(canPickCard(only, card('Empty Shell')))
  assert.ok(canPickCard(sanitize({ xpLevel: 1, className: 'Stonecleaver' }), card('Unmoved')))
  const trait = classes.find(c => c.name === 'Martial Pinnacle').trait
  assert.equal(trait.name, 'Not Limited to the Heavens')
  assert.match(trait.description, /20%.*in the air/)
  assert.equal(card(trait.name), undefined)
  assert.match(racial.find(t => t.name === 'Fledgling').description, /Akuro.*Where the Moon Drinks.*shrine/)
})

test('Mazari heat resistance counts once, burn progression and Hellbrand stay conditional', () => {
  const traits = racial.filter(t => t.tree === 'Mazari')
  assert.equal(traits.length, 6)
  assert.equal(stats(sanitize({ race: 'Mazari' })).heatResistance, 25)
  assert.equal(stats(sanitize({ race: 'Mazari' })).damage, 0)
  assert.equal(traits.filter(t => t.description.includes('6% more damage')).length, 2)
  assert.match(traits.find(t => t.name === 'Hellbrand').description,
    /Set 20 enemies on fire.*3 seconds.*6 seconds per target.*33%/)
})

test("Heaven's Equal preserves all 45 awake picks at Canto 20 and keeps Hang Time separate", () => {
  const plan = sanitize({ points, className: "Heaven's Equal" })
  const names = [
    'Bob and Weave', 'Coiled Fists', 'Dragon Scale', "Dragon's Roar", "Dragon's Weight",
    'Dive Bomber', 'Equal Footing', 'Skyfall', 'Soaring Dragon',
    'Beastbane', 'Field Notes', 'Keen Eye', 'Old Foes', 'Thick Hide', 'Pack Breaker', 'Plunderer', 'Unshaken',
    'Heavy Hand', 'Iron Rhythm', 'Rolling Guard', 'Edge Discipline', 'Thousand Cuts',
    'Pressing On', 'Reversal', 'Steeled', 'Riposte Timing', 'Tempered Guard',
    'Anger', 'Measured Strikes', 'Concussion', 'Dread', 'Measured Guard', 'Mire', 'Saltwater',
    'Blood Rush', 'Quarry', 'Relentless Pursuit', 'Firm Footing', 'Pain Endures', 'Settled Stance',
    'Bunny Hood', 'Hey, Listen!', 'Kindling', 'Sunbaked', "Duelist's Focus",
  ]
  for (const name of names) {
    assert.ok(canPickCard(plan, card(name)), name)
    plan.cards.push(name)
    assert.equal(requirement(plan, card(name)), '', name)
  }
  assert.equal(plan.cards.length, 45)
  assert.equal(deckLimit(20, plan.className), 40)
  assert.equal(deckLimit(19, plan.className), 33)
  assert.ok(canPickCard(plan, card('Scars')))
  assert.deepEqual(deserialize(serialize(plan)), plan)
  const result = stats(plan)
  assert.equal(result.bonuses.length, 10)
  assert.deepEqual(result, {
    ...stats({ ...plan, cards: [] }), bonuses: result.bonuses,
    health: 129, posture: 129, blood: 10, pulse: 8, heatResistance: 100,
    speed: 7, postureRecovery: 40, damage: 12, postureDamage: 4,
  })
  const changed = sanitize({ ...plan, className: 'One Sea' })
  assert.equal(requirement(changed, card("Duelist's Focus")), '')
  assert.deepEqual(sanitize({ ...changed, className: plan.className }), plan)
})

test('Dragon techniques respect class and Canto while conditional bonuses stay out of totals', () => {
  const fist = sanitize({ className: 'Heaven-Defying Fist', xpLevel: 10 })
  assert.ok(canPickCard(fist, card('Dragon Scale')))
  assert.ok(!canPickCard(fist, card('Skyfall')))
  assert.ok(!canPickCard({ ...fist, canto: 9 }, card('Coiled Fists')))
  assert.ok(!canPickCard({ ...fist, className: 'One Sea', canto: 20 }, card('Dragon Scale')))
  assert.match(card('Skyfall').description, /12% more damage.*8 second cooldown/)
  assert.match(card('Dive Bomber').description, /10% more damage.*8 second cooldown/)
  assert.equal(card("Duelist's Focus").category, 'Wayfarer')
  assert.equal(card("Duelist's Focus").tree, 'Unbound')
  for (const name of ['Iron Rhythm', 'Rolling Guard']) {
    assert.equal(card(name).category, 'Fist')
    assert.equal(card(name).tree, 'Armsman')
  }
  const plan = sanitize({ points, cards: ['Firm Footing', 'Bunny Hood', 'Hey, Listen!', "Duelist's Focus"] })
  assert.deepEqual(stats(plan), { ...stats({ ...plan, cards: [] }), health: 86, posture: 3, speed: 4, pulse: 8 })
  for (const [sealed, oath] of Object.entries({
    Bloodbound: 'Contrarian', Fugitive: 'Hunter', Survivor: 'Warmonger', Technician: 'Armsman',
    Windstep: 'Steadfast', Wintersworn: 'Sunforged',
  })) assert.equal(trees[sealed].sealedBy, oath)
  assert.equal(trees.Sunforged.bonuses[3], 'Heat takes hold of you more slowly.')
  assert.deepEqual(trees.Sunforged.effects[5], { damage: 3 })
})
