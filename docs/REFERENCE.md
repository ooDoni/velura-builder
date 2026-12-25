# Velura Builder reference

How each screen works, where the numbers come from and how the artwork is built. Start with the [README](../README.md).

An English, browser-based planner and reference for Velura. Each visit to the root opens an empty character sheet. Edits stay in the current tab until you reload or leave. Use **Save Build** to keep a copy. Visiting an explicit share link opens its saved version. Choose **Help → Load Example** to inspect a 40-card plan based on Vesper Candlebane. Use Undo to restore the previous draft.

## Plan a character

- **Theme** is the small colored orb in the top-right corner. Preview a palette by hovering or using Tab. Select it to save it in this browser. Escape cancels the preview. Theme and card views stay separate from shared builds.

- **Rarity colors** appear behind names and item art. The moving highlights take inspiration from the loot screen. They stay still with reduced motion enabled. Loot stars and roll bonuses are independent of these visual cues.
- **Race and class menus** show recorded roll chances and Canto requirements. Base, Super and Ultra use ivory, turquoise and gold. These colors are a builder convention. Iwaru, Zenari and the former Enkari name have no recorded odds. Long menus support accent-insensitive search, arrow keys, Enter and Escape.
- **Weapon menus** show icons by type and only label documented rarities. The descriptions of Hairui, Kaimon, Serpent’s Edge and Veyra’s Blade identify them as Legendary. Crafting rarities come from Kuroe’s menu.
- **Stats → Name** opens the character name picker. Filter by race and name list, use Random name on the filtered list or enter a custom first name. The optional surname is always entered manually. Names stay separate from the build title and are included in shared builds. Changing race updates the choices and keeps your existing name until you edit it.
- The character creation screenshots cover Auren, Enkari, Kokori, Shízhī-hǔ, Verdan and Zora. Rui was seen on a Shízhī-hǔ character, though its masculine list is undocumented.
- **Stats** lets you assign Codex points, choose a race and class and edit karma. Equipment and weapons have their own tabs. Drag the round marker or use the plus and minus buttons to adjust individual points. The small marks are five points apart. Hold Shift while clicking the buttons to adjust five points at a time. Use the pencil to edit the build name and notes and choose up to five of the 112 fixed tags across eight groups. My Builds filters by those tags. Imports keep recognized names and aliases and ignore unknown custom tags.
- **Skills & Traits** lists class techniques and racial abilities. Heart Path starts at Canto 10. It shares one Super slot with Martial Pinnacle. Filling both slots closes the Ultra class route and counts as Ultra for bloodline goals once you meet the Canto requirement. You can plan classes ahead of their unlock level.
- **Wiki → Field Guide** lists the Keeper fight, sword monkeys, observed Warlord's Chest loot, class progression and uncharted areas. Map search shows reports of uncharted areas separately until their coordinates are verified.
- **Cards** shows cards available for your Canto, attributes and class. The counter turns red above the reference count. You can keep adding cards and their bonuses still apply. Available and Selected use a single list with the square emblem, passive effect, requirements and stat bonuses. Hover or focus a row to preview the full card on the left when space allows. Click an available card or its + button to move it to Selected. Click a selected card or its − button to remove it. Lowering stats keeps existing picks in Selected and marks affected picks as dormant.
- Each hand gives one pick. 62 cards are known only from their offer. They appear as a blank card with the recorded name, tree and effect until someone captures the real one. Offer screenshots never ship with the site.
- Hover, focus or tap a stat to see its effect and contribution. Stats shows the inventory totals for Health, Posture, Blood and Pulse. Bonuses lists the changes separately.
- **Equipment** has eleven manual slots and a separate fixed Outfit slot. Each square shows the item or slot icon. Choose an accessory to see its Binding or set bonus, then enter your own rolls. Select an equipped piece to view its stats, weight and passive under the grid. Use **Edit** to change a roll, **Swap** to choose another outfit or **Unequip** to clear the slot. Choose a rarity color and use **Add stat** for each rolled bonus. The editor explains the stat and accepts decimals with a comma or period. Enter the actual value shown on the item, excluding the roll percentage in parentheses. A +4 Health roll at 44% gives 4 Health. A +0.12 Heat Affinity roll at 87% adds 0.12 Heat Affinity. Name, weight and passive notes are optional. Enter any fixed seam bonuses under Attributes. Notes and colors do not change totals. **From My Builds** copies an item into a compatible slot. Each copy can be edited independently. Pick an outfit in one click and find crafting requirements in Wiki → Outfits.
- **Weapons** opens a searchable list when you select a hand in Weapons or Summary. Pick multiple types or rarities to narrow the list. The table has its own filters. Use Filters → Names to compare specific weapons without equipping them. Select a column heading to sort all results, select it again to reverse the order, or use Group by type to restore the default view. Unknown readings always come last.
  The table shows base damage from crafting, the smith, Critical and Posture. Open **Details** to compare inventory, Trello and crafting readings. **Build damage bonuses** lists damage and posture damage bonuses by source. **Swap hands** moves both weapon and enchantment pairs in one undoable step. Hairui clears only its own enchantment.
