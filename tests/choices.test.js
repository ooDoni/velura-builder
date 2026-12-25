import test from 'node:test'
import assert from 'node:assert/strict'
import { classes, races, weapons, outfits } from '../src/model.js'
import { choiceGroups, filterGroups, menuPosition } from '../src/choices.js'

const rows = groups => groups.flatMap(g => g.options)

test('Race menus keep exact odds, preserve names and avoid guessing missing rarities', () => {
  const groups = choiceGroups(races, 'lineageRarity')
  assert.deepEqual(groups.map(g => [g.name, g.options.length]), [
    ['Common', 5], ['Rare', 3], ['Legendary', 5], ['Unlisted', 2],
  ])
  assert.deepEqual(groups.map(g => g.note), ['93.8% recorded', '4.4% recorded', '1.6% recorded', ''])
  assert.deepEqual(new Set(rows(groups).map(o => o.key)), new Set(races.map(r => r.name)))
  assert.equal(rows(groups)[0].odds, '25.6%')
  assert.equal(rows(filterGroups(groups, 'shizhi'))[0].text, 'Shízhī-hǔ')
  assert.equal(rows(filterGroups(groups, '0.4%')).length, 4)
  assert.equal(rows(filterGroups(groups, '  LEgendary  ')).length, 5)
  for (const row of groups.at(-1).options) {
    assert.ok(!row.tone && !row.odds)
  }
})

test('Class tiers have Canto notes, including restricted second choices', () => {
  const groups = choiceGroups(classes, 'tier')
  assert.deepEqual(groups.map(g => [g.tone, g.note]), [
    ['Base', 'Canto 1'], ['Super', 'Canto 10'], ['Ultra', 'Canto 15'],
  ])
  assert.equal(rows(groups).length, 35)
  const second = classes.filter(c => c.tier === 'Super' && c.name !== 'Shinobi')
  assert.deepEqual(rows(choiceGroups(second, 'tier')).map(o => o.key), second.map(c => c.name))
  assert.ok(rows(filterGroups(groups, 'canto 15')).every(o => o.tone === 'Ultra'))
  assert.deepEqual(filterGroups(groups, 'zzzzz'), [])
})

test('Weapons use type icons and documented rank only, and outfit groups preserve all items', () => {
  const groups = choiceGroups(weapons, 'type')
  const weapon = name => rows(groups).find(o => o.key === name)
  assert.equal(weapon('Hairui').badge, 'Legendary')
  assert.equal(weapon('Kokuryu').tone, 'Rare')
  assert.equal(weapon('Recurve Bow').badge, 'Uncommon')
  assert.equal(weapon('Aoba').badge, '')
  assert.ok(rows(filterGroups(groups, 'Jian')).some(o => o.key === 'Tatsunami' && o.badge === 'Mythic'))
  assert.deepEqual(new Set(rows(groups).map(o => o.key)), new Set(weapons.map(w => w.name)))
  assert.ok(groups.every(g => g.options.every(o => o.weapon === g.name)))
  const armor = choiceGroups(outfits, 'rarity')
  assert.equal(rows(armor).length, outfits.length)
  assert.ok(armor.every(g => g.options.every(o => (o.tone || 'Unlisted') === g.name)))
})

test('Plain filters and user labels keep their keys, including shared group names', () => {
  const items = [ { name:'a', label:'One', group:'Tools' }, { name:'b', label:'Two', group:'Other' },
    { name:'c', label:'Three', group:'Tools' } ]
  assert.deepEqual(rows(choiceGroups(items, 'group')).map(o => o.key), ['a','c','b'])
  assert.equal(rows(filterGroups(choiceGroups(items), 'Three'))[0].key, 'c')
  assert.equal(rows(choiceGroups(['Vitality']))[0].text, 'Vitality')
})

test('Menus fit at either viewport edge and above a software keyboard', () => {
  const field = { left: 540, top: 320, bottom: 345, width: 177 }
  const below = menuPosition(field, { width: 1440, height: 980 }, 286)
  assert.equal(below.top, 350)
  assert.equal(below.left, field.left)
  const above = menuPosition(field, { width: 320, height: 390 }, 286)
  assert.equal(above.top, 315)
  assert.equal(above.transform, 'translateY(-100%)')
  assert.ok(above.left + above.width <= 310 && above.top - above.maxHeight >= 10)
  const narrow = menuPosition(field, { width: 282, height: 238, offsetTop: 207 }, 286)
  assert.equal(narrow.left, 10)
  assert.equal(narrow.top, 217)
  assert.equal(narrow.width, 262)
  assert.equal(narrow.maxHeight, 218)
})
