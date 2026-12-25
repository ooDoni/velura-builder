import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cards,
  breakdown,
  showcase,
  statLabels,
  trees,
  races,
  classes,
  weapons,
  racial,
  attributes,
  example,
  empty,
  deckLimit,
  canPickCard,
  progression,
  usedPoints,
  requirement,
  stats,
  serialize,
  deserialize,
  sanitize,
} from '../src/model.js'

const card = (name) => cards.find((item) => item.name === name)

test('Available cards follow attributes and class unlocks even at the reference count', () => {
  const available = build => cards.filter(c => canPickCard(build, c)).map(c => c.name)
  assert.deepEqual(available(sanitize(empty)), [])
  const start = sanitize({ points: { Sinew: 14 } })
  assert.ok(available(start).includes('Featherweight'))
  assert.ok(!available(start).includes('Mire'))
  assert.ok(!available(start).includes('Honest Footing'))
  const ready = sanitize({ points: { Sinew: 15 }, className: 'Swordsman' })
  assert.ok(available(ready).includes('Mire'))
  assert.ok(available(ready).includes('Honest Footing'))
  assert.ok(available(ready).includes('Tailwind'))
  const full = sanitize({ ...ready, cards: ['Mire'] })
  assert.ok(available(full).includes('Honest Footing'))
  assert.ok(!available(full).includes('Mire'))
  const next = sanitize({ ...full, xpLevel: 2 })
  assert.ok(!available(next).includes('Mire'))
  assert.ok(available(next).includes('Honest Footing'))
  assert.deepEqual(next.cards, ['Mire'])
  const planned = sanitize({ className: 'Wind Dancer', xpLevel: 14 })
  assert.ok(!available(planned).includes('Steel Tempest'))
  assert.ok(available(sanitize({ ...planned, xpLevel: 15 })).includes('Steel Tempest'))
})

test('Catalogues have unique names, known trees and known race links', () => {
  for (const catalogue of [classes, races, weapons, cards]) {
    assert.equal(new Set(catalogue.map((x) => x.name)).size, catalogue.length)
  }
  for (const c of cards) {
    assert.ok(trees[c.tree])
    assert.equal(c.attribute, trees[c.tree].attribute)
    if (c.attribute) assert.ok(attributes.includes(c.attribute))
  }
  for (const talent of racial) assert.ok(races.some((x) => x.name === talent.tree))
})

test('Canto progression provides reference counts through Canto 20', () => {
  assert.deepEqual([-1, 0, 1, 5, 6, 10, 19, 20, 21].map(deckLimit), [0, 0, 1, 5, 7, 15, 33, 40, 40])
  assert.equal(empty.name, '')
  assert.equal(empty.canto, 0)
  assert.equal(empty.xpLevel, null)
  assert.equal(empty.lessonCount, null)
  assert.deepEqual(empty.tags, [])
  assert.deepEqual(
    attributes.map((name) => example.points[name]),
    [75, 30, 20, 75, 0],
  )
  assert.equal(usedPoints(example), 200)
  assert.equal(usedPoints(empty), 0)
})

test('Untrusted input cannot exceed Codex caps or add unknown fields', () => {
  const value = sanitize({
    name: 'a'.repeat(200),
    notes: 'b'.repeat(3000),
    race: 'Unknown',
    className: 'Unknown',
    weapon: {},
    extra: true,
    points: { Sinew: -1, Breath: '76', Resolve: 75.5, Vitality: 60, Mushin: 5, Other: 13 },
  })
  assert.deepEqual(value.points, { Sinew: 0, Breath: 75, Resolve: 75, Vitality: 50, Mushin: 0 })
  assert.equal(usedPoints(value), 200)
  assert.equal(value.name.length, 60)
  assert.equal(value.notes.length, 2000)
  assert.equal(value.race, '')
  assert.equal(value.className, '')
  assert.equal(value.weapon, '')
  assert.ok(!('extra' in value))
  assert.deepEqual(sanitize(null), empty)
})

test('Only unique known cards are imported and extra picks stay active', () => {
  const value = sanitize({
    ...example,
    xpLevel: 2,
    cards: ['Unknown', 'Mire', 'Mire', 'Anger', 'Warlord'],
  })
  assert.deepEqual(value.cards, ['Mire', 'Anger', 'Warlord'])
  assert.equal(value.canto, 2)
  assert.equal(requirement(value, card('Warlord')), '')
  assert.equal(requirement(sanitize({ ...value, xpLevel: 3 }), card('Warlord')), '')
  const reset = sanitize({ ...example, points: empty.points })
  assert.deepEqual(reset.cards, example.cards)
  assert.equal(stats(reset).posture, 0)
  assert.equal(stats(sanitize({ ...reset, points: example.points })).posture, 15)
})

