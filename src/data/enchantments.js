import catalog from './enchantments.json' with { type: 'json' }

// Source: https://trello.com/c/EYJ5QpCD and https://trello.com/c/JnB31NdM.
// Drowned comes from the in-game Binding and material tooltips. The ore's
// Legendary rarity and sell value belong only to the material.
// Kuroe confirms Ruby, Diamond and Tourmaline. Tetsugen confirms Sapphire and the six Rare gems.
// Hellbrand is an unlockable passive, so Mazari alone cannot select Ruby's higher rate.
// Only the displayed Binding changes with race. Keep conditional effects out of base stats.
export const enchantmentGuide = 'https://trello.com/c/EYJ5QpCD'
export const smithGuide = 'https://trello.com/c/JnB31NdM'
export const enchantments = catalog.map(item => ({
  ...item,
  type: item.material ? 'Ore' : item.rarity ? 'Gem' : 'Enchantment',
  url: item.material ? null : enchantmentGuide,
}))

export const maxBindingLength = 280

export function bindingEffect(gem, race) {
  return gem.raceEffects?.[race] ?? gem.description
}

export function sanitizeBindings(value) {
  const notes = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return notes
  for (const { name } of enchantments) {
    const note = value[name]
    if (typeof note !== 'string') continue
    const clean = note.slice(0, maxBindingLength).trim()
    if (clean) notes[name] = clean
  }
  return notes
}
