import test from 'node:test'
import assert from 'node:assert/strict'
import { weapons } from '../src/model.js'
import { sortWeapons, weaponColumns, weaponReading } from '../src/weapons.js'
import { wikiGroups, matchesFilters } from '../src/wikiFilters.js'

test('every weapon column sorts across types without changing the default order', () => {
  const items = Object.freeze([
    { name: 'Z', type: 'Dagger', craftDamage: 3, critical: 10, posture: 2 },
    { name: 'A', type: 'Katana' },
    { name: 'Jian', type: 'Straight Sword', craftDamage: 4.5, critical: 9, posture: 20 },
  ])
  const expected = {
    name: ['A', 'Jian', 'Z'],
    damage: ['Z', 'Jian', 'A'],
    critical: ['Jian', 'Z', 'A'],
    posture: ['Z', 'Jian', 'A'],
  }
  assert.deepEqual(weaponColumns.map(c => c.key), Object.keys(expected))
  for (const { key } of weaponColumns) {
    const names = direction => sortWeapons(items, { key, direction }).map(w => w.name)
    const [first, second, last] = expected[key]
    assert.deepEqual(names('ascending'), expected[key])
    assert.deepEqual(names('descending'), key === 'name' ? [last, second, first] : [second, first, last])
  }
  assert.equal(sortWeapons(items, null), items)
})

test('multiple weapon types combine with rarity and keep their selection when sorted', () => {
  const groups = wikiGroups('weapon', weapons)
  const filters = { type: ['Katana', 'Dagger'], rarity: ['Legendary'] }
  const matched = weapons.filter(w => matchesFilters(w, groups, filters))
  const ordered = sortWeapons(matched, { key: 'damage', direction: 'descending' })
  assert.deepEqual(ordered.map(w => w.name), ['Ninth Requiem', 'Ninth Mirage', 'Hairui', 'Kaimon', "Veyra's Blade"])
})

test('Recorded in-game damage appears in the table, with unknown readings last', () => {
  const data = [
    ['Jian', 10.2, 12, 20, 'Inventory'],
    ["Wolf's Tanto", 6, 12, 18, 'Inventory'],
    ['Iron Caestus', 5.5, 9, 24, 'Inventory'],
    ['Kurogane', 10, 12, 22.5, 'Kuroe'],
    ['Beast Hunter', 7.3, 12, 20, 'Inventory'],
    ['Raiun', 11.8, 13, 24, 'Kuroe'],
    ['Tatsunami', 10.6, 15, 24, 'Inventory'],
    ['Jian Han', 10.2, 11, 23, 'Kuroe'],
    ['Nagigama', 10.5, null, 26, 'Kuroe'],
    ['Bone Maws', 6, 10, 26, 'Tetsugen'],
    ['Rust Cleaver', null, null, null, null],
  ]
  const items = data.map(([name, damage, critical, posture, source]) => {
    const item = weapons.find(w => w.name === name)
    assert.deepEqual(weaponReading(item), { damage, source }, name)
    assert.deepEqual([item.critical, item.posture], [critical, posture], name)
    return item
  })
  const rows = sortWeapons(items, { key: 'damage', direction: 'descending' })
  assert.deepEqual(rows.map(w => weaponReading(w).damage), [11.8, 10.6, 10.5, 10.2, 10.2, 10, 7.3, 6, 6, 5.5, null])
  assert.equal(items[0].damage, 4.5)
  assert.equal(items[2].damage, 6)
  assert.equal(items[3].rarity, 'Common')
  assert.equal(items[3].otherSample.postureDamageBonus, 11)
  assert.equal(items[4].inventorySample.damageBonus, 10)
  assert.deepEqual([items[5].type, items[5].rarity, items[5].inventorySample.damageBonus], ['Odachi', 'Mythic', 3])
  assert.equal(items[5].craftRarity, 'Legendary')
})
