import test from 'node:test'
import assert from 'node:assert/strict'
import { givenNames } from '../src/data/givenNames.js'
import { buildTitle, characterName, deserialize, races, sanitize, serialize } from '../src/model.js'

test('The lists preserve each captured name once per race and tab, including overlaps from scrolling', () => {
  const sizes = {
    Auren: [145, 137], Enkari: [25, 25], Kokori: [30, 30],
    'Shízhī-hǔ': [0, 25], Verdan: [19, 20], Zora: [24, 24],
  }
  const distinct = new Set()
  for (const [race, [masculine, feminine]] of Object.entries(sizes)) {
    assert.ok(races.some(r => r.name === race))
    const lists = givenNames[race]
    assert.equal(lists.Masculine?.length ?? 0, masculine)
    assert.equal(lists.Feminine.length, feminine)
    for (const list of Object.values(lists)) {
      assert.deepEqual(list, [...new Set(list)].sort())
      for (const name of list) distinct.add(name)
    }
  }
  assert.equal(distinct.size, 398)
  assert.deepEqual(givenNames['Shízhī-hǔ'].observed, ['Rui'])
  for (const race of ['Kokori', 'Zora'])
    assert.deepEqual(givenNames[race].Masculine, givenNames[race].Feminine)
})

test('Character names survive sharing independently of the build title and manual surnames stay intact', () => {
  const build = sanitize({ name: 'Gale', firstName: '  Chagan ', surname: 'Da  Silva', race: 'Enkari' })
  const restored = deserialize(serialize(build))
  assert.deepEqual(restored, build)
  assert.equal(characterName(restored), 'Chagan Da Silva')
  assert.equal(buildTitle(restored), 'Gale')
  assert.equal(buildTitle({ ...restored, name: '' }), 'Chagan Da Silva')
  assert.equal(characterName(sanitize({ ...restored, race: 'Noctari' })), 'Chagan Da Silva')
  assert.equal(characterName(sanitize({ name: 'Older build' })), '')
  assert.equal(characterName(sanitize({ firstName: 'Azora', surname: null })), 'Azora')
  assert.equal(characterName(sanitize({ firstName: {}, surname: ['invalid'] })), '')
})
