import { cardRarity, cardRarityLabels } from './cardRarity.js'
import { evidenceSearchTerms } from './researchNotes.js'
import { attributes, statLabels } from './model.js'
import { gearStats, gearUnits } from './gear.js'
import { statInfo } from './data/statInfo.js'
import { accessories, wornItems } from './data/equipment.js'
import { venomous } from './data/fieldNotes.js'
import { weaponSearchTerms } from './weapons.js'

const attributesGuide = Object.entries(gearStats).map(([key, name]) => ({
  name, statKey: key,
  description: statInfo[key],
  type: key.endsWith('Affinity') ? 'Affinity' : key.endsWith('Resistance') ? 'Resistance' : 'Attribute',
  unit: gearUnits[key] === '%' ? 'Percentage' : 'Flat value',
}))

export const equipmentGuide = [
  ...[...accessories, ...wornItems]
    .filter(item => item.binding || item.setBonus || item.description || item.flavor)
    .map(({ name, slot, rarity, binding, setName, setBonus, requirements, description, flavor }) => ({
      name, slot, rarity, requirements,
      type: binding ? 'Binding' : setBonus ? 'Set bonus' : 'Inspected copy',
      effect: binding?.name || setName,
      description: [binding?.text || setBonus, description || (!setBonus && flavor)].filter(Boolean).join(' '),
    })),
  { name: 'Venomous', type: 'Copy prefix', effect: venomous.name, description: venomous.description },
  ...attributesGuide,
]

const rarityOrder = ['Rags', 'Common', 'Uncommon', 'Rare', 'Vivid', 'Indelible', 'Legendary', 'Path', 'Mythic', 'Unique', 'Unlisted']
const statKeys = Object.keys(statLabels)
const stats = item => statKeys.filter(key => Number.isFinite(item[key]))
const field = key => item => [item[key] || 'Unlisted']
const rarity = {
  id: 'rarity', label: 'Rarity', tone: true, order: rarityOrder,
  values: item => [item.lineageRarity || item.rarity || 'Unlisted', item.handRarity].filter(Boolean),
}
const bonus = { id: 'bonus', label: 'Bonus', values: stats, labels: statLabels, icons: true }
const type = { id: 'type', label: 'Type', values: field('type') }

const facets = {
  cards: [
    { ...rarity, labels: cardRarityLabels, normalize: cardRarity,
      values: item => [...new Set([item.rarity, item.handRarity].filter(Boolean).map(cardRarity))] },
    { id: 'attribute', label: 'Attribute', values: item => [item.attribute || 'No attribute'], order: attributes, icons: true },
    bonus,
    { id: 'tree', label: 'Tree', values: field('tree') },
    { id: 'category', label: 'Category', values: item => [item.category].filter(Boolean) },
  ],
  race: [rarity],
  guide: [{ id: 'topic', label: 'Topic', values: field('topic') }],
  className: [{ id: 'tier', label: 'Tier', values: field('tier'), tone: true, order: ['Base', 'Super', 'Ultra'] }],
  weapon: [rarity, { ...type, values: item => [item.type, item.family].filter(Boolean) }],
  outfit: [rarity, bonus],
  equipment: [type, { id: 'unit', label: 'Unit', values: item => item.unit ? [item.unit] : [] }],
  enchantment: [rarity, type, {
    id: 'effect', label: 'Effect', values: item => [item.description ? 'Documented' : 'Unconfirmed'],
  }],
  reckoning: [{ id: 'cap', label: 'Point cap', values: item => [String(item.cap)] }],
}

// Generate options from the whole chapter so a selection never hides its alternatives.
export function wikiGroups(chapter, items) {
  return facets[chapter].map(group => {
    const label = key => group.labels?.[key] || key
    const rank = key => group.order?.includes(key) ? group.order.indexOf(key) : Number.MAX_SAFE_INTEGER
    const keys = [...new Set(items.flatMap(group.values))]
    keys.sort((a, b) => rank(a) - rank(b) || label(a).localeCompare(label(b), 'en', { numeric: true }))
    const options = keys.map(value => ({
      value,
      label: label(value),
      tone: group.tone ? value : undefined,
      icon: group.icons && value !== 'No attribute' ? value : undefined,
    }))
    return { ...group, options }
  }).filter(group => group.options.length)
}

// Match any choice within one row and every row that has a selection.
export function matchesFilters(item, groups, selected) {
  return groups.every(({ id, values, normalize = value => value }) =>
    !selected[id]?.length || values(item).some(value => selected[id].map(normalize).includes(value)),
  )
}

export function wikiSearchTerms(item, chapter) {
  const terms = facets[chapter].flatMap(group => group.values(item).map(key => group.labels?.[key] || key))
  if (chapter === 'weapon') terms.push(...weaponSearchTerms(item))
  if (chapter === 'equipment') terms.push(item.effect, item.slot, item.rarity, item.requirements)
  if (chapter === 'enchantment' && item.smith) terms.push(item.smith, item.priceSen + ' sen')
  if (chapter === 'enchantment' && item.material) {
    const { name, rarity, description, sellSen } = item.material
    terms.push(name, rarity + ' material', description, sellSen + ' sen')
  }
  if (chapter === 'cards') {
    terms.push(item.rarity, item.handRarity, item.handText, item.quote, item.health != null ? 'HP' : '')
    if (item.rarity === 'Indelible') terms.push('legendary')
    if (['Virtuous', 'Wicked'].includes(item.category)) terms.push('karma')
  }
  terms.push(...evidenceSearchTerms(chapter, item.name))
  return terms
}
