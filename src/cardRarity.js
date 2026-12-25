// Equivalent names printed on Remnant and Offer screens. Never rewrite evidence.
export const cardRarity = rarity => ({ Vivid: 'Rare', Indelible: 'Legendary' })[rarity] || rarity
export const cardRarityLabels = { Rare: 'Rare / Vivid', Legendary: 'Legendary / Indelible' }
export const cardRarityLabel = rarity => cardRarityLabels[cardRarity(rarity)] || rarity
