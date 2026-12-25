import { sanitizeBases } from './vitals.js'
import { normalizeClasses, classKeys } from './classPlan.js'
import { classLevel } from './choices.js'
import { sanitizeBindings } from './data/enchantments.js'
import { sanitizeTags } from './data/tags.js'
import { equipmentStats, gearSlots, gearStats, sanitizeGear } from './gear.js'
import { sanitizeScaling } from './weapons.js'
import LZString from 'lz-string'
import cards from './data/cards.json' with { type: 'json' }
import trees from './data/trees.json' with { type: 'json' }
import racial from './data/racial.json' with { type: 'json' }
import { races, classes, weapons } from './data/world.js'
import { outfits, enchantments, accessories } from './data/equipment.js'

export { cards, trees, racial, races, classes, weapons, outfits, enchantments, accessories }
export const attributes = ['Sinew', 'Breath', 'Resolve', 'Vitality', 'Mushin']

export const slots = gearSlots.filter((slot) => slot !== 'Head' && slot !== 'Outfit')
export const empty = {
  grace: 0,
  malice: 0,
  xpLevel: null,
  lessonCount: null,
  tags: [],
  custom: {},
  rolls: {},
  scaling: {},
  baseStats: {},
  dormant: [],
  name: '',
  firstName: '',
  surname: '',
  canto: 0,
  race: '',
  className: '',
  secondClass: '',
  extraClass: '',
  weapon: '',
  secondWeapon: '',
  secondEnchantment: '',
  outfit: '',
  accessory: '',
  enchantment: '',
  bindings: {},
  points: Object.fromEntries(attributes.map((name) => [name, 0])),
  cards: [],
  notes: '',
}

const byName = (data) => new Map(data.map((item) => [item.name, item]))
const cardIndex = byName(cards)
function clampedInteger(value, max) {
  const number = typeof value === 'string' ? Number(value) : value
  return Number.isFinite(number) ? Math.max(0, Math.min(max, Math.trunc(number))) : 0
}

// An inventory is evidence of a build, not a class-specific cap.
// The counter is a planning reference only. Storage allows every known card.
export const maxRemnants = cardIndex.size
export function deckLimit(canto) {
  const level = clampedInteger(canto, 20)
  if (level === 20) return 40
  return level + Math.max(0, level - 5)
}

export function usedPoints(build) {
  return attributes.reduce((total, key) => total + build.points[key], 0)
}

// https://trello.com/c/c4J2LqTK and https://trello.com/c/qHwgxQ8C
// Codex points have no confirmed conversion to lessons. The auto mode
// interpolates the planning budget from 0/200 to Canto 20. A measured XP
// level overrides the projection. Only apply the lesson rule to real counts.
export const lessonsPerCanto = 12
export const pointsPerCanto = 200 / 20
export function progression({ points, xpLevel, lessonCount }) {
  const assigned = usedPoints({ points })
  const xp = xpLevel == null || xpLevel === '' ? null : clampedInteger(xpLevel, 20)
  const studyLimit = lessonsPerCanto * ((xp ?? 20) + 1)
  const actual = typeof lessonCount === 'string' ? Number(lessonCount) : lessonCount
  const measured =
    lessonCount === '' || !Number.isFinite(actual)
      ? null
      : clampedInteger(Math.round(actual * 10), lessonsPerCanto * 21 * 10) / 10
  const auto = measured === null && xp === null
  const estimate = Math.floor(assigned / pointsPerCanto)
  const fromLessons = measured === null ? 20 : Math.floor(measured / lessonsPerCanto)
  const canto = Math.min(20, auto ? estimate : (xp ?? 20), fromLessons)
  return {
    canto,
    auto,
    assigned,
    studyLimit,
    xpLevel: xp,
    lessonCount: measured,
    next: canto < 20 ? (canto + 1) * (auto ? pointsPerCanto : lessonsPerCanto) : null,
    xpLimited: xp !== null && xp < 20 && xp < fromLessons,
  }
}

// A Stonecleaver pick stayed awake alongside three Super classes. The
// inventory doesn't establish which of the three would keep it on its own.
function hasObservedClasses(build, tree) {
  return tree?.observedTogether?.every(name => classKeys.some(key => build[key] === name))
}