- **Enchantments** opens from Weapons or the Wiki. The weapon picker lists effects. The Wiki shows one shared note for the recorded 400 sen enchanting cost, with no repeated price in individual entries. Use Filters → Effect → Documented to see verified effects. The list gives both healing chances for Emerald. A Verdan build shows its 33.5% chance in the selected Binding. Record Binding accepts an in-game tooltip for the current build. Apply keeps the notes when you switch gems. Removing an enchantment keeps its notes. Clear the note and apply to discard it.
- **Summary** lists 22 stats and their sources, including each active card, tree threshold and equipment slot. It also shows allocated and innate attribute points, both weapons, passive effects and notes. Temporary effects stay outside the totals. **Base stats** lets you change starting values for this build.
- **Wiki** combines search with chapter filters. Select Common and Rare / Vivid under Rarity, then Vitality under Attribute to see matching cards. Rare / Vivid and Legendary / Indelible are each one tier in the Wiki and Builder filters; original inventory and offer labels remain in the evidence. Close Filters to see removable selections above the results. Searching for “legendary” in Cards finds the gold Indelible tier. Wiki entries are for reference. Make changes in the Builder. All Wiki categories use responsive Velura folios with their relevant information visible in the grid. Weapons use the existing type icons with recorded Damage, Critical and Posture; outfits show original art, stat bonuses, passive and crafting summary. Classes show techniques and Canto, and the Reckoning retains its editable scores. Every Wiki entry has a readable link that opens its existing popup, such as `/wiki/cards/beastbane` or `/wiki/outfits/the-black-puppet` (including its crafting recipe). Use the address bar or native link menu to share it. Closing details preserves search, filters and scroll position; Back, Forward and Escape are supported. Shared links never change the current build. All Builder dialogs stay fixed to the viewport and restore the trigger focus without scrolling. Equipment explains all 22 numeric stats. Filter by type or unit to find the right value.
- **Wiki → The Reckoning** tracks seven point totals on this device. The 372/500 example is a separate player report. **Venomous** is a copy prefix with a 25% chance to poison the attacker when you are hit. Find it under Wiki → Equipment.
- **Map** at [velurabuilder.cc/map](https://velurabuilder.cc/map) uses 21 native terrain tiles with eight regions, 30 local area names, 15 confirmed shrines, 31 trainers and seven other NPCs. Every visible marker stays at its own coordinates at all zoom levels. Choose **Also here** on a location to reach an overlapping marker. Zoom in for local names or select one from the directory. Weeping Grove remains searchable while its location awaits confirmation. Only confirmed pins count toward visits. Search, select layers, drag and pinch or use the arrow keys, plus, minus and Home. Open a location to copy its link. Choose **Islands** to view the separate 1920 × 1080 chart and toggle the Oruha overlay.

Use Ctrl or Command with Z to undo, Shift and Z to redo, or S to save. Ctrl+Y also works for redo.

## Save and share

Public build pages return Open Graph metadata with a 1200 × 630 PNG for Discord. **Share → Live link → View Discord preview image** opens the current saved summary. Each update changes the image URL while preserving the build URL. External apps may cache old previews. Local snapshots in the URL fragment are invisible to preview crawlers.

Set your stats first. **Save Build** defaults to **Private** for new drafts. **Anyone with the link** stores a version at a randomly generated link. Anyone with that link can see the notes, gear, Bindings and other build data. Visitors can make a separate copy. The original browser keeps a separate edit credential. **Update Build** preserves the address. **Reset Build** clears the draft and can be undone. Deleting a linked build in My Builds also retires its link.

**Private** disables the live link for an existing shared build. **Save a private copy** preserves the link and keeps a named version in this browser. The local library and editing rights depend on the browser, device and site origin. Opening the same public link on a custom domain still shows the build. To update it, use the original domain and browser. There is no remote recovery of lost edit credentials.

**Share** supports the latest saved version, a snapshot of current changes or a JSON download. Old links starting with `#b=` still open as independent copies. Local HTML uses offline codes and JSON. Exports include your notes, recorded Bindings, equipment and any legacy weapon rates. Legacy rates have no effect on weapon stats. They omit edit credentials.

### Discord library

The [Velura Discord](https://discord.gg/velura) link in the header opens the game’s community server. Signing in to the private library is a separate action in My Builds.

In the [Discord Developer Portal](https://discord.com/developers/applications), register Velura Builder and add `https://velurabuilder.cc/api/discord/callback` under OAuth2 → Redirects. Set the public Application ID in the hosted Worker variable `DISCORD_CLIENT_ID`. The connection controls stay hidden without this variable. The authorization code flow requests only `identify` and uses S256 PKCE. It needs no bot, client secret or user tokens in configuration. Use the custom domain to connect.

Open **My Builds → Connect Discord**. Save an explicit private copy of the current build, including its notes. Open it from another browser with the same Discord account, then use **Replace** to update it. The private library holds up to 100 builds per account. Copies have independent revisions. Neither public links nor editing keys transfer to the account. Discord supplies identity only. Provider tokens are discarded after identity verification. D1 stores a digest of the Discord identifier, the private copies and short-lived access records. Disconnect revokes this browser's grant. Delete individual online copies before disconnecting to remove their contents. The browser can retain drafts and local copies after disconnecting.

## Hosting

Use `npm run worker` for the Sites deployment. The existing Vite frontend is embedded in a Worker module. The D1 binding is `DB`. Apply the ordered migrations in `drizzle/` during deployment. No schema changes occur in requests. Anonymous visitors may create builds. Edits use a per-build random key and a revision check. Only the key digest is stored in D1. The public API has no listing endpoint. Use `npm run portable` to regenerate the local-only package.

## Data and assumptions

The [community Trello](https://trello.com/b/hRZhg8sF/velura) and player screenshots supplied the game data. The catalogue is a local snapshot. [Deepwoken Builder](https://deepwoken.co/builder) informed the workflow.

### Starting stats

Three Canto 0 characters in the Northern Crags showed 135 Health, 0 inventory Posture, 100 Blood and 80 Pulse. The 32.4% Cold and 10% Fall resistances match Crag Furs, which adds 10 Health. The default Health before gear is therefore an estimate of 125. Equipping Crag Furs reproduces 135. The inventory value for Posture describes a bonus. The combat guard maximum is a separate mechanic. The stated Auren innate bonus of 10 Posture is listed separately from the default.

Base overrides belong to the current build. Saved copies and shared links include them. They do not consume Codex or affect the list of bonuses. Weapon values stay fixed when you edit Sinew. The planner has no confirmed formulas for additional conversions from attributes into health, posture or resources.

### Codex and Canto

- Allocate up to 200 points, with up to 75 per attribute. Auto mode projects one Canto per 10 allocated points, rounding down. At 200/200 the plan shows Canto 20 and +80 HP. The Canto 20 counter uses 40 as the reference for every class. Recorded inventories show 44 for One Sea, 45 for Heaven’s Equal and 46 for Wind Dancer. The reason for these differences is unconfirmed. This planning convention assumes enough XP.
- Select the moons to enter your XP level instead. An explicit XP level overrides the points projection. The optional lesson field is for measured lessons. Only this field applies the [community guide](https://trello.com/c/c4J2LqTK) limit of one Canto per 12 lessons, up to the XP level and Canto 20. The [Codex guide](https://trello.com/c/qHwgxQ8C) lists a study limit of 12 × (XP level + 1). Choose **Use Auto → Apply** to return to the points projection.
- The reference count increases by one per Canto from 1 to 5 and by two from 6 to 19. Each Canto adds 4 HP and 10% to scaled rewards. Lowering Canto keeps your selections in their original pick order. Selection order and count have no effect on dormancy. Remnants unlock at Canto 1.

### Remnants

There are 209 documented names in 43 groups, including one unconfirmed group. 186 have a recorded effect. The rest, such as Bob and Weave, appear by name only. Firm Footing adds 3 Posture. Its 6% reduction applies only when blocking. Some trees still need additional cards to reach the thresholds.

Wanderer and Survivor both have enough cards for their five-card bonuses. Quick Recovery belongs to Windstep and First Blood to Wayfarer. A later Windstep tree capture confirms Breath, Vivid/Indelible thresholds of 15/40, and conditional three/five-card bonuses. Loose Shoulders, Slip and Desperate Feet have names and tree membership only; their individual effects and requirements remain unknown. Wayfarer still lacks tree bonus evidence.

Rarity follows the frame colors in the screenshots. In trees with known attributes, Vivid cards require 15 points and Indelible cards require 40. Losing a class or attribute requirement makes a card dormant. Click **Awake** on a selected card to manually mark it dormant. Click **Dormant** to clear a manual flag. The example marks Tempered Guard and Tidewalker dormant as shown in the game. The reasons are unknown. Kazekiri cards were observed alongside Swordsman. For planning, either class qualifies. The hand calls them Rare, while the inventory uses the teal Vivid frame. Both can be used as search terms. The planner records known oath warnings and does not enforce undocumented oath, weapon or karma locks.

The One Sea inventory includes Stalker and Two Rivers cards. The Wind Dancer inventory includes Swordsman and Kazekiri cards. The Heaven’s Equal inventory includes four Heaven-Defying Fist cards and four Heaven’s Equal cards. The saved class key Two-Rivers is also searchable as Two Rivers. Facade, Taiji, Seiran no Kamae, Hang Time and Not Limited to the Heavens are class passives and take no card slots.

The Canto 17 inventory shows Unmoved active alongside Heart Path, Martial Pinnacle and Hollow Vessel. The planner supports that combination and Stonecleaver itself. The screenshot does not establish which Super class alone could keep Unmoved active. The displayed count of 45 does not identify a pick limit. Hollowed grants 4 Health and 4% Damage Reduction. Brush Rhythm stacks and the airborne bonus from Not Limited to the Heavens depend on combat actions and stay out of permanent totals.

Mazari adds 25% Heat Resistance once at birth. The innate burn modifier is 6%. Hellbrand requires setting 20 enemies on fire. The Builder keeps the effects of unlocked traits separate from starting values.

Swift Current grants 15% faster swimming. It leaves general Speed unchanged. Concussion appears as Rare in hand and Vivid in the inventory. Its inventory entry confirms a 14-second cooldown.

Way of Tomoe has five Rare offers. Blade and Bow rewards switching weapons, Steady Volley boosts Marksmen and Single Stroke boosts Ichimonji. Charged Air slows targets and Earthbound relieves accumulated posture. The offers show no permanent bonuses. Tracker’s Eye appears as Rare in hand and Vivid in the Hunter inventory. It adds 5 Pulse and grants 15 Pulse on a player knockdown with a 10-second cooldown.

The Ashina hands show Mind on One (Rare) and four Legendary cards. One Stroke, Twice adds a second Ichimonji strike. Falling Thunder advances skill cooldowns when Ichimonji lands. Lightning Reversal transfers Shock on a parry. Mind on One and Sakura Rain grant Pulse on successful hits. The planner uses the existing Ultra class unlock at Canto 15.

Broken Rhythm belongs to Steadfast. Breaking a guard extends the break by one second and grants 14 Pulse. Relentless belongs to Warmonger and appears as Rare in hand and Vivid in the inventory. It adds 5 Posture and stops an enemy’s posture recovery for 2 seconds on an M1 past 60% posture, with a 2-second cooldown. Relentless Pursuit is a separate Hunter card.

Red Mist is a Legendary Warmonger offer. Each hit grants 2% damage up to five stacks, which expire after four seconds without a hit. Close Quarters is a Common Tanto offer. It reduces incoming posture damage by 6% within four studs of the target. Both effects are conditional. The planner groups Close Quarters under Armsman based on the inspected Tanto cards Close Shave and Pinning Strike. The offer alone confirms only the Tanto category. Neither new offer shows an inventory bonus or attribute threshold.

Wind Dancer has six Legendary offers and one Ultra Path, Steel Tempest. Five of the six have gold Indelible inventory frames. Echoed Strike is Rare in hand and Vivid in the inventory. Its 15 Resolve requirement follows the existing Vivid convention. The planner preserves both views of Pressing On (+3 Posture) and Red Leaves (+8 Blood). Relentless Pursuit grants +3% Speed. Other inspected bonuses include +5 Pulse on Echoed Strike, +6 Health on Divine Gale and +5 Posture each on Hisagi Draw, Whirling Leaves and Full Sail. Steel Tempest has no visible footer bonus.

Duelist’s Focus appears under Unbound with Wayfarer printed on the card. Iron Rhythm and Rolling Guard belong to Armsman with Fist printed on the card. Sunforged uses Resolve. Its three-card bonus slows heat buildup and its five-card bonus grants 3% damage. The 50% flame on Kindling and Sunbaked is tentatively treated as Heat Resistance and marked as an estimate. The inventory does not document how those percentages stack.

The heart is interpreted as Health, the shield as Posture, the drop as Blood, the diamond as Pulse, the chevrons as Speed and the feather as Fall Resistance. The sword bonuses on Giant Slayer (+1.5%) and War Chest (+1%) are provisionally mapped to Posture Damage. Health does not spend Codex Vitality. A repeated stat in an effect and footer counts once. Triggered effects and conditional damage are displayed in text only.

The Virtuous label is visible on Guardian, Steadfast and Shield Bearer. The [Karma guide](https://trello.com/c/Z5nVytjB) identifies Virtuous as a Karma tier. Infamy shows Wicked on its offer. Its placement in Unbound follows the other Karma cards and is unconfirmed. Exact Karma requirements remain unknown.

### Equipment and weapons

Beast Hunter is a Mythic gun seen in a Warlord's Chest. Both inspected copies showed 7.3 damage, Critical 12 and Posture 20. One had +13% Critical and sold for 38 coins. The other had +10% Damage and sold for 36. Relentless Hunt is a conditional passive.

Tatsunami is a Mythic Katana in the Jian family. The copy with Onyx showed 10.6 damage, 15 Critical, 24 Posture and a +12% Critical roll. Its base damage is unknown. Choose the binding separately. Heart Path, Martial Pinnacle and Three Flowers can use its glass swords.

The catalogue includes 15 races, 91 racial entries, 35 classes, 72 weapons, 37 outfits, 22 equipment stats and 13 enchantments. Twelve races share the roll, with odds from the 22 Dec 2026 board revision. Iwaru, Zenari and the former Enkari name are available for planning without estimated odds. Onari's Forged in Strife shows conflicting requirements in the tracker and the growth tooltip. Both reports appear in Skills & Traits.

33 outfits have transparent PNG previews. Fifteen use matched 256 × 256 front faces from classic templates and the rest keep the 198 × 198 captures. Ember Oath and the two Reforged Plated Frames have a sheet but no clean portrait. Frost Wanderer has a name only. Prices follow the photographed smith. Tetsugen charges 350 sen for Black Bone and Wandering Ronin, 120 for Scorched Recruit and 15 for Sand Rags and Village Kimono. Randomized gear uses a rarity color and editable stats. The Wiki lists stat effects, units and accessory Bindings. Crimson Oni Mask has Ogre’s Appetite, Blackscale Kabuto has Scale Wall, Gatewarden Lamellar has Hold the Line and Omamori of Safe Roads has Vampiric. Gilded War Belt has Unbowed. Stormwake Crown and Ashina Do show the Stormwake and Ashina Vanguard set bonuses separately. New pieces start with no numeric bonuses. Older builds keep their original totals, including previously recorded crown and Omamori rolls. Heat Affinity uses flat decimals and is tracked separately from Heat Resistance. The game’s stat pools and ranges remain unconfirmed. Passives and conditional set effects remain separate from numeric rolls. The example has no Outfit selected. Its tags and some character values are illustrative.

The outfit picker and Wiki use the same outfit data. The description, passive effect and recipe are shown separately. Recipes list each material below the price or exclusive crafting requirement. The status icons come from Velura where available. Critical, durability and weight use vector symbols, and a gem outline stands in for the missing Diamond icon. The transparent button trim lets the full background show through.

Damage uses photographed crafting previews where available, otherwise inspected in-game inventory readings. No assumed scaling formula is applied. A dash marks an unconfirmed value. Tetsugen shows 6 damage and 26 posture damage for Bone Maws. The [community weapon guide](https://trello.com/c/Xc2slFAQ) lists 8 damage for that weapon. Details keeps inventory and community readings separate. The inventory shows [Jian](https://trello.com/c/EGmXjyz8) at 10.2 damage, Wolf’s Tanto at 6 and Iron Caestus at 5.5. Their Trello entries list 4.5, 5.5 and 6 respectively. The Builder labels the readings by source. They do not establish a Sinew or mastery formula. Rolls and enchantments are shown separately and are never multiplied into the displayed damage.

The equipped Jian and Kurogane showed Sword · Mastered. Wolf’s Tanto and Beast Hunter showed Sidearm · Untried. Iron Caestus showed Fist · Untried. These inventory readings were taken at Canto 20 with 75 Sinew. The inspected Kurogane was Common with 10 damage, Critical 12 and Posture 22.5. The inspected Raiun was a Mythic Odachi with 11.8 damage, Critical 13 and Posture 24. Kuroe’s recipe tiers remain Uncommon and Legendary respectively.

### Enchantment sources

Kuroe charges 400 sen each for Ruby, Diamond and Tourmaline. Each replaces the current enchantment. Diamond makes parries deal extra posture damage. The dialogue gives no amount. Tourmaline has a 37% chance per hit to steal 8 Pulse from a player or draw 5 Pulse from another target.

With Ruby, each hit has a 12% chance to set the target on fire. A Mazari with Hellbrand has a 33% chance. The fire ends when it burns out or the target rolls. The Builder displays both rates because it does not track Hellbrand unlocks.

Tetsugen’s in-game dialogue confirms the effects of Sapphire, Topaz, Emerald, Onyx, Moonstone, Citrine and Garnet. Each costs 400 sen and replaces the current enchantment. Sapphire has a 37% chance per hit to freeze the target briefly and then slow them heavily. The exact durations and slow percentage are unknown. Moonstone’s 47% chance appears in the dialogue. The inventory also confirms the Sapphire, Topaz and Emerald effects on a Common Jian, listed as a Katana. Both weapon filters find the Jian.

Drowned can trigger once every 17 seconds. Its chance is 27% per hit or 47% for Zora. For 4 seconds, the target is slowed and their vision floods. Drowned targets take 10% more damage from all sources. Each cut adds a little insanity to the wielder. The Legendary material Drowned Ore sells for 40 sen. The Binding and ore tooltips do not establish the cost of applying Drowned or the enchantment’s rarity.

The [Enchantments guide](https://trello.com/c/EYJ5QpCD) and [Kanemori](https://trello.com/c/JnB31NdM) list twelve gems by rarity. Chilling and Flaming were removed from the catalogue at the user’s request. Drowned is labelled Ore; the material rarity does not assign a rarity to the enchantment. Four effects still lack complete current tooltip evidence; historical and provisional notes appear separately in details. Gem artwork is illustrative. Conditional effects and personal Binding notes leave recorded weapon stats unchanged.

The shared catalogue reads `src/data/enchantments.json`. Use `description` for a verified effect and `sample` for an observation on one weapon. Keep unknown descriptions null. With the optional `@napi-rs/canvas` dependency installed, run `node scripts/gem-art.mjs` to redraw the thirteen monochrome stones. Run `node scripts/export-gems.mjs [output-folder]` to export 16 weapon types and 13 enchantments as true SVGs, with transparent vector paths and masks. Drowned Ore remains a separate illustration.

## Updating the catalogue

| File | Contents |
| --- | --- |
| `src/data/cards.json` | Names, rarities, requirements, quotes, descriptions and numeric bonuses |
| `src/data/sprites.json` | Native PNG paths by exact card name |
| `src/data/trees.json` | Attributes, thresholds, tree bonuses and numeric effects |
| `src/data/racial.json` | Race traits, abilities and evolutions |
| `src/data/world.js` | Races, classes, weapons and source links |
| `src/data/equipment.js` | Outfits, worn items and charms |
| `src/data/enchantments.js` | Bindings, sample rolls, rarity and reference links |
| `src/data/tags.js` | Allowed tag groups and legacy aliases |
| `src/data/statInfo.js` | Inventory order and explanations for stats, resistances and attributes |
| `src/data/outlines.json` | Scalable icon paths traced from player screenshots |
| `src/gear.js` | Slot mapping, roll validation, units and equipment totals |
| `src/weapons.js` | Weapon readings, source labels and sorting |
| `src/model.js` | Progression, requirements, bonus sources, saved builds and sharing |

Keep in-game names stable so older builds still load. Set unknown effects to `null`. Use the keys in `statLabels` for numeric effects. Percentage values use percentage points. Add tree bonuses to `effects` using the same thresholds as the corresponding `bonuses` text.

## Development and distribution

The hosted deployment reads its project file from `.openai/hosting.json`, which is not part of this repository. Packaging skips it when it is missing.

Use Node.js 22.12 or later with npm. The project uses React and Vite.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000 --strictPort
```

Run tests and rebuild the distribution after changes.

```sh
npm test
npm run portable
```

`npm run worker` also requires ImageMagick (`convert` on Linux, `magick` on Windows, or `IMAGEMAGICK_BIN`). Packaging verifies the lossless WebP encoding of card tooltips, outfits, atlas images, wordmark and emblem. The Worker serves each inventory icon from a 120 × 116 view of its tooltip to avoid storing duplicate pixels. The hosted site uses WOFF2 fonts. The offline Builder and the static export retain the original PNGs and both font formats.

Serve `dist/` from the site root or open `Velura-Builder.html` directly. The standalone version embeds its fonts, code and artwork. External references require a connection. The planner needs no account or backend.

## Rebuilding the screenshot assets

The included PNG files and SVG outlines work without the original screenshots. The extraction scripts need the original unscaled PNGs in scratch/originals. The full source captures are excluded to keep account details private. The 34 earlier inventory shots use r05–r38, the first five hands use n01–n05, their cards use n06–n10 and the character panel uses n11. The six Wind Dancer hands use u01–u06 and their inventory details use u07–u12. One contributor’s 78 uploads use 1.png through 78.png in scratch/taizen31 in the original order. Run `node scripts/sprites.mjs scratch/originals scratch/taizen31` before scripts/glyphs.mjs. scripts/items.mjs documents its gear references. Run scripts/tooltip-frame.mjs with the Pulse screenshot (s06) for the tooltip border. The small border slices are in public/art/frames-*.png.

## Visual sources and credits

Created by cDoni. Trello created by lastashley. Thanks to rureo, koyidk, taizen_0 and gutowen for game information and card screenshots.

This is an unofficial fan tool. The 124 inventory images preserve the original pixels, except Warding Seal, which was scaled from a larger capture, and Still Water, where a marker stroke over the footer was rebuilt from an identical frame. Steel Tempest measures 236 × 337 and the others use 236 × 336. Missing edge pixels stay transparent on tightly cropped frames. The Worker encodes these frames in lossless WebP sheets, verifies their RGBA values and shares them between the list icons and the full cards. Each contains a 120 × 116 emblem. Full tooltips are shown at native size when space allows. Cards without a captured sheet show blank paper instead of artwork. Scalable frames preserve the original corners and stretch the connecting rails. Matched inventory symbols use native PNGs. The card footers retain the original PNGs. Typography, interactive buttons and the mobile layout are recreated in HTML and CSS. The background uses a CSS gradient. The wordmark, emblem, Canto symbols, coin, paper and several UI frames come from the contributed game assets. Original game artwork belongs to its respective creators.

The site uses Source Sans 3, Source Serif 4, Noto Sans CJK JP Bold lettering, hand-coded SVGs, Lucide and React Icons. Weapon silhouettes and gem facets are resolution-independent SVGs. Katana and Grimoire follow the supplied Temper/Manual silhouettes; Fist reuses an existing traced Velura outline. Run `node scripts/weapon-art.cjs` with ImageMagick to regenerate and fit weapon SVGs, and `node scripts/gem-art.mjs` to regenerate gem SVGs without rasterization. Share preview generation (`scripts/preview-art.cjs`) still uses the optional @napi-rs/canvas package. The portable HTML and `dist/LICENSES.txt` include font and library notices.

The Builder and Wiki apply two scalable masks to the original screenshots. `public/art/remnant-frame.svg` follows the corner clasps, side brackets and lower seal. `public/art/remnant-torii.svg` follows the curved roof and pillars on Steel Tempest. The outer element in `CardFace` casts a colored CSS glow around the visible frame. The offline build embeds both masks.

### Outfit previews

The outfit picker displays the bundled catalogue in `src/data/outfit-sprites.json`. To prepare new previews, run `node scripts/outfits.mjs screenshots output` on lossless Kuroe screenshots. Check each name before updating the catalogue. Use only assets you have permission to publish.

### Game artwork

Run `node scripts/roextract.mjs <image-directory> [terrain.png] [islands.png]` from the repository root with ImageMagick installed. The import uses only the matched filenames in `scripts/roextract.json`. Keep the original cache outside the project. Run this step after rebuilding screenshot assets. The map PNGs are optional lossless exports. The viewer uses WebP tiles, loading detailed terrain near the viewport as the visitor zooms. The four blank cells beyond the coastline stay transparent. Regenerate the social image data with `node scripts/preview-art.cjs` using the optional canvas dependency.

### Map and forge sources

The map stores marker centers in 4700 × 4250 terrain pixels and transforms them into viewer coordinates in `src/data/atlas.js`. Use in-game icons identified by name. Keep personal markers and player arrows out of the data. Run `node scripts/atlas.cjs <journal-directory> <capture-directory>` to rebuild the portrait assets from the original Journal export and the numbered map uploads (1.png through 43.png). Kaede and Itomaki use class symbols until full portraits are available.

Run `node scripts/weapon-previews.mjs <capture-folder>` to rebuild the lossless crafting strip. The nine Kuroe frames are taken from the same position on the weapon crafting screens (k29, k31, k32, k34, k35 and k37 through k40), along with Bone Maws at Tetsugen (t5.png). The script checks every pixel against the source captures.

Run `node scripts/materials.mjs <capture-folder>` with k01, k29, k31 and k37 in PNG format (Court General, Raiun, Jian Han and Kurogane). Kuroe’s Diamond image was blank. Run `node scripts/preview-art.cjs` again after changing artwork for social previews.

## Local research integration · 21 Dec 2026

Kiba now has Kanetsugu’s confirmed crafting recipe: 10 damage, 26 posture damage, 380 sen, 5 Steel Ore, 2 Gold Ore, 4 Coal and 2 Scorpion Stinger. Existing community and inventory readings remain separate. No new artwork was generated or copied from private research into this checkout.

Windstep has its documented tree bonuses and three partially documented card names. Duskbinders now has a confirmed in-game tooltip; see the 22 Dec integration below. Historical patches, inventory examples and unconfirmed reports appear as dated notes, never as automatic permanent modifiers. Broken Tsuba... and Lantern of the... preserve their truncated names and documented Bindings; their rolls remain manual. Riptide Binding is independent of the Zora racial ability. Weeping Grove stays uncharted.

Onyx 22%, Tatsunami Mythic, Venomous 25%, all existing IDs, legacy saves, dual hands and the non-blocking 40-card reference remain intact. Available card rows add directly; Selected card rows remove directly. Hover/focus previews and Wiki details remain available. Awake/Dormant and the minus button retain their separate actions.

Source messages, research images and private evidence identifiers remain outside the application. This describes the original local integration; subsequent publication is tracked through Sites.


## In-game captures and patch integration · 22 Dec 2026

The Wiki uses a responsive talent grid with existing icons, rarity, requirements, effects and bonuses. Selected Builder rows still remove directly. New captures document Duskbinders, Ruyi Jingu Bang, both Black Puppet outfits, Amethyst, Malachite, Borrowed Strength and several accessory copies. New Hollow Vessel offers preserve the previous inventory stats and cooldowns. Full offer captures remain in the private local evidence package; transcriptions appear in Details. The two Black Puppet variants use separate transparent 198 × 198 crops from the supplied crafting screenshots. Their original pixels and bare/gloved hands are preserved. Regenerate with `node scripts/puppet-crops.mjs <original-folder>`; keep full screenshots in the local evidence package.

Later patches remove weapon attribute requirements while retaining Canto, reclassify Wukari/Enkari as Legendary without a known roll rate, revise spells and Mushin, add Onmyoji skills/Twofold Rite, and document Foundry Nine layer 3, Luck, Echo Orb and Overclock changes. Earlier Lineages odds remain a historical reference. Conditional effects and item rolls do not become automatic permanent bonuses.

Latest supplied offers add Deep Rest, Boss Breaker and Long Lungs (155 cards total). Only visible effects are transcribed; individual thresholds and permanent bonuses remain unconfirmed. Existing inventory data and cooldowns are retained.
