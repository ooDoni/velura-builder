import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cards,
  canPickCard,
  deckLimit,
  deserialize,
  empty,
  example,
  requirement,
  sanitize,
  serialize,
  showcase,
  statLabels,
  stats,
} from '../src/model.js'

const card = (name) => cards.find((item) => item.name === name)
const kazekiri = ['Edge of the Gale', 'Gale Step', 'Tailwind', 'Wind Cutter']
const fivePicks = [...kazekiri, 'Tidewalker']
const tomoe = ['Blade and Bow', 'Steady Volley', 'Single Stroke', 'Charged Air', 'Earthbound']
const ashina = ['Mind on One', 'One Stroke, Twice', 'Lightning Reversal', 'Sakura Rain', 'Falling Thunder']

// Offers recorded in the captures of 10–25 Dec 2026.
const lote013 = ['Opening Cut', "Executioner's Step", "Otter's Grace", 'Last Stand', "Master's Beam", 'Riposte', 'Flow State',
  'Forest Child', 'Coiled Current', 'Tide Turner', 'Eternal Return', 'Open Wound', 'Frozen Resolve', 'Thorn in the Dark',
  'Trophy Hall', 'Iaijutsu', 'Drawn In', 'The Sword Returns', 'Sword Step', 'Feed the Flame', 'Clear Sky', 'Held Breath',
  'Unbroken Wind', 'Thunderflurry', 'Mortal Empowerment', 'Surpassing Radiance']

