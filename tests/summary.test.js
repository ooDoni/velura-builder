import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deserialize, empty, sanitize, serialize, showcase, statLabels, stats } from '../src/model.js'
import { summaryAttributes, summaryStats } from '../src/summary.js'

const sheet = build => Object.fromEntries(
  summaryStats(build).groups.flatMap(({ stats }) => stats.map(stat => [stat.key, stat])),
)

test('Northern Crags starter readings include the outfit once and drop it on swap', () => {
  const blank = sheet(empty)
  assert.equal(blank.health.maximum, 125)
  assert.match(blank.health.label, /estimated/)
  assert.equal(blank.posture.maximum, 0)
  assert.equal(blank.blood.maximum, 100)
  assert.equal(blank.pulse.maximum, 80)
  for (const race of ['Zora','Wukari','Enkari']) {
    const start = sheet(sanitize({ race, outfit: 'Crag Furs' }))
    assert.equal(start.health.maximum, 135)
    assert.equal(start.coldResistance.bonus, 32.4)
    assert.equal(start.fallResistance.bonus, 10)
    assert.equal(start.health.sources.length, 1)
  }
  const river = sheet(sanitize({ outfit: 'Reed Cloth' }))
  assert.equal(river.health.maximum, 135)
  assert.equal(river.stormResistance.bonus, 16.7)
  assert.equal(river.coldResistance.bonus, 0)
  assert.equal(river.reduction.bonus, 0)
})

test('Rui at auto Canto 15 has each Warmonger card and threshold listed separately', () => {
  const plan = sanitize({ firstName: 'Rui', race: 'Shízhī-hǔ', points: { Sinew: 75, Vitality: 75 },
    cards: ['Anger', 'Measured Strikes', 'Dread', 'Relentless', 'Warlord', 'Concussion', 'Red Mist'] })
  const result = sheet(plan)
  assert.equal(plan.canto, 15)
  assert.equal(result.health.maximum, 185)
  assert.deepEqual(result.health.sources, [{ kind: 'Canto', name: '15 × 4', value: 60 }])
  assert.equal(result.posture.maximum, 12)
  assert.deepEqual(result.posture.sources.map(s => [s.name,s.value]), [
    ['Measured Strikes', 3], ['Dread', 4], ['Relentless', 5],
  ])
  assert.deepEqual(result.damage.sources, [{ kind: 'Warmonger', name: '3 cards', value: 3 }])
  assert.deepEqual(result.postureDamage.sources, [{ kind: 'Warmonger', name: '5 cards', value: 5 }])
  const five = sanitize({ ...plan, dormant: ['Relentless', 'Concussion'] })
  assert.deepEqual(sheet(five).postureDamage.sources, result.postureDamage.sources)
  const reduced = sheet(sanitize({ ...five, dormant: [...five.dormant, 'Red Mist'] }))
  assert.equal(reduced.posture.maximum, 7)
  assert.deepEqual(reduced.postureDamage.sources, [])
  assert.equal(reduced.damage.bonus, 3)
})

test('Same-name charms are shown individually with slot, edited roll and signs', () => {
  const build = sanitize({
    race: 'Onari', outfit: 'Reed Cloth',
    custom: { 'Charm 1': 'Jewel', 'Charm 2': 'Jewel' },
    rolls: { 'Charm 1': { stats: { health: 3.1 } }, 'Charm 2': { stats: { health: -1.2 } } },
  })
  const {health} = sheet(build)
  assert.equal(health.maximum, 146.9)
  assert.deepEqual(health.sources.map(s => s.kind), ['Race','Outfit','Charm 1','Charm 2'])
  assert.equal(stats(build).health, 21.9)
})

test('All stats are present once and sources add up even for a full reference build', () => {
  for (const build of [empty, showcase, sanitize({ ...showcase, outfit: 'Court General', race: 'Auren' })]) {
    const rows = summaryStats(build).groups.flatMap(g => g.stats)
    assert.deepEqual(rows.map(s => s.key).sort(), Object.keys(statLabels).sort())
    for (const row of rows) {
      const sum = row.sources.reduce((sum,s) => sum + s.value, 0)
      assert.ok(Math.abs(sum - row.bonus) < 1e-9, row.key)
      if (row.pool) assert.ok(Math.abs(row.maximum - row.base - sum) < 1e-9)
      else assert.equal(row.maximum, null)
    }
  }
})

test('Changing base stats is per build and survives saved links, including an explicit zero', () => {
  const build = sanitize({baseStats: {health:135, posture:50, blood:0, pulse:88.2, damage:350}, race:'Auren'})
  const copy = deserialize(serialize(build))
  assert.deepEqual(copy.baseStats, {health:135, posture:50, blood:0, pulse:88.2})
  assert.equal(sheet(copy).posture.maximum, 60)
  assert.equal(sheet(copy).blood.maximum, 0)
  assert.equal(sheet(copy).health.label, 'Custom base')
  assert.equal(sheet(empty).posture.maximum, 0)
  assert.deepEqual(sanitize({baseStats:{health:-1, posture:NaN, blood:{}, pulse:1e9}}).baseStats, {})
})

test('Racial attributes keep Codex allocation separate from innate points', () => {
  for (const race of ['Auren', 'Wukari', 'Enkari', 'Zora']) {
    const build = sanitize({race, points:{Breath:25}})
    for (const row of summaryAttributes(build)) {
      const extra = race === 'Auren' || (row.name === 'Breath' && race !== 'Zora') ? 5 : 0
      assert.equal(row.effective, build.points[row.name] + extra)
      assert.equal(row.assigned, build.points[row.name])
    }
    assert.equal(build.canto,2)
  }
})