test('Only two distinct Super classes can be combined, and Hairui has no enchantment', () => {
  const dual = { ...example, className: 'Shinobi', secondClass: 'Camellia' }
  assert.deepEqual(sanitize(dual), dual)
  for (const className of ['Camellia', 'Shura', 'Swordsman', '']) {
    assert.equal(sanitize({ ...dual, className }).secondClass, '')
  }
  assert.equal(sanitize({ ...example, weapon: 'Hairui' }).enchantment, '')
})

test('Class and attribute requirements affect bonuses without removing planned cards', () => {
  const plan = sanitize({
    ...empty,
    points: { Breath: 36 },
    cards: ['Mire', 'Honest Footing', 'Thick Skin'],
  })
  assert.equal(requirement(plan, card('Mire')), 'Requires 15 Sinew.')
  assert.equal(requirement(plan, card('Honest Footing')), 'Requires Swordsman or Wind Dancer.')
  assert.equal(stats(plan).posture, 6)
  plan.className = 'Swordsman'
  plan.points.Sinew = 15
  assert.equal(requirement(plan, card('Mire')), '')
  assert.equal(requirement(plan, card('Honest Footing')), '')
  assert.equal(stats(plan).posture, 14)
  assert.equal(plan.cards.length, 3)
})

test('Trees award each threshold once and ignore inactive cards', () => {
  const plan = { ...example, cards: ['Anger', 'Measured Strikes', 'Dread', 'Relentless', 'Warlord', 'Concussion'] }
  const result = stats(plan)
  assert.equal(result.bonuses.length, 2)
  assert.equal(result.damage, 3)
  assert.equal(result.postureDamage, 5)
  const below = stats({ ...plan, points: { ...plan.points, Sinew: 39 } })
  assert.equal(below.damage, 3)
  assert.equal(below.postureDamage, 5)
  const four = stats({ ...plan, points: { ...plan.points, Sinew: 39 }, dormant: ['Concussion'] })
  assert.equal(four.postureDamage, 0)
  assert.equal(four.damage, 3)
  assert.equal(stats({ ...plan, points: empty.points }).bonuses.length, 0)
})

test('Only documented unconditional deltas contribute to the summary', () => {
  assert.deepEqual(stats(example), {
    ...Object.fromEntries(Object.keys(statLabels).map((k) => [k, 0])),
    health: 80,
    posture: 15,
    blood: 0,
    damage: 3,
    postureDamage: 0,
    reduction: 0,
    bonuses: [`Warmonger (3) · ${trees.Warmonger.bonuses[3]}`],
  })
  const equipped = stats({
    ...example,
    race: 'Auren',
    outfit: 'Court General',
    accessory: 'Stormwake Crown',
  })
  assert.equal(equipped.health, 130)
  assert.equal(equipped.posture, 43)
  assert.equal(equipped.reduction, 5)
  assert.equal(stats(sanitize({ ...empty, race: 'Iwaru', points: { Vitality: 48 } })).health, 31)
})

test('Versioned share codes round-trip accents, punctuation and Unicode', () => {
  const build = { ...example, name: 'Velura · Luís', notes: '🗡️ \nMoonlit blade / & ? # + % 🌙' }
  for (const plan of [empty, build, example]) {
    const code = serialize(plan)
    assert.equal(code, encodeURIComponent(code))
    assert.deepEqual(deserialize(code), plan)
  }
  for (const code of [null, 42, {}, '', '1.', '2.invalid', '1.abC', '1.' + 's'.repeat(16000)]) {
    assert.equal(deserialize(code), null)
  }
})

test('Only known numeric bonuses are added, with a corresponding visible description', () => {
  const keys = Object.keys(statLabels)
  for (const tree of Object.values(trees)) {
    if (tree.className) assert.ok(classes.some((c) => c.name === tree.className))
    for (const name of tree.alsoAvailableTo ?? []) assert.ok(classes.some((c) => c.name === name))
    for (const [threshold, effects] of Object.entries(tree.effects ?? {})) {
      assert.ok(tree.bonuses[threshold])
      for (const [key, value] of Object.entries(effects)) {
        assert.ok(keys.includes(key))
        assert.ok(Number.isFinite(value))
      }
    }
  }
  for (const item of cards) {
    for (const key of keys) {
      if (item[key] == null) continue
      assert.ok(item.description)
      assert.ok(Number.isFinite(item[key]))
    }
  }
})

test('Older builds receive defaults for new character fields without losing their choices', () => {
  const legacy = {
    name: 'Original',
    race: 'Noctari',
    points: example.points,
    cards: ['Mire'],
    weapon: 'Jian',
  }
  const restored = sanitize(legacy)
  assert.deepEqual(restored, { ...empty, ...legacy, canto: 20 })
  assert.deepEqual(deserialize(serialize(legacy)), restored)
})