test('Previously indexed hands and newly supplied offers appear once with their recorded rarity', () => {
  const wispHands = [
    ['Tidewalker', "Forager's Luck", 'Shield Bearer'],
    ['Tailwind', 'Wind Cutter', 'Gust Wall'],
    ['Slipstream', 'Edge of the Gale', 'Gust Wall'],
    ['Gale Step', 'Wind Cutter', 'Gust Wall'],
    ['Slipstream', 'Wind Cutter', 'Gust Wall'],
    ['Pressing On', 'Patient Guard', 'Echoed Strike'],
    ['Steel Tempest'],
    ['Whirling Leaves', 'Red Leaves', 'Divine Gale'],
    ['Whirling Leaves', 'Hisagi Draw', 'Red Leaves'],
    ['Hisagi Draw', 'Full Sail', 'Red Leaves'],
    ['Hisagi Draw', 'Eye of the Storm', 'Red Leaves'],
    ['Quarry', 'Sunbaked', 'Thick Skin', 'Settled Stance'],
    ['Clotting', 'Patient Guard', 'Settled Stance', 'Cold Hands'],
    ['Thick Skin', 'Blood Rush', 'Quarry', 'Counterweight'],
    ['Reversal', 'Finality', 'Old Foes', 'Bloodied Resolve'],
    ['Thick Hide', 'Keen Eye', 'Hearthblood', 'Quarry'],
    ['Old Foes', 'Sure Hands', 'Quarry', 'Lionheart'],
    ['Green Rupee', 'Skinner', 'Thick Hide', 'Refusal'],
    ['Measured Strikes', 'Skinner', 'Hearthside', 'Quick Recovery'],
    ['Skinner', 'Relentless Pursuit', 'Steeled', 'Edge Discipline'],
    ['Haggler', 'Measured Strikes', 'Desperation', 'Featherweight'],
    ['Keen Eye', 'First Blood', 'Giant Slayer', 'Lionheart'],
    ['Swift Current', 'Clotting', 'Pressing On', 'Concussion'],
    ['Sunbaked', 'Settled Stance', 'Blade and Bow', "Tracker's Eye"],
    ['Steady Volley', 'Single Stroke', 'Charged Air', 'Earthbound'],
    ['Steady Volley', 'Charged Air', 'Earthbound'],
    ['Relentless Pursuit', 'Broken Rhythm', 'Concussion', 'Relentless'],
    ['Mind on One', 'One Stroke, Twice', 'Lightning Reversal', 'Sakura Rain'],
    ['Mind on One', 'Falling Thunder', 'Lightning Reversal', 'Sakura Rain'],
    ['Counterweight', 'Close Shave', 'Tempered Guard'],
    ['Patient Guard', 'Stone Face', 'Red Mist'],
    ['Close Quarters', 'Green Rupee', 'Hamstring'],
    ['Hearthside', 'Pinning Strike', "Tracker's Eye"],
    ['Steeled', 'Patient Guard', 'Infamy', 'Fairy in a Bottle'],
    ['Empty Shell', 'Borrowed Strength', "Puppet's Patience", 'Threadbare'],
    ['Empty Shell', 'Hollowed', "Puppet's Patience", 'Threadbare'],
  ]
  const offered = new Set(wispHands.flat())
  assert.equal(wispHands.length, 36)
  assert.equal(offered.size, 79)
  const common = [...wispHands[0], 'Pressing On', 'Patient Guard',
    'Quarry', 'Sunbaked', 'Thick Skin', 'Settled Stance', 'Clotting', 'Blood Rush',
    'Reversal', 'Finality', 'Old Foes', 'Thick Hide', 'Keen Eye', 'Hearthblood', 'Sure Hands', 'Green Rupee', 'Skinner',
    'Measured Strikes', 'Hearthside', 'Quick Recovery', 'Relentless Pursuit', 'Steeled', 'Haggler',
    'Desperation', 'Featherweight', 'First Blood', 'Swift Current', 'Stone Face', 'Close Quarters']
  const legendary = [...wispHands.slice(7, 11).flat(), ...ashina.slice(1), 'Red Mist']
  const needs15 = ['Echoed Strike', 'Cold Hands', 'Counterweight', 'Lionheart', 'Giant Slayer',
    'Edge Discipline', 'Concussion', "Tracker's Eye", 'Relentless', 'Close Shave', 'Tempered Guard',
    'Hamstring', 'Pinning Strike']
  assert.deepEqual(new Set(cards.filter((item) => item.handText).map((item) => item.name)), new Set([...offered, ...lote013, 'Deep Rest','Boss Breaker','Long Lungs']))
  for (const name of offered) {
    assert.equal(cards.filter((c) => c.name === name).length, 1)
    const item = card(name)
    const rarity = name === 'Steel Tempest' ? 'Path' : legendary.includes(name)
      ? 'Legendary' : common.includes(name) ? 'Common' : 'Rare'
    assert.equal(item.handRarity, rarity)
    assert.ok(item.handText)
    const inspectedCommon = common.includes(name) && !item.handOnly && name !== 'Tidewalker'
    assert.equal(item.required, needs15.includes(name) ? 15 : inspectedCommon ? 0 : null, name)
    assert.ok(item.description)
  }
  assert.equal(card('Shield Bearer').category, 'Virtuous')
  assert.equal(card('Shield Bearer').tree, 'Unbound')
  assert.equal(card('Tailwind').tree, 'Kazekiri')
  assert.equal(card('Momentum Edge').tree, 'Tailwind')
  assert.equal(card('Tidewalker').tree, 'Tideborn')
})

test('Swift Current affects swimming only and Concussion keeps its inspected cooldown', () => {
  const swim = card('Swift Current')
  assert.equal(swim.tree, 'Tideborn')
  assert.equal(swim.handText, 'I make you swim 15% faster.')
  const build = sanitize({ xpLevel: 20, cards: [swim.name] })
  assert.equal(requirement(build, swim), '')
  assert.deepEqual(stats(build), stats({ ...build, cards: [] }))
  assert.deepEqual(deserialize(serialize(build)), build)
  const daze = card('Concussion')
  assert.equal(daze.rarity, 'Vivid')
  assert.equal(daze.handRarity, 'Rare')
  assert.match(daze.handText, /2 seconds: half speed, no jumping and blurred sight/)
  assert.match(daze.description, /14 second cooldown/)
})

