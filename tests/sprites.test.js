import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { PNG } from 'pngjs'
import { cards } from '../src/model.js'
import sprites from '../src/data/sprites.json' with { type: 'json' }

const read = (path) => PNG.sync.read(readFileSync('public' + path))

test('All inventory icons match their tooltip pixels, including the taller Ultra Path', () => {
  const inventory = Object.values(sprites).filter((s) => s.card)
  assert.equal(inventory.length, 124)
  assert.equal(sprites['Steel Tempest'].height, 337)
  for (const { card, icon } of inventory) {
    const full = read(card),
      seal = read(icon)
    const height = card.endsWith('/steel-tempest-card.png') ? 337 : 336
    assert.deepEqual([full.width, full.height, seal.width, seal.height], [236, height, 120, 116], card)
    for (let row = 0; row < seal.height; row++) {
      const offset = ((51 + row) * full.width + 58) * 4
      assert(
        full.data.subarray(offset, offset + 480).equals(seal.data.subarray(row * 480, (row + 1) * 480)),
        card,
      )
    }
  }
})

test('Cards known only from an offer stay blank, and no player screenshot ships with the site', () => {
  for (const card of cards) {
    const art = sprites[card.name]
    assert.equal(!!art?.icon, !card.handOnly && !!card.description, card.name)
    assert.equal(art?.hand ?? art?.wisp, undefined, card.name)
  }
  // Old captures may still sit in a local checkout. Nothing may point at them.
  assert.doesNotMatch(readFileSync('src/data/sprites.json', 'utf8'), /-(?:hand|wisp)\.png/)
})
