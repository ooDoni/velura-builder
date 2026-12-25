import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, races, classes, weapons, outfits, enchantments } from '../src/model.js'
import { equipmentGuide } from '../src/wikiFilters.js'
import { fieldGuide, reckoning } from '../src/data/fieldNotes.js'
import { wikiSlug, wikiPath, wikiHref, readWikiLocation, wikiEntry, isPlainClick, isWikiPath } from '../src/wikiLinks.js'

const catalog = { cards, race: races, className: classes, weapon: weapons, outfit: outfits, equipment: equipmentGuide, enchantment: enchantments, reckoning, guide: fieldGuide }
test('every Wiki item has a unique readable URL that resolves to the same item', () => {
  for (const [key, items] of Object.entries(catalog)) {
    const paths = items.map(item => wikiPath(key, item))
    assert.equal(new Set(paths).size, paths.length, 'URL collision in ' + key)
    items.forEach((item, index) => {
      const url = new URL(paths[index], 'https://velurabuilder.cc')
      assert.ok(isWikiPath(url.pathname))
      assert.equal(wikiEntry(items, readWikiLocation(url)), item)
      assert.equal(readWikiLocation(url).key, key)
    })
  }
})
test('shared links tolerate trailing slash, queries, accents and offline HTML', () => {
  assert.equal(wikiSlug('Shízhī-hǔ'), 'shizhi-hu')
  assert.equal(wikiSlug("Puppet’s Patience"), 'puppets-patience')
  assert.equal(wikiEntry(cards, readWikiLocation(new URL('https://velurabuilder.cc/wiki/cards/beastbane/?from=friend')))?.name, 'Beastbane')
  const href = wikiHref('outfit', outfits[0], 'file:')
  assert.ok(href.startsWith('#wiki/outfits/'))
  assert.equal(wikiEntry(outfits, readWikiLocation(new URL('file:///C:/Builder.html' + href))), outfits[0])
})
test('unrecognized links cannot silently show the wrong item or consume build/map routes', () => {
  for (const path of ['/map', '/b/abcdefghijklmnopqrstuv', '/art/x.png', '/api/builds']) assert.equal(readWikiLocation({pathname:path}), null)
  for (const path of ['/wiki/no-such-category/beastbane', '/wiki/cards/beastbane/extra', '/wiki/cards/not-a-card']) assert.equal(wikiEntry(cards,readWikiLocation({pathname:path})),null)
  assert.equal(isWikiPath('/wiki/cards/beastbane/extra'), false)
  assert.equal(readWikiLocation({pathname:'/wiki/'}).key, 'cards')
})
test('modified and middle clicks retain native new-tab behavior', () => {
  assert.ok(isPlainClick({button:0}))
  for (const event of [{button:1},{button:0,ctrlKey:true},{button:0,metaKey:true},{button:0,shiftKey:true},{button:0,altKey:true},{button:0,defaultPrevented:true}]) assert.equal(isPlainClick(event),false)
})
