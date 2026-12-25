import { worldGuide } from './worldGuide.js'

// Uncharted places stay searchable without assigning guessed map coordinates.
export const uncharted = [
  { name: 'Ashina Castle', topic: 'Area', description: 'A castle added in the tundra on 23 Dec 2026. Its exact map position is unconfirmed.', tips: ['The announcement places its content and spawn point in a future update.'] },
  {
    "name": "Foundry Nine",
    "topic": "Area",
    "description": "Testing notes from 13 Dec 2026 describe a hidden laboratory in a tall, snow-capped rock pillar. Its map position remains unconfirmed.",
    "tips": [
      "Layer 3, Silent Doll, opened on 22 Dec 2026, with a new weapon pool and the highest relic rates. Up to 8 people can enter together. Silent Doll health was reduced on 24 Dec; its current total is unknown.",
      "Creating a new server places Foundry Nine on cooldown; the duration remains unknown. Loot and trinkets scale with player count, without a published formula.",
      "A 23 Dec patch lets you keep Foundry Keys after dying to a boss and displays the last breach time locally. Guild halls are not allowed inside.",
      "An older announcement required Super class or higher and Canto 10 to cross the wall.",
      "On 17 Dec 2026, a Foundry Key placed in the mainspring was announced as the run requirement. A cooldown follows a run; its duration is unknown.",
      "These requirements come from older testing patches and have not been rechecked in the current game."
    ]
  },

  { name: 'Weeping Grove', topic: 'Area',
    description: 'Location unconfirmed. A community report from 20 Dec 2026 places it in the fog below Verdant Hollow.',
    tips: ['The map image offered in that conversation was corrected as the wrong location. No specific marker or coordinates are confirmed.'] },
  {
    name: 'Mukuro Hollow', topic: 'Area', danger: 5,
    description: 'A foggy graveyard. Bring a group for this Danger Level 5 area.',
    tips: ['The graveyard’s location on the map is still unconfirmed.'],
  },
  {
    name: 'New dungeon', topic: 'Area',
    description: 'A new dungeon location has been added. Its name and entrance are still unconfirmed.',
    tips: ['The desert has also expanded. The older map may show gaps that have since closed.'],
  },
]