test('Custom equipment and character details survive sharing and are bounded on import', () => {
  const imported = sanitize({
    ...example,
    day: 0,
    grace: 117,
    malice: -2,
    lives: 0,
    verse: 12,
    custom: {
      Face: '   ',
      Feet: 'Leather Boots',
      'Charm 2': ' Jade Bead ',
      Unknown: 'Extra',
      Arms: 'A'.repeat(80),
    },
  })
  assert.deepEqual(imported.custom, {
    Legs: 'Leather Boots',
    'Charm 2': 'Jade Bead',
    Arms: 'A'.repeat(48),
  })
  assert.deepEqual([imported.grace, imported.malice], [117, 0])
  for (const field of ['day', 'verse', 'lives']) assert.ok(!(field in imported))
  assert.deepEqual(deserialize(serialize(imported)), imported)
  assert.deepEqual(stats(imported), stats(example))
})

test('Automatic Canto projects one level per ten allocated points, updates HP and ignores stale saved Canto', () => {
  for (const [points, canto] of [
    [0, 0],
    [1, 0],
    [9, 0],
    [10, 1],
    [11, 1],
    [19, 1],
    [20, 2],
    [59, 5],
    [60, 6],
    [69, 6],
    [70, 7],
    [75, 7],
  ]) {
    const plan = sanitize({ ...empty, canto: 20, points: { Breath: points } })
    assert.equal(plan.canto, canto)
    assert.equal(stats(plan).health, 4 * canto)
    assert.equal(progression(plan).next, (canto + 1) * 10)
  }
  assert.equal(example.canto, 20)
  assert.equal(deckLimit(example.canto), 40)
})

test('XP limits Canto while measured lessons support fractional tomes, Canto 20 and reset', () => {
  const plan = sanitize({ ...example, xpLevel: 7, lessonCount: 240 })
  assert.equal(plan.canto, 7)
  assert.equal(progression(plan).studyLimit, 96)
  assert.equal(progression(plan).xpLimited, true)
  assert.equal(sanitize({ ...plan, xpLevel: 0 }).canto, 0)
  const max = sanitize({ ...plan, xpLevel: 20 })
  assert.equal(max.canto, 20)
  assert.equal(progression(max).next, null)
  assert.equal(deckLimit(max.canto), 40)
  assert.equal(stats(max).health, 80)
  assert.equal(sanitize({ ...max, lessonCount: 239.9 }).canto, 19)
  assert.equal(sanitize({ ...max, lessonCount: 0 }).canto, 0)
  assert.equal(sanitize({ ...max, lessonCount: 1000 }).canto, 20)
  assert.equal(sanitize({ ...max, lessonCount: '', xpLevel: '' }).canto, 20)
  assert.deepEqual(deserialize(serialize(plan)), plan)
})

test('Build tags are valid, trimmed, case-insensitive, unique and preserved in links', () => {
  const plan = sanitize({
    ...empty,
    tags: [42, '  ', ' PvP ', 'pvp', 'DPS', 'Solo', null, ' End   Game ', 'x'.repeat(100), 'Extra'],
  })
  assert.deepEqual(plan.tags, ['PvP', 'DPS', 'Solo', 'End Game'])
  assert.deepEqual(deserialize(serialize(plan)), plan)
  assert.deepEqual(sanitize({ ...plan, tags: {} }).tags, [])
})

import { gearItem, gearSlots, equipmentStats } from '../src/gear.js'
import { weaponDamage, sanitizeScaling } from '../src/weapons.js'

test('A full Codex shows a reference of 40 cards and an explicit XP level overrides the projection', () => {
  const full = sanitize({ points: { Sinew: 75, Breath: 75, Resolve: 50 } })
  assert.equal(full.canto, 20)
  assert.equal(deckLimit(full.canto), 40)
  assert.equal(sanitize({ ...full, xpLevel: 12 }).canto, 12)
  assert.equal(sanitize({ ...empty, xpLevel: 18 }).canto, 18)
  assert.equal(sanitize({ ...full, points: { ...full.points, Resolve: 49 } }).canto, 19)
})