export function requirement(build, card) {
  if (build.dormant?.includes(card.name)) return 'Marked dormant.'
  const tree = trees[card.tree]
  if (tree?.className && !hasObservedClasses(build, tree)) {
    const accepted = [tree.className, ...(tree.alsoAvailableTo ?? [])]
    if (!classKeys.some(key => accepted.includes(build[key]))) {
      return accepted.length === 1
        ? `Requires the ${tree.className} class.`
        : `Requires ${accepted.join(' or ')}.`
    }
  }
  if (card.required && build.points[card.attribute] < card.required) {
    return `Requires ${card.required} ${card.attribute}.`
  }
  if (build.canto < 1) return 'Requires Canto 1.'
  return ''
}

// A class may be planned before it unlocks. Only offer new picks from
// classes the character can use at the current Canto.
export function canPickCard(build, card) {
  if (build.cards.includes(card.name) || requirement(build, card)) return false
  const tree = trees[card.tree]
  if (!tree?.className) return true
  if (hasObservedClasses(build, tree)) return build.canto >= 10
  const accepted = [tree.className, ...(tree.alsoAvailableTo || [])]
  return classKeys.some(key => accepted.includes(build[key]) &&
    build.canto >= classLevel(classes.find(c => c.name === build[key])))
}

export const statLabels = gearStats
const statKeys = Object.keys(statLabels)
const blankStats = () => Object.fromEntries(statKeys.map((k) => [k, 0]))
function accumulate(target, source) {
  for (const key of statKeys) {
    if (Number.isFinite(source?.[key]))
      target[key] = Number((target[key] + source[key]).toPrecision(14))
  }
}

export function breakdown(build) {
  const base = blankStats()
  const remnants = blankStats()
  const sources = Object.fromEntries(statKeys.map(key => [key, []]))
  const bonuses = []
  function record(stats, kind, name) {
    for (const [key, value] of Object.entries(stats ?? {})) {
      if (Object.hasOwn(sources, key) && Number.isFinite(value) && value !== 0)
        sources[key].push({ kind, name, value })
    }
  }
  function add(target, stats, kind, name) {
    accumulate(target, stats)
    record(stats, kind, name)
  }

  add(base, { health: 4 * build.canto }, 'Canto', build.canto + ' × 4')
  if (build.race === 'Onari') add(base, { health: 10 }, 'Race', build.race)
  if (build.race === 'Iwaru') add(base, { health: 15 }, 'Race', build.race)
  if (build.race === 'Auren') add(base, { posture: 10 }, 'Race', build.race)
  if (build.race === 'Mazari') add(base, { heatResistance: 25 }, 'Race', build.race)
  if (build.race === 'Scalen') add(base, { pulseGain: 10 }, 'Race', build.race)

  const counts = new Map()
  for (const name of new Set(build.cards)) {
    const card = cardIndex.get(name)
    if (!card || requirement(build, card)) continue
    add(remnants, card, 'Remnant', name)
    counts.set(card.tree, (counts.get(card.tree) ?? 0) + 1)
  }

  for (const [tree, count] of counts) {
    for (const [threshold, text] of Object.entries(trees[tree]?.bonuses ?? {})) {
      if (count < Number(threshold)) continue
      bonuses.push(`${tree} (${threshold}) · ${text}`)
      add(remnants, trees[tree]?.effects?.[threshold], tree, threshold + ' cards')
    }
  }
  const equipment = equipmentStats(build, item => record(item.stats, item.slot, item.name))
  const total = blankStats()
  for (const group of [base, remnants, equipment]) accumulate(total, group)
  return { base, remnants, equipment, total, bonuses, sources }
}

export function stats(build) {
  const { total, bonuses } = breakdown(build)
  return { ...total, bonuses }
}

const knownName = (catalogue, name) => (catalogue.some((item) => item.name === name) ? name : '')

export const characterName = ({ firstName, surname }) => [firstName, surname].filter(Boolean).join(' ')
export const buildTitle = (build) => build.name || characterName(build) || 'Untitled build'
const namePart = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, 40).trimEnd() : ''