export const fieldGuide = [
  ...worldGuide.slice(0, 12),
  { name: 'Solo progression', topic: 'Progression', description: 'Solo bosses grant more than double Luck and 50% more EXP. Solo jobs grant 50% more EXP (23 Dec 2026 patch).', tips: ['A solo job streak grants Luck and ends on death. The streak formula is not published.'] },
  { name: 'Tensen slots', topic: 'Race', description: 'There are 12 Tensen slots. While all are taken, the Deathless Bloom does not spawn and the Withered Chalice does not drop. Both can be found again when a spot opens (23 Dec 2026 patch).', tips: ['Inactivity can remove Tensen status and return the previous race, with no reroll. The 23 Dec follow-up gives 2–3 days without logging in as the current threshold, subject to change.', 'Tensen cannot use relics and lose the one they hold when they rejoin (17 Dec 2026 patch).', 'From tier 2 on, a Tensen holds two lives, gets no life back for surviving days and can use one Echo Orb per in-game day. Gripping one to their wipe gives a Deathless Bloom (13 Dec 2026 patch).', 'Tensen are weaker at night (15 Dec 2026 patch).'] },
  { name: 'Forge Scrolls', topic: 'Crafting', description: 'Forge Scrolls can be used once (24 Dec 2026 patch).', tips: [] },
  { name: 'Heavenly Seal', topic: 'Combat', description: 'Heavenly Seal now scales with Breath at half rate (24 Dec 2026 patch).', tips: ['The full formula is not published; no calculated bonus is applied.'] },
  { name: 'Odachi class skills', topic: 'Class', description: 'Greatsword classes can use their skills while wielding an Odachi, confirmed on 23 Dec 2026.', tips: [] },
  { name: 'Dragon Fist', topic: 'Combat', description: 'Dragon Fist M1 attacks no longer guard-break on their own (23 Dec 2026 patch).', tips: [] },
  { name: 'Spirit Realm access', topic: 'Travel', description: 'Spyros Key and Spirit Realm were disabled on 24 Dec 2026.', tips: ['No reopening date was announced.'] },
  { name: 'Weapon readings and requirements', topic: 'Combat', description: 'Weapon damage is shown as recorded in game: crafting previews where available, otherwise an inspected inventory copy. No assumed attribute scaling is applied.', tips: ['Build damage bonuses remain separate. Inventory rolls may vary; the weapon scaling formula still needs administrator confirmation.', 'The 22 Dec 2026 patch removed weapon attribute requirements. Canto requirements remain; unknown thresholds are not guessed.'] },
  { name: 'Spell casting', topic: 'Combat', description: 'The 22 Dec 2026 rework starts casting when you press the spell, without typing a key sequence. Casting speed scales with Mushin.', tips: ['Mushin was added to Tomes. The exact scaling formula is unconfirmed.', 'Castrensis: the campfire spell lasts 30 seconds (24 Dec patch, previously 16). Cost, requirements and cooldown are unconfirmed.'] },
  { name: 'Overclock', topic: 'Combat', description: 'Maximum duration is 20 seconds. After it ends, you are exhausted for 8 seconds (22 Dec 2026 patch).', tips: [] },
  { name: 'Luck and grip rewards', topic: 'Progression', description: 'Gripping a player awards 25% of their held Luck and Blood Shards, capped at 15 Luck and 7 shards. At Canto 15 or above, the victim loses what the gripper gains.', tips: ['Bounty kills award 10 Luck, in either direction.', 'Gladiator fights award 3 Luck per player killed, within up to 5 gladiators every 12 hours.', 'Raising a contested town banner awards 5 Luck to house members standing there, once per banner contest.', 'Man Butchers, Gun Hunters, Scorched Nomads, Nomad Rogues, Court Retainers and the Black Bone Tribe award 1 Luck per kill.'] },
  { name: 'Echo Orb bank rules', topic: 'Loot', description: 'Guild banks hold up to 20 Echo Orbs. Houses already over the limit keep the excess but cannot deposit more until below 20.', tips: ['Withdraw only one orb at a time. You cannot withdraw an orb while already carrying one.', 'Drop rates were reverted on 21 Dec 2026; the announcement does not state a current percentage.'] },
  { name: 'Knock health packs', topic: 'Combat', description: 'Health packs are split among everyone who dealt damage, in proportion to their contribution. Kaimon skin shed gives a reduced pack.', tips: ['Announced 22 Dec 2026; no exact healing formula provided.'] },
  ...[
  {
    "name": "Relics",
    "topic": "Loot",
    "description": "A testing patch on 17 Dec 2026 announced Foundry Nine as the exclusive source of relics at that time.",
    "tips": [
      "The 22 Dec 2026 patch identifies Foundry Nine layer 3 as having the highest relic rates. Relic, Ninth weapon and bookshelf rates were increased on 24 Dec; individual percentages remain unconfirmed.",
      "You can hold only one relic. The 24 Dec patch warns that additional relics are voided."
    ]
  },
  {
    "name": "Mogar challenges",
    "topic": "Boss",
    "description": "A challenge panel posted on 14 Dec 2026 listed three rewards. The scope and stacking of these bonuses are not established.",
    "tips": [
      "Still Standing: slay 3; 5% DMG and 2.5% RES.",
      "Mask Splitter: slay 10; 5% DMG and 2.5% RES.",
      "Giant Slayer: slay 25; 10% DMG and 5% RES.",
      "The screenshot does not establish drop rates or permanent build bonuses."
    ]
  },
  {
    "name": "Class decks and extra Remnants",
    "topic": "Class",
    "description": "Testing notes from 10 Dec 2026 describe class decks granted at Super and Ultra, separately from the character deck and once per class.",
    "tips": [
      "On 13 Dec 2026, missing hands, including those lost when cards were removed, were announced as automatically restored.",
      "These notes do not establish a formula for 44, 45 or 46 cards. The Builder keeps 40 as a visual reference and preserves additional selections."
    ]
  },
  {
    "name": "Off-hand enchantments",
    "topic": "Equipment",
    "description": "A testing patch on 17 Dec 2026 described secondary weapon procs as half as frequent and 50% weaker.",
    "tips": [
      "The scope of each effect is not confirmed by current tooltips. This note does not change weapon damage, enchantment descriptions or totals."
    ]
  },
  {
    "name": "Frostbound",
    "topic": "Binding",
    "description": "A copy prefix. Parrying chills the attacker and slows them for a moment.",
    "tips": [
      "A testing patch on 15 Dec 2026 announced a 15 second cooldown."
    ]
  },
  {
    "name": "Ancient Body",
    "topic": "Ability",
    "description": "The name and icon were visible in a captured ability bar on 19 Dec 2026.",
    "tips": [
      "Effect, requirements, cooldown and exact item relationship are not documented."
    ]
  },
  {
    "name": "Gunjo · inventory example",
    "topic": "Equipment",
    "description": "A Common inventory copy showed 9 damage, 15 Critical and 31.1 Posture.",
    "tips": [
      "The copy had +10% Penetration and sold for 36 sen.",
      "This is an inventory sample from 11 Dec 2026, not a crafting base or a general formula."
    ]
  }
],
  ...worldGuide.slice(12),
  ...uncharted,
  {
    name: "Warlord's Chest", topic: 'Loot',
    description: 'One chest contained the Mythic Beast Hunter gun. The items and quantities below come from that opening. Drop rates are unknown.',
    tips: [
      'Beast Hunter showed 7.3 damage, 12 Critical and 20 Posture. Its passive is Relentless Hunt.',
      '5 Ancient Tomes and 17 Tomes.',
      '2 Still Water Mirrors, 10 Tempering Cinders, a Gilded Goblet, an Emerald, an Onyx and a Common Runic Stone.',
      'Jian Moon Forge Scroll, Shirasagi Forge Scroll and Jian Forge Scroll.',
      '6 Healing Draughts, 4 Rot Elixirs and 4 Frost Tonics.',
    ],
  },
  {
    name: 'Surge · Keeper', topic: 'Boss',
    description: 'Break the Keeper’s posture to stagger it for 4 seconds and deal extra damage.',
    tips: [
      'Dying to the Surge boss costs no life.',
      'Health loss triggers phase changes. A deathblow is no longer required.',
      'The Keeper can parry rushdowns. Time your approach between attacks.',
      'The boss finishes its skill before starting a surge. It stays in place during skills and no longer deals extra damage.',
    ],
  },
  {
    name: 'Sword monkeys', topic: 'Enemy',
    description: 'Each sword monkey you hit will fight back, even if another one is already attacking you.',
    tips: ['Watch the reach of sweeping attacks when monkeys are close together.'],
  },
  {
    name: 'Double Super', topic: 'Class',
    description: 'Two occupied Super slots count as an Ultra for bloodline passives and abilities. Other race goals still apply.',
    tips: [
      'Filling both slots locks the Ultra class route.',
      'Heart Path and Martial Pinnacle use one slot together. They can still lead to Three Flowers.',
      'If you have Heart Path with a different Ultra or two other Supers, you lose the Heart Path classes, skills and passives. Your other classes stay intact.',
      'Only fist classes retain base fist moves at Double Super or Ultra.',
    ],
  },
]

