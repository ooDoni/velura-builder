import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, classes, enchantments, outfits, races, weapons } from '../src/model.js'
import { reckoning } from '../src/data/fieldNotes.js'
import { match } from '../src/choices.js'
import { equipmentGuide, wikiGroups, matchesFilters, wikiSearchTerms } from '../src/wikiFilters.js'

const chapters = {
  cards, race: races, className: classes, weapon: weapons, outfit: outfits,
  equipment: equipmentGuide, enchantment: enchantments, reckoning,
}

function names(chapter, selected) {
  const items = chapters[chapter]
  const groups = wikiGroups(chapter, items)
  return items.filter(item => matchesFilters(item, groups, selected)).map(item => item.name)
}

test('Wiki combines alternatives in a row with constraints from the other rows', () => {
  const criteria = { rarity: ['Vivid'], attribute: ['Vitality'], bonus: ['health'] }
  assert.deepEqual(names('cards', criteria), ['Lionheart', 'Pack Breaker'])
  assert.deepEqual(names('cards', { ...criteria, rarity: ['Vivid', 'Common'] }), ['Old Foes', 'Lionheart', 'Keen Eye', 'Skinner', 'Thick Hide', 'Field Notes', 'Pack Breaker'])
  assert.deepEqual(names('cards', { ...criteria, bonus: ['health', 'postureDamage'] }), ['Giant Slayer', 'Lionheart', 'Pack Breaker'])
  assert.deepEqual(names('cards', { ...criteria, tree: ['Warmonger'] }), [])
  assert.deepEqual(names('cards', { ...criteria, rarity: [], tree: ['Beastslayer'] }), ['Old Foes', 'Lionheart', 'Keen Eye', 'Skinner', 'Thick Hide', 'Field Notes', 'Pack Breaker'])
})

test('Wiki keeps the gold card tier, the alternate hand rarity, and searchable stat names', () => {
  assert.deepEqual(names('cards', { rarity: ['Indelible'], attribute: ['Sinew'] }), ['Warlord', 'Perfect Form', 'Stillwater', 'Thousand Cuts', 'Saltwater', 'Immovable', 'Red Mist', 'Iaijutsu'])
  for (const rarity of ['Vivid', 'Rare']) {
    assert.ok(names('cards', { rarity: [rarity], tree: ['Kazekiri'] }).includes('Tailwind'))
    assert.ok(names('cards', { rarity: [rarity], tree: ['Warmonger'] }).includes('Concussion'))
    assert.ok(names('cards', { rarity: [rarity], tree: ['Warmonger'] }).includes('Relentless'))
    assert.ok(names('cards', { rarity: [rarity], tree: ['Hunter'] }).includes("Tracker's Eye"))
  }
  assert.deepEqual(names('cards', { rarity: ['Rare'], tree: ['Way of Tomoe'] }),
    ['Blade and Bow', 'Steady Volley', 'Single Stroke', 'Charged Air', 'Earthbound'])
  const terms = name => wikiSearchTerms(cards.find(item => item.name === name), 'cards')
  assert.ok(match('legendary', ...terms('Warlord')))
  assert.ok(match('Health', ...terms('Lionheart')))
  assert.ok(match('HP', ...terms('Lionheart')))
})

test('Wiki finds the Tanto offers by category and preserves both rarities on inspected cards', () => {
  for (const rarity of ['Rare', 'Vivid']) {
    assert.deepEqual(names('cards', { category: ['Tanto'], rarity: [rarity] }), ['Close Shave', 'Pinning Strike'])
    assert.ok(names('cards', { tree: ['Steadfast'], rarity: [rarity] }).includes('Tempered Guard'))
    assert.ok(names('cards', { tree: ['Beastslayer'], rarity: [rarity] }).includes('Hamstring'))
  }
  assert.deepEqual(names('cards', { category: ['Tanto'], rarity: ['Common'] }), ['Close Quarters'])
  assert.ok(names('cards', { tree: ['Warmonger'], rarity: ['Legendary'] }).includes('Red Mist'))
})

test('Wiki separates the Rare Ashina offer from the Legendary offers', () => {
  const tree = ['Ashina']
  assert.deepEqual(names('cards', { tree, rarity: ['Rare'] }), ['Mind on One'])
  assert.deepEqual(names('cards', { tree, rarity: ['Legendary'] }),
    ['One Stroke, Twice', 'Lightning Reversal', 'Sakura Rain', 'Falling Thunder', 'Clear Sky', 'Held Breath'])
  assert.ok(names('cards', { tree: ['Steadfast'], rarity: ['Rare'] }).includes('Broken Rhythm'))
})

