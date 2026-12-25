import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classes, sanitize, serialize, deserialize, racial, requirement, cards } from '../src/model.js'
import { classLevel } from '../src/choices.js'
import { classPlan, classFields, changeClass, wikiClassAction } from '../src/classPlan.js'
import { fieldGuide, uncharted } from '../src/data/fieldNotes.js'
import { places } from '../src/data/atlas.js'
import { matchesFilters, wikiGroups } from '../src/wikiFilters.js'

const heart = 'Heart Path'
const pinnacle = 'Martial Pinnacle'
const flowers = 'Three Flowers Gather At the Summit'
const get = name => classes.find(c => c.name === name)
const build = (className, secondClass, extraClass) => sanitize({ className, secondClass, extraClass, xpLevel: 15 })
function wiki(plan, name) {
  const { key, value, reason } = wikiClassAction(plan, get(name))
  assert.ok(!reason, reason)
  return sanitize({ ...plan, ...changeClass(plan, key, value) })
}

test('Heart Path is a Super and shares its slot in either order', () => {
  assert.equal(get(heart).tier, 'Super')
  assert.equal(classLevel(get(heart)), 10)
  assert.match(places.find(p => p.skill === heart).note, /Canto 10/)
  for (const pair of [[heart, pinnacle], [pinnacle, heart]]) {
    const plan = build(...pair)
    assert.ok(classPlan(plan).paired)
    assert.ok(!classPlan(plan).double && !classPlan(plan).ultraGoal)
    assert.ok(classFields(plan)[0].items.includes(get(flowers)))
    assert.equal(wiki(plan, flowers).className, flowers)
    const withSecond = wiki(plan, 'Shinobi')
    assert.equal(withSecond.extraClass, 'Shinobi')
    assert.ok(classPlan(withSecond).double)
    assert.ok(wikiClassAction(withSecond, get(flowers)).reason)
    assert.deepEqual(deserialize(serialize(withSecond)), withSecond)
    assert.deepEqual(wiki(withSecond, 'Shinobi'), plan)
    assert.deepEqual(wiki(withSecond, heart), build(pinnacle, 'Shinobi'))
  }
})

test('Double Super meets the Ultra bloodline requirement only from Canto 10', () => {
  const plan = build(heart, 'Kazekiri')
  assert.equal(classPlan({ ...plan, canto: 9 }).ultraGoal, false)
  assert.equal(classPlan({ ...plan, canto: 10 }).ultraGoal, true)
  assert.equal(classPlan(build('Shura')).ultraGoal, true)
  assert.equal(classPlan(build('Shinobi')).ultraGoal, false)
  assert.match(racial.find(t => t.name === 'Unbroken Resolve').description, /Double Super and defeat 50/)
  assert.equal(changeClass(plan, 'className', flowers), null)
  assert.ok(!classFields(plan)[0].items.some(c => c.tier === 'Ultra'))
  const all = wiki(plan, pinnacle)
  assert.deepEqual(all, build(heart, pinnacle, 'Kazekiri'))
  assert.equal(requirement(all, cards.find(c => c.name === 'Tailwind')), '')
})

test('Full builds cannot start Heart Path, and incompatible imports retain the other classes', () => {
  for (const plan of [build('Shura'), build('Shinobi', 'Huntsman')]) {
    assert.ok(wikiClassAction(plan, get(heart)).reason)
    assert.equal(changeClass(plan, 'className', heart), null)
    for (const field of classFields(plan)) assert.ok(!field.items.includes(get(heart)))
  }
  assert.deepEqual(build(heart, 'Shura'), build('Shura'))
  assert.deepEqual(build(heart, 'Kazekiri', 'Shinobi'), build('Kazekiri', 'Shinobi'))
  assert.ok(wikiClassAction(build(heart), get('Marionette')).reason)
  assert.match(get('Marionette').description, /Doom Spiral cannot dash, block, parry or attack/)
})

test('Field Guide supports topic filters, reports Surge rules and keeps uncharted locations off the map', () => {
  const groups = wikiGroups('guide', fieldGuide)
  const byTopic = topic => fieldGuide.filter(item => matchesFilters(item, groups, { topic }))
  assert.deepEqual(byTopic(['Area']), uncharted)
  assert.equal(byTopic(['Area', 'Enemy']).length, 6)
  assert.equal(uncharted.find(p => p.name === 'Mukuro Hollow').danger, 5)
  for (const p of uncharted) assert.ok(!places.some(place => p.name === place.name))
  const boss = byTopic(['Boss']).find(item => item.name === 'Surge · Keeper')
  assert.match(boss.description, /4 seconds/)
  assert.match(boss.tips.join(' '), /costs no life.*parry rushdowns/)
})
