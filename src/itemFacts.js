import { gearStats, gearUnits } from './gear.js'

// Kuroe also shows restricted recipes with a location/name instead of a price.
export function parseRecipe(crafting) {
  if (!crafting) return null
  const [cost, ...materials] = crafting.split(' · ')
  return {
    cost,
    priced: /^\d+$/.test(cost),
    materials: materials.map(text => {
      const match = text.match(/^(\d+) (.+)$/)
      return match ? { name: match[2], count: Number(match[1]) } : { name: text }
    }),
  }
}

export function gearBonuses(stats) {
  return Object.entries(gearStats)
    .filter(([key]) => stats[key] != null && stats[key] !== '')
    .map(([key, label]) => ({ key, label, value: stats[key], unit: gearUnits[key], bonus: true }))
}

export function itemFacts(item, build, weapon = false) {
  // An edited roll replaces the preset. Do not bring removed bonuses back.
  const facts = weapon ? [
    { key: 'damage', label: 'Crafting damage · ' + item.craftSmith, value: item.craftDamage },
    { key: 'postureDamage', label: 'Crafting posture damage', value: item.craftPostureDamage },
    { key: 'damage', label: 'Inventory damage', value: item.inventorySample?.damage },
    { key: 'damage', label: 'Trello damage', value: item.damage },
    { key: 'critical', label: 'Critical', value: item.critical },
    { key: 'posture', label: 'Posture', value: item.posture },
  ] : gearBonuses(item.stats ?? item)
  return [
    ...facts,
    { key: 'durability', label: 'Durability', value: item.durability },
    { key: 'weight', label: 'Weight', value: item.weight },
  ].filter(fact => fact.value != null)
}
