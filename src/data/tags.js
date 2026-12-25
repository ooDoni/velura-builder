import { weapons } from './world.js'
import trees from './trees.json' with { type: 'json' }

// These describe build goals. They don't apply stats or impose gameplay requirements.
// Remnants and weapon types come from the same fixed catalogues as the planner.
// Activity, class and karma labels follow the community board at trello.com/b/hRZhg8sF.
export const maxTags = 5
export const tagGroups = {
  Playstyle: [
    'PvE',
    'PvP',
    'Solo',
    'Group',
    'DPS',
    'Tank',
    'Support',
    'Hybrid',
    'Melee',
    'Ranged',
    'Spellcasting',
    'Burst Damage',
    'Sustain',
    'Mobility',
    'Crowd Control',
  ],
  Combat: [
    'Parry',
    'Blocking',
    'Dodge',
    'Guard Break',
    'Posture Damage',
    'Posture Recovery',
    'M1 Chains',
    'Critical Hits',
    'Finishers',
    'Fear',
    'Chase',
    'Lifesteal',
    'Damage Reduction',
    'Pulse Gain',
    'Blood Recovery',
  ],
  Activities: [
    'Boss Hunting',
    'Bounties',
    'Loot Farming',
    '1v1',
    '2v2',
    'Gladiator Call',
    'Faction War',
    'Faction Hunt',
    'Red Moon',
    'The Hunt',
    'The Fallen',
    'Quests',
    'Exploration',
    'Fishing',
    'Crafting',
  ],
  Weapons: [...new Set(weapons.map((weapon) => weapon.type))].sort(),
  Remnants: Object.keys(trees).sort(),
  Attributes: [
    'Sinew',
    'Breath',
    'Resolve',
    'Vitality',
    'Mushin',
    'Posture',
    'Health',
    'Blood',
    'Pulse',
    'Speed',
    'Heat Resistance',
    'Cold Resistance',
    'Storm Resistance',
    'Bleed Resistance',
    'Fall Resistance',
  ],
  Progression: [
    'Starter',
    'Leveling',
    'End Game',
    'Prelude',
    'Base Class',
    'Super Class',
    'Dual Super',
    'Ultra Class',
    'Canto 20',
    'Weapon Mastery',
    'Spell Mastery',
    'Race Evolution',
  ],
  Karma: [
    'Grace',
    'Malice',
    'Neutral',
    'Honest',
    'Virtuous',
    'Exalted',
    'Chaotic',
    'Wicked',
    'Forsaken',
  ],
}

export const tagOptions = Object.entries(tagGroups).flatMap(([group, labels]) =>
  labels.map((name) => ({ name, group })),
)

const canonical = new Map(tagOptions.map(({ name }) => [name.toLowerCase(), name]))
// Earlier builds accepted free text. Only migrate unambiguous legacy spellings.
const aliases = new Map([
  ['endgame', 'End Game'],
  ['end-game', 'End Game'],
  ['1 v 1', '1v1'],
  ['2 v 2', '2v2'],
  ['guardbreak', 'Guard Break'],
  ['bossing', 'Boss Hunting'],
  ['dual super class', 'Dual Super'],
])

export function sanitizeTags(input) {
  if (!Array.isArray(input)) return []
  const tags = new Set()
  for (const value of input) {
    if (typeof value !== 'string') continue
    const key = value.trim().replace(/\s+/g, ' ').toLowerCase()
    const name = canonical.get(key) ?? aliases.get(key)
    if (name) tags.add(name)
    if (tags.size === maxTags) break
  }
  return [...tags]
}