// Saved builds and links use stable in-game names, independent of list ordering.
export function sanitize(value) {
  const source = value && typeof value === 'object' ? value : {}
  const points = {}
  let remaining = 200
  for (const attribute of attributes) {
    points[attribute] = clampedInteger(source.points?.[attribute], Math.min(75, remaining))
    remaining -= points[attribute]
  }

  const { canto, xpLevel, lessonCount } = progression({
    points,
    xpLevel: source.xpLevel,
    lessonCount: source.lessonCount,
  })
  // Keep each known card once, in selection order.
  const selected = new Set()
  if (Array.isArray(source.cards)) {
    for (const name of source.cards) {
      if (cardIndex.has(name)) selected.add(name)
    }
  }

  const weapon = knownName(weapons, source.weapon)
  const secondWeapon = knownName(weapons, source.secondWeapon)

  return {
    xpLevel,
    lessonCount,
    tags: sanitizeTags(source.tags),
    grace: clampedInteger(source.grace, 9999),
    malice: clampedInteger(source.malice, 9999),
    ...sanitizeGear(source),
    scaling: sanitizeScaling(source.scaling),
    baseStats: sanitizeBases(source.baseStats),
    dormant: [...selected].filter(
      (name) => Array.isArray(source.dormant) && source.dormant.includes(name),
    ),
    name: (typeof source.name === 'string' && source.name.trim().slice(0, 60)) || empty.name,
    firstName: namePart(source.firstName),
    surname: namePart(source.surname),
    canto,
    race: knownName(races, source.race),
    ...normalizeClasses(source),
    weapon,
    secondWeapon,
    secondEnchantment: secondWeapon === 'Hairui' ? '' : knownName(enchantments, source.secondEnchantment),
    enchantment: weapon === 'Hairui' ? '' : knownName(enchantments, source.enchantment),
    bindings: sanitizeBindings(source.bindings),
    points,
    cards: [...selected],
    notes: typeof source.notes === 'string' ? source.notes.slice(0, 2000) : '',
  }
}

export function serialize(build) {
  const encoded = LZString.compressToEncodedURIComponent(JSON.stringify(sanitize(build)))
  return '1.' + encoded.replaceAll('+', '_')
}

export function deserialize(code) {
  if (typeof code !== 'string' || code.length > 48000 || !/^1\.[\w-]+$/.test(code)) return null
  try {
    const raw = LZString.decompressFromEncodedURIComponent(code.slice(2).replaceAll('_', '+'))
    if (!raw || raw.length > 42000) return null
    const value = JSON.parse(raw)
    if (typeof value?.name !== 'string' || !value.points || !Array.isArray(value.cards)) return null
    return sanitize(value)
  } catch {
    return null
  }
}

export const example = sanitize({
  ...empty,
  name: 'Vesper Candlebane',
  grace: 84,
  race: 'Noctari',
  className: 'Swordsman',
  weapon: 'Jian',
  enchantment: 'Moonstone',
  points: { Sinew: 75, Breath: 30, Resolve: 20, Vitality: 75, Mushin: 0 },
  cards: ['Thick Skin', 'Mire', 'Anger', 'Relentless', 'Warlord'],
})

// Example from the in-game Remnants list. Uninspected gear rolls remain blank.
export const showcase = sanitize({
  ...example,
  cards: [
    'Honest Footing',
    'Beastbane',
    'Old Foes',
    'Trophy Taker',
    'Giant Slayer',
    'Lionheart',
    'Anger',
    'Measured Strikes',
    'Dread',
    'Relentless',
    'Warlord',
    'Reversal',
    'Steeled',
    'Shatterpoint',
    'Tempered Guard',
    'Stone Face',
    'Measured Guard',
    'Mire',
    'Pain Endures',
    'Settled Stance',
    'Thick Skin',
    'Butcher',
    'Cull the Weak',
    'Light Step',
    'Slip the Noose',
    'Attunement',
    'Ready Spirit',
    'Featherweight',
    'Spoils Sense',
    'Sheathed Edge',
    'Sanguine',
    'Relentless Pursuit',
    'Momentum Edge',
    'Guardian',
    'Steadfast',
    'Edge of the Gale',
    'Gale Step',
    'Tailwind',
    'Wind Cutter',
    'Tidewalker',
  ],
  dormant: ['Tempered Guard', 'Tidewalker'],
  accessory: 'Stormwake Crown',
  custom: {
    Face: 'Blackglass Visor',
    Arms: 'Stormwake Gauntlets',
    Pants: 'Pelt Waistwrap',
    Legs: 'Suneate of Still Water',
    'Charm 1': "Shinobi's Kunai Ring",
    'Charm 2': 'Omamori of Safe Roads',
  },
  tags: ['PvE', 'Solo'],
})
