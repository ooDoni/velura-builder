import test from 'node:test'
import assert from 'node:assert/strict'
import { deserialize, races, racial, sanitize, serialize, stats } from '../src/model.js'
import { lineages } from '../src/data/world.js'

const traits = (race) => racial.filter((entry) => entry.tree === race && !entry.trelloOnly)
const description = (race, name) => traits(race).find((entry) => entry.name === name).description

test('The 22 Dec 2026 revision assigns all roll odds to twelve races', () => {
  const odds = {
    Common: { Auren: 25.6, Verdan: 21.3, Kokori: 19.9, Zora: 14.2, Elorin: 12.8 },
    Rare: { Scalen: 2.1, Navari: 1.6, Mazari: 0.7 },
    Legendary: { Onari: 0.4, Wukari: 0.4, 'Shízhī-hǔ': 0.4, Noctari: 0.4 },
  }
  assert.equal(lineages.length, 12)
  const tenths = {}
  for (const { name, chance, lineageRarity } of lineages) {
    assert.equal(chance, odds[lineageRarity][name])
    tenths[lineageRarity] = (tenths[lineageRarity] || 0) + Math.round(chance * 10)
  }
  assert.deepEqual(tenths, { Common: 938, Rare: 44, Legendary: 16 })
})

test('Iwaru, Zenari and the former Enkari name remain available without joining the roll pool', () => {
  const extra = races.filter((race) => !lineages.some(item => item.name === race.name))
  assert.deepEqual(extra.map((race) => race.name).sort(), ['Enkari', 'Iwaru', 'Zenari'])
  for (const race of extra) {
    assert.equal(race.chance, null)
    assert.equal(race.lineageRarity, race.name === 'Enkari' ? 'Legendary' : null)
  }
  for (const { name } of races) assert.equal(deserialize(serialize({ race: name })).race, name)
})

test('Wukari and Enkari keep their own trials', () => {
  assert.equal(traits('Wukari').length, 8) // Birth trait and seven progression entries.
  assert.equal(description('Wukari', 'Born with · Wukari'), '+5 Breath.')
  assert.match(description('Wukari', 'Fiery Golden Eyes'), /10 parries.*burn/)
  assert.match(description('Wukari', 'Stone-born'), /12 days/)
  assert.match(description('Wukari', 'Great Sage'), /Canto 13.*6 different shrines/)
  assert.match(description('Enkari', 'Great Sage'), /4,000 studs/)
  assert.match(description('Wukari', 'Equal to Heaven'), /Sword Monkey.*Great Sage/)
  assert.match(description('Wukari', "Swallow's Ambush"), /150 enemies.*2 charges.*2 seconds.*guard/)
})

test('Onari keep eight progression entries and distinguish the two reports for the final trial', () => {
  assert.equal(traits('Onari').length, 9) // Includes the birth trait.
  assert.match(description('Onari', 'Horned'), /Canto 8.*150 enemies.*20,000.*1\.2 seconds/)
  const finalTrial = description('Onari', 'Forged in Strife')
  assert.match(finalTrial, /Canto 17.*50,000.*400 enemies/)
  assert.match(finalTrial, /last level.*12,500.*200 enemies/)
  assert.match(finalTrial, /1\.6 seconds.*15%.*10 enemies.*\+1 max health.*\+20/)
})

test('Canto alone grants no conditional Onari bonuses', () => {
  const plan = sanitize({ xpLevel: 20 })
  const baseline = stats(plan)
  assert.deepEqual(stats({ ...plan, race: 'Onari' }), { ...baseline, health: baseline.health + 10 })
})