test('Way of Tomoe offers unlock at Super tier and apply only in combat', () => {
  const plan = sanitize({ className: 'Way of Tomoe', xpLevel: 10 })
  const dual = sanitize({ className: 'Shinobi', secondClass: 'Way of Tomoe', xpLevel: 10 })
  const early = sanitize({ ...plan, xpLevel: 9 })
  const picked = sanitize({ ...plan, cards: tomoe })
  const changed = sanitize({ ...picked, className: 'Marksman' })
  for (const name of tomoe) {
    const item = card(name)
    assert.equal(item.tree, 'Way of Tomoe')
    assert.equal(item.rarity, 'Rare')
    assert.ok(canPickCard(plan, item) && canPickCard(dual, item))
    assert.ok(!canPickCard(early, item))
    assert.match(requirement(changed, item), /Way of Tomoe/)
  }
  assert.deepEqual(deserialize(serialize(picked)), picked)
  assert.deepEqual(stats(picked), stats(plan))
  assert.match(card('Blade and Bow').handText, /land a hit within 2 seconds.*blade and bow.*next hit deal 8%/)
  assert.match(card('Steady Volley').handText, /Marksmen deal 10%/)
  assert.match(card('Single Stroke').handText, /Ichimonji deal 10%/)
  assert.match(card('Charged Air').handText, /slow the target by 9% for 2 seconds/)
  assert.match(card('Earthbound').handText, /Ashina Footing.*8 posture off you/)
})

test("Tracker's Eye keeps its inventory bonus separate from the knockdown effect", () => {
  const item = card("Tracker's Eye")
  assert.match(item.handText, /knock down a player.*15 Pulse/)
  assert.match(item.description, /15 Pulse.*10 second cooldown/)
  const picked = sanitize({ xpLevel: 10, points: { Vitality: 15 }, cards: [item.name] })
  assert.deepEqual(stats(picked), { ...stats({ ...picked, cards: [] }), pulse: 5 })
})

test('Ashina offers require the Ultra class and do not add permanent combat bonuses', () => {
  const plan = sanitize({ className: 'Ashina', xpLevel: 15 })
  const early = sanitize({ ...plan, xpLevel: 14 })
  const picked = sanitize({ ...plan, cards: ashina })
  const changed = sanitize({ ...picked, className: 'Way of Tomoe' })
  for (const name of ashina) {
    const item = card(name)
    assert.equal(item.tree, 'Ashina')
    assert.equal(item.rarity, item.handRarity)
    assert.ok(canPickCard(plan, item))
    assert.ok(!canPickCard(early, item))
    assert.match(requirement(changed, item), /Ashina/)
  }
  assert.deepEqual(picked.cards, ashina)
  assert.deepEqual(deserialize(serialize(picked)), picked)
  assert.deepEqual(stats(picked), stats(plan))
  assert.match(card('Mind on One').handText, /One Mind lands.*5 Pulse/)
  assert.match(card('One Stroke, Twice').handText, /Ichimonji.*a second time/)
  assert.match(card('Lightning Reversal').handText, /parry while Shocked.*clear the Shock from you and Shock the attacker/)
  assert.match(card('Sakura Rain').handText, /Each Sakura Dance cut that lands.*4 Pulse/)
  assert.match(card('Falling Thunder').handText, /Ichimonji lands.*advance your skill cooldowns by 12%/)
})