// A copy prefix, like Vital or Sundering. Seen on a Gatewarden Lamellar.
export const venomous = {
  name: 'Venomous',
  description: 'When you are hit, there is a one in four chance to poison the attacker. A copy prefix, seen on a Gatewarden Lamellar beside its own binding.',
}

// These are points shown on The Reckoning screen. The conversion from actions
// to points is unknown, so the example stays separate from the player's build.
export const reckoning = [
  { name: 'Cantos climbed', cap: 250, example: 250 },
  { name: 'Classes taken', cap: 50, example: 50 },
  { name: 'Decks opened', cap: 50, example: 50 },
  { name: 'Jobs finished', cap: 50, example: 0 },
  { name: 'Bosses felled', cap: 50, example: 0 },
  { name: 'Bounty claimed', cap: 25, example: 0 },
  { name: 'Roads and banners', cap: 25, example: 22 },
]

export const reckoningCap = reckoning.reduce((sum, row) => sum + row.cap, 0)
export const reckoningExample = Object.fromEntries(reckoning.map((row) => [row.name, row.example]))

export function reckoningScores(values) {
  return Object.fromEntries(
    reckoning.map(({ name, cap }) => {
      const value = values?.[name]
      return [name, Number.isFinite(value) ? Math.min(cap, Math.max(0, Math.trunc(value))) : 0]
    }),
  )
}