test('Wiki separates the Ultra Paths from six legendary Wind Dancer offers', () => {
  const tree = ['Wind Dancer']
  assert.deepEqual(names('cards', { tree, rarity: ['Path'] }), ['Steel Tempest', 'Unbroken Wind'])
  assert.deepEqual(names('cards', { category: ['Ultra Path'] }),
    ['Steel Tempest', 'Unbroken Wind', 'Surpassing Radiance', 'Pure, Unbridled Insanity', 'Cutting Intent'])
  assert.deepEqual(names('cards', { category: ['Super Path'] }), ['Thunderflurry', 'Mortal Empowerment', 'Iron Meridians'])
  assert.equal(names('cards', { tree, rarity: ['Legendary'] }).length, 6)
  assert.equal(names('cards', { tree, rarity: ['Indelible'] }).length, 6)
  assert.deepEqual(names('cards', { tree, bonus: ['health'] }), ['Divine Gale'])
})

test('Wiki filters adapt to the equipment, gem and lineage catalogues', () => {
  assert.deepEqual(names('weapon', { rarity: ['Legendary'], type: ['Katana', 'Odachi'] }), ['Hairui', 'Kaimon', 'Ninth Horizon', 'Ninth Mirage', 'Ninth Requiem'])
  assert.deepEqual(names('weapon', { rarity: ['Mythic'], type: ['Odachi'] }), ['Raiun'])
  assert.ok(names('outfit', { rarity: ['Rare'], bonus: ['health'] }).includes('Rust Robe'))
  assert.deepEqual(names('race', { rarity: ['Unlisted'] }), ['Zenari', 'Iwaru'])
  assert.ok(names('enchantment', { rarity: ['Common'], type: ['Gem'] }).includes('Ruby'))
})

test('Beast Hunter is searchable by its passive and its Mythic Gun filters', () => {
  const gun = weapons.find(item => item.name === 'Beast Hunter')
  assert.ok(names('weapon', { rarity: ['Mythic'], type: ['Gun'] }).includes(gun.name))
  assert.ok(match('Relentless Hunt', ...wikiSearchTerms(gun, 'weapon')))
  assert.ok(match("Warlord's Chest", ...wikiSearchTerms(gun, 'weapon')))
})

test('Tatsunami is discoverable by family, tooltip type and inspected binding', () => {
  for (const type of ['Jian', 'Katana']) {
    assert.deepEqual(names('weapon', { rarity: ['Mythic'], type: [type] }), type === 'Jian' ? ['Tatsunami'] : ['Tatsunami', 'Dragoncrest'])
  }
  const sword = weapons.find(item => item.name === 'Tatsunami')
  for (const text of ['Onyx Tatsunami', 'glass sword', 'Martial Pinnacle']) {
    assert.ok(match(text, ...wikiSearchTerms(sword, 'weapon')))
  }
})

test('every filter option has results and leaving all rows empty preserves each chapter', () => {
  for (const [chapter, items] of Object.entries(chapters)) {
    const groups = wikiGroups(chapter, items)
    assert.ok(groups.length)
    assert.equal(names(chapter, {}).length, items.length)
    for (const { id, options } of groups) {
      assert.equal(new Set(options.map(o => o.value)).size, options.length)
      for (const { value } of options) {
        assert.ok(names(chapter, { [id]: [value] }).length, chapter + ' ' + value)
      }
    }
  }
})

test('Equipment describes the bonuses themselves and separates flat affinities from resistances', () => {
  assert.deepEqual(names('equipment', { type: ['Affinity'], unit: ['Flat value'] }), ['Heat Affinity', 'Storm Affinity'])
  assert.ok(names('equipment', { type: ['Resistance'], unit: ['Percentage'] }).includes('Heat Resistance'))
  assert.match(equipmentGuide.find(item => item.name === 'Heat Affinity').description, /burns hurt less/)
  for (const item of equipmentGuide) assert.ok(item.description)
})

test('Wiki connects Bindings with accessories and keeps unknown sources separate', () => {
  const items = names('equipment', { type: ['Binding'] })
  assert.equal(items.length, 14)
  const item = equipmentGuide.find(item => item.name === 'Gatewarden Lamellar')
  assert.ok(match('Hold the Line', ...wikiSearchTerms(item, 'equipment')))
  assert.equal(equipmentGuide.find(item => item.effect === 'Venomous').name, 'Venomous')
  assert.deepEqual(names('equipment', { type: ['Set bonus'] }), ['Stormwake Crown', 'Ashina Do'])
})
