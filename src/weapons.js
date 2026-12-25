import { evidenceSearchTerms } from './researchNotes.js'
import { weapons } from './data/world.js'

export const hands = [
  { label: 'Main hand', weapon: 'weapon', gem: 'enchantment' },
  { label: 'Off hand', weapon: 'secondWeapon', gem: 'secondEnchantment' },
]

export function swapWeapons(build) {
  return {
    weapon: build.secondWeapon || '',
    enchantment: build.secondEnchantment || '',
    secondWeapon: build.weapon || '',
    secondEnchantment: build.enchantment || '',
  }
}

// Older builds stored per-weapon rates. Preserve them for round trips only.
const damageWeapons = weapons.filter((item) => Number.isFinite(item.damage))

export function sanitizeScaling(source) {
  const result = {}
  if (!source || typeof source !== 'object' || Array.isArray(source)) return result
  for (const { name } of damageWeapons) {
    if (!Object.hasOwn(source, name)) continue
    const value = source[name]
    const rate = typeof value === 'string' && value.trim() ? Number(value) : value
    if (Number.isFinite(rate) && rate >= 0 && rate <= 100) {
      result[name] = Number(rate.toFixed(3))
    }
  }
  return result
}

// Show recorded in-game readings without applying an unconfirmed scaling formula.
export function weaponReading(item) {
  if (item?.craftDamage != null) return { damage: item.craftDamage, source: item.craftSmith }
  if (item?.inventorySample?.damage != null) return { damage: item.inventorySample.damage, source: 'Inventory' }
  return { damage: null, source: null }
}

export function weaponDamage(item) {
  return weaponReading(item).damage
}

export function weaponSearchTerms(item) {
  const sample = item.inventorySample
  return [
    ...evidenceSearchTerms('weapon', item.name),
    item.name, item.passive, item.lootSource, sample?.mastery, item.craftSmith,
    ...(sample?.enchantments ?? []).map(name => name + ' ' + item.name),
  ]
}

export const weaponColumns = [
  { key: 'name', label: 'Weapon' },
  { key: 'damage', label: 'Damage', icon: 'damage', hint: 'Damage recorded in game; crafting preview or inspected inventory copy' },
  { key: 'critical', label: 'Critical', icon: 'critical', hint: 'Listed critical value' },
  { key: 'posture', label: 'Posture', icon: 'posture', hint: 'Posture damage to a guard' },
]

export function sortWeapons(items, sort) {
  if (!sort) return items
  const value = sort.key === 'damage' ? weaponDamage : item => item[sort.key]
  // Unknown stats always follow recorded values.
  return [...items].sort((a, b) => {
    const x = value(a), y = value(b)
    if (x == null || y == null) return Number(x == null) - Number(y == null)
    const order = sort.key === 'name' ? x.localeCompare(y, 'en') : x - y
    return sort.direction === 'ascending' ? order : -order
  })
}