test('Broken Rhythm counts for Steadfast and Relentless preserves its inventory details', () => {
  const broken = card('Broken Rhythm')
  assert.equal(broken.tree, 'Steadfast')
  assert.match(broken.handText, /break an enemy's guard.*1 second longer.*14 Pulse/)
  const base = sanitize({ xpLevel: 15, cards: ['Pressing On', 'Reversal'] })
  const active = stats({ ...base, cards: [...base.cards, broken.name] })
  assert.equal(active.pulse, stats(base).pulse)
  assert.equal(active.posture, stats(base).posture + 15)
  const item = card('Relentless')
  assert.equal(item.rarity, 'Vivid')
  assert.equal(item.posture, 5)
  assert.match(item.handText, /M1.*past 60% posture.*recovering for 2 seconds/)
  assert.match(item.description, /2 second cooldown/)
  assert.match(card('Relentless Pursuit').description, /12%.*5 second cooldown/)
})

test('Red Mist stacks and Close Quarters distance effects stay out of permanent stats', () => {
  const mist = card('Red Mist')
  const close = card('Close Quarters')
  assert.equal(mist.tree, 'Warmonger')
  assert.equal(mist.rarity, 'Legendary')
  assert.match(mist.handText, /land a hit.*2%.*5 stacks.*4 seconds without a hit/)
  assert.match(close.handText, /within 4 studs.*6% less posture damage/)
  const plan = sanitize({ xpLevel: 15, cards: [mist.name, close.name] })
  assert.deepEqual(stats(plan), stats({ ...plan, cards: [] }))
  assert.deepEqual(deserialize(serialize(plan)), plan)
  const tanto = ['Close Shave', 'Pinning Strike', 'Close Quarters']
  for (const name of tanto) {
    assert.equal(card(name).tree, 'Armsman')
    assert.equal(card(name).category, 'Tanto')
  }
  const picks = sanitize({ xpLevel: 15, cards: tanto, points: { Sinew: 15 } })
  assert.equal(stats(picks).postureDamage, 4)
  assert.equal(stats(picks).posture, 6)
})

test('Tanto, Steadfast, Contrarian and Beastslayer offers preserve inspected inventory data', () => {
  assert.match(card('Close Shave').handText, /tanto hits from behind.*8% more damage/)
  assert.match(card('Pinning Strike').handText, /finish an M1 chain with a tanto.*dodging for 1.5 seconds/)
  assert.match(card('Pinning Strike').description, /10 second cooldown/)
  assert.match(card('Tempered Guard').handText, /block.*2 seconds.*15% less posture damage/)
  assert.match(card('Tempered Guard').description, /6 second cooldown/)
  assert.match(card('Stone Face').handText, /fear.*stop it/)
  assert.match(card('Hamstring').handText, /boss's guard.*staggered 2 seconds longer/)
  assert.equal(card('Hamstring').attribute, 'Vitality')
  assert.deepEqual(['Tempered Guard', 'Stone Face', 'Hamstring'].map(name => card(name).posture), [5, 5, 3])
})

test('Only inspected cards have quotes and footer bonuses', () => {
  const handOnly = cards.filter((item) => item.handOnly)
  assert.deepEqual(
    new Set(handOnly.map((item) => item.name)),
    new Set(['Gust Wall', 'Slipstream', "Forager's Luck", 'Shield Bearer', 'Swift Current',
      'Patient Guard', 'Eye of the Storm', 'Clotting', 'Bloodied Resolve', 'Hearthblood',
      'Green Rupee', 'Refusal', 'Hearthside', 'Haggler', 'Quick Recovery', 'First Blood', 'Desperation',
      ...tomoe, 'Broken Rhythm', ...ashina, 'Red Mist', 'Close Quarters', 'Infamy', 'Fairy in a Bottle', 'Borrowed Strength', 'Deep Rest', 'Boss Breaker', 'Long Lungs', ...lote013]),
  )
  for (const item of handOnly) {
    assert.equal(item.icon, 'wisp')
    assert.equal(item.quote, undefined)
    for (const key of Object.keys(statLabels)) assert.equal(item[key], undefined)
  }
  for (const item of cards.filter(c => c.handText && !c.handOnly)) assert.ok(item.quote)
  const plan = sanitize({ ...example, cards: handOnly.map((item) => item.name) })
  assert.deepEqual(stats(plan), {
    ...stats({ ...plan, cards: [] }),
    // Three cards of one tree complete its set. No single offer adds a stat.
    speed: 3, postureDamage: 4,
    bonuses: [
      'Wanderer (3) · Your health regenerates 30% faster out of combat.',
      'Survivor (3) · Your health regenerates 20% faster out of combat.',
      'Hero of Time (3) · You move 3% faster.',
      'Armsman (3) · You deal 4% more posture damage.',
    ],
  })
})

test('The new offers can complete Wanderer and Survivor without granting conditional stats', () => {
  const plan = sanitize({
    xpLevel: 20, points: { Breath: 15, Sinew: 15 },
    cards: ['Sure Hands', "Forager's Luck", 'Featherweight', 'Haggler', 'Hearthside',
      'Refusal', 'Scars', 'Bloodied Resolve', 'Clotting', 'Desperation', 'First Blood', 'Quick Recovery'],
  })
  assert.deepEqual(deserialize(serialize(plan)), plan)
  assert.ok(plan.cards.every(name => !requirement(plan, card(name))))
  const total = stats(plan)
  assert.equal(total.bonuses.length, 4)
  assert.equal(total.fallResistance, 35 + 20)
  assert.equal(total.injuryResistance, 20)
  assert.equal(total.pulse, 0)
  assert.equal(total.blood, 0)
  assert.equal(total.damage, 0)
  assert.equal(card('Quick Recovery').tree, 'Windstep')
  assert.equal(card('First Blood').tree, 'Wayfarer')
  assert.match(card('Quick Recovery').handText, /0\.05 seconds.*2 seconds/)
  assert.match(card('Hearthside').handText, /50% faster.*40% faster/)
  assert.match(card('Haggler').handText, /doctors.*15% less/)
  assert.match(card('Desperation').handText, /35% health.*4 blood and 10 Pulse/)
  assert.match(card('First Blood').handText, /unhurt enemy.*5 seconds.*8%/)
  assert.match(card('Relentless Pursuit').description, /5 second cooldown/)
  assert.match(card('Edge Discipline').description, /3 second cooldown/)
})

test('The four-wisp hands retain measured stats and distinguish offers from inventory', () => {
  assert.equal(card('Sunbaked').tree, 'Sunforged')
  assert.equal(card('Sunbaked').attribute, 'Resolve')
  assert.equal(card('Sunbaked').blood, 5)
  assert.equal(card('Sunbaked').heatResistance, 50)
  assert.equal(card('Hearthblood').tree, 'Wintersworn')
  assert.equal(card('Hearthblood').attribute, null)
  assert.match(card('Clotting').handText, /bleeding/)
  assert.match(card('Bloodied Resolve').handText, /below half health.*Pulse 15% faster for 4 seconds/)
  assert.equal(card('Thick Skin').posture, 6)
  assert.equal(card('Settled Stance').posture, 4)
  assert.equal(card('Settled Stance').postureRecovery, 20)
  assert.equal(card('Quarry').posture, 2)
  assert.match(card('Quarry').description, /6 second cooldown/)
  for (const name of ['Cold Hands', 'Counterweight']) {
    assert.equal(card(name).rarity, 'Vivid')
    assert.equal(card(name).handRarity, 'Rare')
  }
})

test('The four recorded Kazekiri picks work with Swordsman or either Kazekiri slot', () => {
  const plan = sanitize({ ...example, cards: ['Honest Footing', ...fivePicks] })
  assert.equal(requirement(plan, card('Honest Footing')), '')
  for (const name of kazekiri) {
    const item = card(name)
    assert.equal(item.rarity, 'Vivid')
    assert.equal(item.handRarity, 'Rare')
    assert.equal(item.icon, '流')
    assert.equal(requirement(plan, item), '')
    assert.equal(requirement(sanitize({ ...plan, className: 'Kazekiri' }), item), '')
    assert.equal(
      requirement(sanitize({ ...plan, className: 'Shinobi', secondClass: 'Kazekiri' }), item),
      '',
    )
    assert.match(requirement({ ...plan, className: 'Shinobi' }, item), /Kazekiri or Swordsman/)
  }
  const total = stats(plan)
  assert.equal(total.posture, 4 + 4 + 5)
  assert.equal(total.health, 80 + 4 + 4)
  assert.equal(total.speed, 0)
  assert.equal(total.damage, 0)
  assert.equal(total.postureDamage, 0)
})

test('Changing Codex keeps extra picks and their bonuses above the reference count', () => {
  assert.deepEqual(showcase.cards.slice(35), fivePicks)
  const earlier = sanitize({
    ...showcase,
    cards: showcase.cards.slice(0, 35),
    dormant: ['Tempered Guard'],
  })
  assert.equal(stats(showcase).health - stats(earlier).health, 8)
  assert.equal(stats(showcase).posture - stats(earlier).posture, 9)
  assert.deepEqual(deserialize(serialize(earlier)), earlier)
  const lower = sanitize({ ...showcase, points: { ...showcase.points, Vitality: 74 }, dormant: [] })
  assert.equal(lower.canto, 19)
  assert.deepEqual(lower.cards, showcase.cards)
  for (const name of lower.cards.slice(33))
    assert.equal(requirement(lower, card(name)), '')
  const restored = sanitize({ ...deserialize(serialize(lower)), points: showcase.points })
  assert.equal(restored.canto, 20)
  for (const name of restored.cards) assert.equal(requirement(restored, card(name)), '')
  const overflow = sanitize({ ...example, cards: cards.map((item) => item.name) })
  assert.deepEqual(overflow.cards, cards.map(item => item.name))
})

test('Wind Dancer uses the photographed footers and keeps triggered effects conditional', () => {
  const wind = cards.filter(c => c.tree === 'Wind Dancer')
  const plan = sanitize({ ...example, className: 'Wind Dancer',
    cards: [...wind.map(c => c.name), 'Pressing On', 'Patient Guard', 'Echoed Strike'] })
  assert.equal(wind.length, 14)
  assert.equal(wind.filter(c => c.description).length, 8)
  for (const item of wind) {
    assert.equal(requirement(plan, item), '')
    assert.match(requirement(example, item), /Wind Dancer/)
  }
  assert.equal(card('Steel Tempest').category, 'Ultra Path')
  assert.match(card('Steel Tempest').description, /Steel Severance.*0\.5.*blocked.*half.*3 second/)
  assert.match(card('Whirling Leaves').description, /12%.*2 seconds.*8 second/)
  assert.match(card('Divine Gale').description, /10%.*2 seconds.*10 second/)
  assert.match(card('Full Sail').description, /three gusts.*0\.06/)
  assert.match(card('Echoed Strike').description, /6%.*4 second/)
  assert.equal(card('Echoed Strike').rarity, 'Vivid')
  assert.equal(stats({ ...plan, points: { ...plan.points, Resolve: 14 } }).pulse, 0)
  assert.deepEqual(stats(plan), { ...stats({ ...plan, cards: [] }), health: 86, posture: 18, pulse: 5, blood: 8 })
})

test('The recorded Canto 20 Wind Dancer plan enables picks 41–46 and keeps them across changes', () => {
  const extra = ['Steel Tempest', 'Hisagi Draw', 'Full Sail', 'Whirling Leaves', 'Divine Gale', 'Echoed Strike']
  const plan = sanitize({ ...showcase, className: 'Wind Dancer', cards: [...showcase.cards, ...extra] })
  assert.equal(plan.cards.length, 46)
  assert.equal(deckLimit(19, plan.className), 33)
  assert.equal(deckLimit(20, plan.className), 40)
  assert.equal(deckLimit(20, 'Endless Coil'), 40)
  for (const name of extra) assert.equal(requirement(plan, card(name)), '')
  const low = sanitize({ ...plan, xpLevel: 19 })
  assert.equal(requirement(low, card('Echoed Strike')), '')
  const other = sanitize({ ...plan, className: 'Swordsman' })
  assert.equal(requirement(other, card('Echoed Strike')), '')
  assert.match(requirement(other, card('Steel Tempest')), /Wind Dancer/)
  for (const changed of [low, other]) {
    const restored = deserialize(serialize(changed))
    assert.deepEqual(restored.cards, plan.cards)
    assert.deepEqual(sanitize({ ...restored, xpLevel: plan.xpLevel, className: plan.className }), plan)
  }
})

test('The reference count never deactivates eligible cards or blocks the next pick', () => {
  const plan = sanitize({ ...showcase, className: 'Wind Dancer', cards: [], dormant: [] })
  const eligible = cards.filter(c => canPickCard(plan, c))
  assert.ok(eligible.length > 47)
  for (const item of eligible.slice(0, 48)) {
    assert.ok(canPickCard(plan, item), item.name)
    plan.cards.push(item.name)
    assert.equal(requirement(plan, item), '')
    assert.ok(!canPickCard(plan, item))
  }
  const reversed = { ...plan, cards: [...plan.cards].reverse() }
  assert.equal(stats(plan).health, stats(reversed).health)
  assert.equal(stats(plan).posture, stats(reversed).posture)
  plan.dormant = [plan.cards[46]]
  assert.match(requirement(plan, card(plan.cards[46])), /Marked dormant/)
  assert.deepEqual(deserialize(serialize(plan)), plan)
})

test('Wicked and Hero of Time offers keep their observed conditions', () => {
  assert.equal(card('Infamy').category, 'Wicked')
  assert.match(card('Infamy').handText, /knock down a player.*Fear.*positive karma.*15 studs.*2 seconds/)
  assert.equal(card('Fairy in a Bottle').tree, 'Hero of Time')
  assert.match(card('Fairy in a Bottle').handText, /below 15% health.*restore 3%/)
})
