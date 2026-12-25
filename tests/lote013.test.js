import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, weapons, races, outfits, trees, sanitize, serialize, deserialize, stats, requirement } from '../src/model.js'
import { equipmentStats, gearItem, gearItems, gearRarities, gearSlots, wornChange } from '../src/gear.js'
import { gearAliases } from '../src/data/equipment.js'
import { evidenceNotes } from '../src/researchNotes.js'
import { equipmentGuide } from '../src/wikiFilters.js'
import { wikiEntry, wikiSlug } from '../src/wikiLinks.js'
import { weaponDamage } from '../src/weapons.js'
import { fieldGuide } from '../src/data/fieldNotes.js'

const card = name => cards.find(c => c.name === name)
const weapon = name => weapons.find(w => w.name === name)

test('Names that were cut short load under the full name with their rolls, and old Wiki links still open', () => {
  const slots = { 'Golden Straw...': 'Head', 'Crimson...': 'Torso', 'Broken Tsuba...': 'Charm 1', 'Lantern of the...': 'Charm 2' }
  assert.deepEqual(Object.keys(slots).sort(), Object.keys(gearAliases).sort())
  for (const [old, slot] of Object.entries(slots)) {
    const saved = slot === 'Head'
      ? { accessory: old, rolls: { Head: { item: old, rarity: 'Uncommon', stats: { health: 4 } } } }
      : { custom: { [slot]: old }, rolls: { [slot]: { item: old, rarity: 'Rare', stats: { health: 4 } } } }
    const plan = sanitize(saved)
    const item = gearItem(plan, slot)
    assert.equal(item.name, gearAliases[old])
    assert.equal(item.stats.health, 4)
    assert.ok(gearItems(slot).some(x => x.name === item.name))
    assert.deepEqual(deserialize(serialize(plan)), plan)
    assert.equal(wikiEntry(equipmentGuide, { key: 'equipment', slug: wikiSlug(old) }).name, gearAliases[old])
  }
  assert.equal(sanitize({ custom: { Arms: "Archer's..." } }).custom.Arms, "Archer's...")
})

test('Unique copies survive saving, and the sheet keeps nine worn slots and three Charms', () => {
  assert.ok(gearRarities.includes('Unique'))
  assert.equal(gearSlots.length, 12)
  const base = sanitize({})
  const plan = sanitize({ ...base, ...wornChange(base, 'Arms', 'Some Unique', 'Unique') })
  assert.equal(gearItem(plan, 'Arms').rarity, 'Unique')
  assert.deepEqual(deserialize(serialize(plan)), plan)
})

test('Paths follow their class, and the reworked Steel Tempest drops the old numbers', () => {
  assert.match(card('Steel Tempest').description, /three delayed cuts deal 0\.5.*blocked.*half.*3 second/)
  assert.doesNotMatch(card('Steel Tempest').handText, /0\.75|Every second/)
  const ashina = sanitize({ className: 'Ashina', xpLevel: 20 })
  for (const name of ['Thunderflurry', 'Mortal Empowerment', 'Feed the Flame', 'Clear Sky']) assert.equal(requirement(ashina, card(name)), '')
  assert.match(requirement(ashina, card('Drawn In')), /Three Flowers Gather At the Summit/)
  assert.equal(trees['Three Flowers'].className, 'Three Flowers Gather At the Summit')
})

test('New sheets add only their printed footer, and conditional effects stay out of totals', () => {
  const base = sanitize({ className: 'Shinobi', xpLevel: 20, points: { Breath: 15 } })
  const footers = { 'Quiet Kill': ['pulse', 5], 'Hook and Line': ['health', 4], 'Feather Rain': ['posture', 4], 'Still Water': ['health', 4] }
  for (const [name, [key, value]] of Object.entries(footers)) {
    const before = stats(base), after = stats(sanitize({ ...base, cards: [name] }))
    assert.deepEqual(after, { ...before, [key]: before[key] + value }, name)
  }
  const swim = sanitize({ xpLevel: 20 })
  assert.equal(stats(sanitize({ ...swim, cards: ['Leviathan'] })).posture, stats(swim).posture + 5)
  for (const name of ['Iron Meridians', 'Pure, Unbridled Insanity', 'Trophy Hall', 'Iaijutsu', 'Opening Cut'])
    assert.deepEqual(stats(sanitize({ ...swim, cards: [name] })), stats(swim), name)
})

test('Announced names explain what is missing instead of guessing an effect', () => {
  for (const name of ['Cutting Intent', 'Borrowed Light', 'Biting Steel', 'Third Spark', "Forager's Tongue", 'Iron Will', 'Follow Through']) {
    assert.equal(card(name).description, null)
    assert.ok(evidenceNotes('cards', name).length, name)
  }
})

test('New weapons use recorded readings and never a board value', () => {
  assert.deepEqual([weapon('Benizakura').critical, weapon('Benizakura').posture, weaponDamage(weapon('Benizakura'))], [13.6, 19.5, 7.6])
  assert.equal(weapon('Benizakura').rarity, 'Mythic')
  assert.equal(weaponDamage(weapon('Seiryu Yari')), 11)
  assert.equal(weapon('Seiryu Yari').damage, 5)
  for (const name of ['Christmas Sword', 'Christmas Greatsword', 'Christmas Shakujo', 'Ninth Thorn']) assert.equal(weaponDamage(weapon(name)), null)
  assert.equal(weapons.filter(w => w.rarity === 'Unique').length, 8)
  assert.equal(new Set(weapons.map(w => w.name)).size, weapons.length)
  for (const { name } of weapons) assert.equal(sanitize({ weapon: name }).weapon, name)
})

test('Christmas gear, relics and Zenari keep unknowns blank', () => {
  const empty = equipmentStats(sanitize({}))
  for (const [slot, name] of [['Head', 'Santa Hat'], ['Head', 'Ronin Strawhat'], ['Charm 1', 'Severed Oath'], ['Charm 1', "Ferryman's Six..."]])
    assert.deepEqual(equipmentStats(sanitize(slot === 'Head' ? { accessory: name } : { custom: { [slot]: name } })), empty, name)
  const zenari = races.find(r => r.name === 'Zenari')
  assert.deepEqual([zenari.chance, zenari.lineageRarity], [null, null])
  assert.equal(equipmentStats(sanitize({ outfit: 'Pale Knight' })).postureDamage, 0)
  assert.equal(equipmentStats(sanitize({ outfit: 'Thunderhead Stole' })).stormResistance, 23.1)
  assert.equal(outfits.find(o => o.name === 'Ember Oath').crafting, null)
})

test('The Field Guide keeps one entry per name and dates the board digest', () => {
  assert.equal(new Set(fieldGuide.map(x => wikiSlug(x.name))).size, fieldGuide.length)
  for (const item of fieldGuide) assert.ok(item.topic && item.description && Array.isArray(item.tips), item.name)
  assert.match(fieldGuide.find(x => x.name === 'Brewing').tips.at(-1), /19 Dec 2026/)
})
