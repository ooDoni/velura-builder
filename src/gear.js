import { accessories, gearAliases, outfits, wornItems } from './data/equipment.js'

// Rarity describes this copy. No stat ranges or multipliers are established.
export const gearRarities = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic', 'Unique']
export const gearSlots = [
  'Head',
  'Face',
  'Neck',
  'Outfit',
  'Arms',
  'Shoulders',
  'Pants',
  'Legs',
  'Torso',
  'Charm 1',
  'Charm 2',
  'Charm 3',
]
export const gearStats = {
  health: 'Health',
  posture: 'Posture',
  blood: 'Blood',
  pulse: 'Pulse',
  damage: 'Damage',
  postureDamage: 'Posture Damage',
  reduction: 'Damage Reduction',
  speed: 'Speed',
  fallResistance: 'Fall Resistance',
  heatResistance: 'Heat Resistance',
  coldResistance: 'Cold Resistance',
  stormResistance: 'Storm Resistance',
  bleedResistance: 'Bleed Resistance',
  toxinResistance: 'Toxin Resistance',
  injuryResistance: 'Injury Resistance',
  restHealing: 'Rest Healing',
  heatAffinity: 'Heat Affinity',
  stormAffinity: 'Storm Affinity',
  lifesteal: 'Lifesteal',
  postureRecovery: 'Posture Recovery',
  postureReduction: 'Posture Damage Reduction',
  pulseGain: 'Pulse Gain',
}
const keys = Object.keys(gearStats)
const flat = ['health', 'posture', 'blood', 'pulse', 'heatAffinity', 'stormAffinity']
export const gearUnits = Object.fromEntries(keys.map((k) => [k, flat.includes(k) ? '' : '%']))

export function gearItems(slot) {
  if (slot === 'Head') return accessories
  if (slot === 'Outfit') return outfits
  const type = slot.startsWith('Charm ') ? 'Charm' : slot
  return wornItems.filter((item) => item.slot === type)
}

// Older captures cut some names short. Load those saves under the full name.
export const gearName = name => Object.hasOwn(gearAliases, name) ? gearAliases[name] : name

export function knownGear(slot, name) {
  const key = name.trim().toLowerCase()
  return key && gearItems(slot).find(item => item.name.toLowerCase() === key)
}

// Some older builds copied the built-in effect into the notes field.
function gearNote(data, note) {
  return note === data?.binding?.text || note === data?.setBonus ? '' : note
}

function text(value, length) {
  return typeof value === 'string' ? value.trim().slice(0, length) : ''
}

function copyStats(values) {
  const result = {}
  for (const key of keys) {
    const raw = values?.[key]
    const number = typeof raw === 'string' && raw.trim() ? Number(raw.replace(',', '.')) : raw
    if (Number.isFinite(number)) result[key] = number
  }
  return result
}

function nameAt(build, slot) {
  if (slot === 'Head') return build.accessory
  if (slot === 'Outfit') return build.outfit
  return build.custom?.[slot]
}

export function sanitizeGear(source = {}) {
  const gear = {
    accessory: gearName(text(source?.accessory, 48)),
    outfit: outfits.find(item => item.name === text(source?.outfit, 48))?.name || '',
    custom: {},
    rolls: {},
  }
  const custom = source?.custom
  // The original sheet used Legs and Feet for the lower two worn slots.
  const legacy = custom?.Feet != null && custom?.Pants == null
  for (const slot of gearSlots) {
    if (slot !== 'Head' && slot !== 'Outfit') {
      let oldSlot = slot
      if (legacy && slot === 'Pants') oldSlot = 'Legs'
      if (legacy && slot === 'Legs') oldSlot = 'Feet'
      const name = gearName(text(custom?.[oldSlot], 48))
      if (name) gear.custom[slot] = name
    }
    if (slot === 'Outfit') continue
    const item = nameAt(gear, slot)
    const roll = source?.rolls?.[slot]
    // Older saves can have stale rolls for a different piece in this slot.
    if (!item || !roll || typeof roll !== 'object' || (roll.item != null && gearName(roll.item) !== item)) continue
    const entry = { item }
    if (roll.stats && typeof roll.stats === 'object' && !Array.isArray(roll.stats))
      entry.stats = copyStats(roll.stats)
    if (typeof roll.passive === 'string') entry.passive = text(roll.passive, 300)
    if (typeof roll.weight === 'string') entry.weight = text(roll.weight, 24)
    if (roll.rarity === '' || gearRarities.includes(roll.rarity)) entry.rarity = roll.rarity
    if (entry.stats || entry.passive != null || entry.rarity != null || entry.weight != null) gear.rolls[slot] = entry
  }
  return gear
}

// An empty rarity explicitly clears the catalog suggestion. Older builds
// without a per-slot record used the inspected copy's stats.
export function wornChange(build, slot, item, rarity = '', stats = {}, passive = '', weight = '') {
  const rolls = { ...build.rolls }
  if (item) {
    const entry = { item, rarity }
    if (Object.keys(stats).length) entry.stats = stats
    const note = gearNote(knownGear(slot, item), passive)
    if (note) entry.passive = note
    if (weight) entry.weight = weight
    rolls[slot] = entry
  } else delete rolls[slot]
  if (slot === 'Head') return { accessory: item, rolls }
  return { custom: { ...build.custom, [slot]: item }, rolls }
}

export function gearItem(build, slot) {
  const name = nameAt(build, slot) || ''
  const data = knownGear(slot, name)
  const saved = slot === 'Outfit' ? null : build.rolls?.[slot]
  const roll = name && saved && (saved.item == null || saved.item === name) ? saved : null
  return {
    ...(!roll ? data : {}),
    slot,
    name,
    rarity: roll?.rarity ?? data?.rarity ?? '',
    stats: copyStats(roll ? roll.stats : data),
    weight: roll ? roll.weight : data?.weight,
    binding: data?.binding,
    setName: data?.setName,
    setBonus: data?.setBonus,
    requirements: data?.requirements,
    passive: gearNote(data, roll?.passive ?? data?.passive ?? ''),
  }
}

export function equipmentStats(build, onItem) {
  const result = Object.fromEntries(keys.map((key) => [key, 0]))
  for (const slot of gearSlots) {
    const item = gearItem(build, slot)
    if (item.name) onItem?.(item)
    for (const [key, value] of Object.entries(item.stats)) result[key] += value
  }
  // Round decimal addition noise only. Conditional passives remain separate.
  for (const key of keys) result[key] = Number(result[key].toPrecision(14))
  return result
}
