import { gearBonuses, parseRecipe } from './itemFacts.js'
import { weaponReading } from './weapons.js'
import { classLevel } from './choices.js'

export function wikiSummary(item, category) {
  const facts = []
  const tags = []
  let source = ''
  if (category === 'weapon') {
    const reading = weaponReading(item)
    source = reading.source === 'Inventory' ? 'Inspected copy' : reading.source ? 'Crafting · ' + reading.source : 'Damage unconfirmed'
    facts.push({ key: 'damage', label: 'Damage', value: reading.damage })
    for (const [key, label] of [['critical', 'Critical'], ['posture', 'Posture'], ['craftPostureDamage', 'Posture dmg.']]) {
      if (item[key] != null) facts.push({ key: key === 'craftPostureDamage' ? 'postureDamage' : key, label, value: item[key] })
    }
    if (item.cantoRequired != null) tags.push('Canto ' + item.cantoRequired)
    if (item.family && item.family !== item.type) tags.push(item.family)
  } else if (category === 'outfit') {
    facts.push(...gearBonuses(item))
    if (item.durability != null) facts.push({ key: 'durability', label: 'Durability', value: item.durability })
    if (!facts.length) source = item.documented ? 'No stat bonuses' : 'Stats unconfirmed'
  } else if (category === 'race') {
    facts.push({ key: 'chance', label: 'Recorded chance', value: item.chance, unit: '%' })
    source = item.chance == null ? 'Roll chance unconfirmed' : 'Community board · 22 Dec 2026'
  } else if (category === 'className') {
    tags.push('Canto ' + classLevel(item))
    tags.push(...(item.skills || []))
  } else if (category === 'enchantment') {
    source = item.smith || ''
  }
  if (item.requirements) tags.push(item.requirements)
  const recipe = parseRecipe(item.crafting)
  return { facts, tags, source, recipe }
}
