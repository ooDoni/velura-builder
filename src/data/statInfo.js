// The fifteen inventory labels follow the character sheet, in reading order.
export const statGroups = {
  Stats: ['health', 'posture', 'blood', 'pulse', 'speed', 'damage', 'reduction', 'lifesteal'],
  Resistances: [
    'heatResistance', 'coldResistance', 'stormResistance', 'bleedResistance',
    'toxinResistance', 'fallResistance', 'injuryResistance',
  ],
}

// Inventory wording from the player captures. Health and Blood showed only the
// current and maximum values. Explain their pools without assuming a base value.
export const statInfo = {
  health: 'Raises your maximum health. Each Canto adds 4 health.',
  posture: 'The inventory shows bonus posture. Higher posture lets you block more hits before your guard breaks.',
  blood: 'Raises your maximum blood. Bleeding drains this reserve.',
  pulse: 'Spent to use skills. It refills slowly on its own, and every hit you land gives some back.',
  speed: 'Extra movement speed from what you carry and wear.',
  damage: 'Extra damage dealt by every hit you land.',
  reduction: 'Less damage taken from every hit against you.',
  lifesteal: 'Health restored by every hit you land.',
  heatResistance: 'Slows how quickly heat builds up on you, and softens burns.',
  coldResistance: 'Slows how quickly the cold sets in, and shortens freezes.',
  stormResistance: 'Shortens Lightning, Shock and Static.',
  bleedResistance: 'Less blood lost while bleeding.',
  toxinResistance: 'Less toxicity taken from poisons and potions.',
  fallResistance: 'Less damage taken from falls.',
  injuryResistance: 'Chance to shrug off a new injury.',
  postureDamage: 'Your hits deal more posture damage, breaking an enemy’s guard sooner.',
  postureRecovery: 'Speeds up posture recovery so you can block again sooner.',
  postureReduction: 'Reduces the posture damage you take when you block.',
  pulseGain: 'Increases how quickly you gain Pulse for skills.',
  restHealing: 'Increases the health you recover while resting.',
  heatAffinity: 'Heat builds up slower and burns hurt less.',
  stormAffinity: 'Increases Storm affinity. Its exact effect on Storm skills is unconfirmed.',
  Sinew: 'Unlocks cards in trees including Warmonger, Armsman and Steadfast.',
  Breath: 'Unlocks cards in Fugitive, Wanderer, Tailwind and Windstep, including movement bonuses.',
  Resolve: 'Unlocks Technician and Bloodbound cards, including bonuses to Pulse and blood.',
  Vitality: 'Unlocks Beastslayer and Hunter cards, including bonuses against beasts and other targets.',
  Mushin: 'You can assign up to 75 Codex points here. Spell casting speed scales with Mushin, and Tomes support it as of 22 Dec 2026. The numerical formula is unconfirmed.',
}