test('All documented names appear, uninspected cards stay unknown, and dormant picks survive export', () => {
  assert.equal(cards.length, 209)
  assert.equal(Object.keys(trees).length, 43)
  assert.deepEqual(
    cards.filter((c) => !c.description).map((c) => c.name),
    ['Bob and Weave', 'Loose Shoulders', 'Slip', 'Desperate Feet', 'Itchy Trigger', 'Second Barrel', 'Hang Them High',
      'Cutting Intent', 'Borrowed Light', 'Light Made Glass', 'Keep It Burning', 'Between Gusts', 'Gathered Wind', 'Held Aloft',
      'Rend Guard', 'Honed Edge', 'Biting Steel', 'Slip the Bolt', 'Third Spark', 'Thunder Returns', "Forager's Tongue", 'Iron Will', 'Follow Through'],
  )
  assert.equal(showcase.cards.length, 40)
  assert.deepEqual(showcase.dormant, ['Tempered Guard', 'Tidewalker'])
  assert.deepEqual(
    showcase.cards.filter((name) => requirement(showcase, card(name))),
    showcase.dormant,
  )
  assert.deepEqual(deserialize(serialize(showcase)), showcase)
  const awake = sanitize({ ...showcase, dormant: [] })
  assert.equal(stats(awake).posture - stats(showcase).posture, 5)
  assert.equal(stats(awake).bonuses.length, 7)
  assert.equal(stats(awake).speed, 10)
  assert.equal(stats(awake).blood, 26)
  assert.equal(stats(awake).pulse, 15)
  assert.equal(stats(awake).postureDamage, 6.5)
  assert.equal(stats(awake).health, 115)
  assert.deepEqual(sanitize({ ...showcase, cards: ['Mire'] }).dormant, [])
})

test('Add only permanent bonuses, including multi-stat cards and the updated Unbroken threshold', () => {
  const plan = sanitize({
    ...example,
    cards: [
      'Pain Endures',
      'Settled Stance',
      'Thick Skin',
      'Ready Spirit',
      'Guardian',
      'Featherweight',
      'Trophy Taker',
      'Light Step',
    ],
  })
  const { remnants: r, bonuses } = breakdown(plan)
  assert.equal(r.health, 10)
  assert.equal(r.posture, 4 + 6 + 12 + 4)
  assert.equal(r.blood, 5)
  assert.equal(r.pulse, 10)
  assert.equal(r.postureRecovery, 20)
  assert.equal(r.speed, 4)
  assert.equal(r.fallResistance, 35)
  assert.equal(r.reduction, 0)
  assert.deepEqual(bonuses, ['Unbroken (3) · +12 max posture.'])
})

test('Gear rolls replace defaults, stay isolated from other sources and migrate legacy feet', () => {
  const p = sanitize({
    ...example,
    accessory: 'Stormwake Crown',
    outfit: 'Court General',
    custom: { Legs: 'Wrap', Feet: 'Boots', 'Charm 2': 'Omamori of Safe Roads', Face: 'Visor' },
    rolls: {
      Head: {
        item: 'Stormwake Crown',
        stats: { posture: 7, stormAffinity: 0.13, unexpected: 1 },
        passive: 'Test',
      },
      Face: { item: 'Visor', stats: { damage: '2.2', restHealing: 0.1 } },
    },
  })
  assert.equal(p.custom.Pants, 'Wrap')
  assert.equal(p.custom.Legs, 'Boots')
  assert.deepEqual(gearItem(p, 'Head').stats, { posture: 7, stormAffinity: 0.13 })
  const gear = equipmentStats(p)
  assert.equal(gear.posture, 21)
  assert.equal(gear.health, 50)
  assert.equal(gear.fallResistance, 11.1)
  assert.equal(gear.restHealing, 9)
  assert.equal(gear.damage, 2.2)
  assert.equal(stats(p).damage, 5.2)
  assert.equal(stats(p).posture, 36)
  assert.equal(stats(p).health, 130)
  assert.deepEqual(deserialize(serialize(p)), p)
  assert.equal(sanitize({ ...p, accessory: 'Other' }).rolls.Head, undefined)
  assert.equal(gearSlots.length, 12)
})

test('Legacy rates round-trip without changing recorded weapon stats', () => {
  const jian = weapons.find((w) => w.name === 'Jian')
  const katana = weapons.find((w) => w.name === 'Hairui')
  const grimoire = weapons.find((w) => w.name === 'Apprentice Grimoire')
  assert.equal(weaponDamage(grimoire, example), null)
  assert.equal(weaponDamage(jian, empty), 10.2)
  assert.equal(weaponDamage(jian, example), 10.2)
  const p = sanitize({
    ...example,
    scaling: { Jian: 2, Hairui: 0, unknown: 12, 'Apprentice Grimoire': 1 },
  })
  assert.equal(weaponDamage(jian, p), 10.2)
  assert.equal(weaponDamage(katana, p), null)
  for (const weapon of weapons) {
    assert.equal(weaponDamage(weapon, p), weaponDamage(weapon, empty), weapon.name)
  }
  assert.deepEqual(sanitizeScaling({ Jian: '', Hairui: -10 }), {})
  assert.deepEqual(p.scaling, { Jian: 2, Hairui: 0 })
  assert.deepEqual(deserialize(serialize(p)), p)
})
