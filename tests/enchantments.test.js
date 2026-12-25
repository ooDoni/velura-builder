import test from 'node:test'
import assert from 'node:assert/strict'
import { bindingEffect, enchantments, maxBindingLength } from '../src/data/enchantments.js'
import { gemIcons } from '../src/data/gemIcons.js'
import { matchesFilters, wikiGroups, wikiSearchTerms } from '../src/wikiFilters.js'
import { empty, example, serialize, deserialize, sanitize, stats } from '../src/model.js'
import { weaponDamage } from '../src/weapons.js'
import { weapons } from '../src/data/world.js'

test('every enchantment has a distinct, labelled inventory silhouette', () => {
  assert.deepEqual(Object.keys(gemIcons).sort(), enchantments.map(g => g.name).sort())
  assert.equal(new Set(Object.values(gemIcons)).size, enchantments.length)
  for (const [name, url] of Object.entries(gemIcons)) {
    assert.ok(url.startsWith('data:image/svg+xml,'), name)
    const svg = decodeURIComponent(url.slice(url.indexOf(',')+1))
    assert.match(svg, /<path /, name)
    assert.match(svg, /viewBox="0 0 (16 16|48 48)"/, name)
    assert.doesNotMatch(svg, /<image|data:image\/(png|webp)|<script/, name)
  }
})

test('the effect filter distinguishes catalogue evidence from private build notes', () => {
  const filters = wikiGroups('enchantment', enchantments)
  const documented = item => matchesFilters(item, filters, { effect: ['Documented'] })
  assert.ok(documented(enchantments.find(g => g.name === 'Moonstone')))
  assert.ok(!documented({ description: null, sample: 'example', bindings: { Ruby: 'note' } }))
  assert.equal(enchantments.filter(documented).length, enchantments.filter(g => g.description).length)
})

test('Kuroe confirms Ruby and the higher chance requires Hellbrand as well as Mazari', () => {
  const ruby = enchantments.find(g => g.name === 'Ruby')
  assert.deepEqual([ruby.rarity, ruby.smith, ruby.priceSen], ['Common', 'Kuroe', 400])
  assert.match(ruby.description, /12%.*fire.*33% for a Mazari with Hellbrand.*burns out or the target rolls/)
  assert.equal(bindingEffect(ruby, 'Mazari'), ruby.description)
  assert.equal(bindingEffect(ruby, 'Auren'), ruby.description)
  const terms = wikiSearchTerms(ruby, 'enchantment')
  assert.ok(terms.includes('Kuroe') && terms.includes('400 sen'))
  const groups = wikiGroups('enchantment', enchantments)
  assert.deepEqual(enchantments.filter(g => matchesFilters(g, groups, {
    rarity: ['Common'], effect: ['Documented'],
  })).map(g => g.name), ['Ruby', 'Sapphire', 'Amethyst', 'Malachite'])
})

test('the catalogue distinguishes the twelve gems from the other enchantments', () => {
  assert.equal(enchantments.length, 13)
  assert.equal(new Set(enchantments.map((g) => g.name)).size, 13)
  assert.deepEqual(
    ['Common', 'Rare', 'Legendary', null].map((r) => enchantments.filter((g) => g.rarity === r).length),
    [4, 6, 2, 1],
  )
})

test('Kuroe confirms both Legendary gems, including the target-specific Pulse amounts', () => {
  const legends = enchantments.filter(gem => gem.rarity === 'Legendary')
  const filters = wikiGroups('enchantment', enchantments)
  assert.deepEqual(legends.map(gem => gem.name), ['Diamond', 'Tourmaline'])
  for (const gem of legends) {
    assert.deepEqual([gem.smith, gem.priceSen], ['Kuroe', 400])
    assert.ok(wikiSearchTerms(gem, 'enchantment').includes('400 sen'))
    assert.ok(matchesFilters(gem, filters, { effect: ['Documented'] }))
    assert.equal(bindingEffect(gem, ''), gem.description)
  }
  assert.equal(legends[0].description, 'Parries deal extra posture damage.')
  assert.match(legends[1].description, /37% chance to siphon Pulse.*steal 8 from players.*draw 5 from anything else/)
})

test('retired enchantments are unavailable and do not survive a build import', () => {
  for(const name of ['Chilling','Flaming']){
    assert.ok(!enchantments.some(g=>g.name===name))
    assert.ok(!Object.hasOwn(gemIcons,name))
    const plan=sanitize({...example,enchantment:name,secondEnchantment:'Drowned'})
    assert.equal(plan.enchantment,'')
    assert.equal(plan.secondEnchantment,'Drowned')
  }
})

test('Tetsugen confirms the cost and effects of the six Rare gems', () => {
  const confirmed = {
    Topaz: /third hit.*same target.*shock.*posture.*two nearby enemies/i,
    Emerald: /25%.*33\.5% for Verdan.*guard breaks heal more/i,
    Onyx: /22%.*bleeding.*5% more damage.*regeneration.*4 seconds after/i,
    Moonstone: /47%.*strike again a moment later/i,
    Citrine: /37%.*through walls.*monsters.*15% more damage/i,
    Garnet: /below 50% health.*5% more damage.*20% near death/i,
  }
  for (const gem of enchantments.filter(g => g.rarity === 'Rare')) {
    assert.equal(gem.smith, 'Tetsugen')
    assert.equal(gem.priceSen, 400)
    assert.match(gem.description, confirmed[gem.name])
    assert.ok(wikiSearchTerms(gem, 'enchantment').includes('400 sen'))
    assert.equal(gem.sample, undefined)
  }
})

test('Drowned separates the Zora rate, target debuff and ore sale from permanent stats and smith prices', () => {
  const gem = enchantments.find(g => g.name === 'Drowned')
  assert.equal(gem.type, 'Ore')
  assert.equal(gem.rarity, null)
  assert.equal(gem.priceSen, undefined)
  assert.equal(gem.smith, undefined)
  assert.match(gem.description, /27%.*47% for Zora/)
  assert.match(bindingEffect(gem, 'Zora'), /47%/)
  assert.doesNotMatch(bindingEffect(gem, 'Zora'), /27%/)
  assert.equal(bindingEffect(gem, 'Auren'), gem.description)
  for (const race of ['', 'Zora']) {
    assert.match(bindingEffect(gem, race), /once every 17 seconds.*slows.*vision for 4 seconds.*10% more damage from all sources.*insanity/)
    const build = sanitize({ ...example, race, enchantment: '', secondEnchantment: 'Drowned' })
    assert.equal(deserialize(serialize(build)).secondEnchantment, 'Drowned')
    assert.deepEqual(stats(build), stats({ ...build, secondEnchantment: '' }))
  }
  assert.deepEqual([gem.material.name, gem.material.rarity, gem.material.sellSen], ['Drowned Ore', 'Legendary', 40])
  const terms = wikiSearchTerms(gem, 'enchantment')
  assert.ok(terms.includes('Drowned Ore') && terms.includes('40 sen'))
  assert.ok(matchesFilters(gem, wikiGroups('enchantment', enchantments), { effect: ['Documented'] }))
})

test('Emerald uses the Verdan chance in the selected binding and keeps both rates in the catalogue', () => {
  const emerald = enchantments.find(g => g.name === 'Emerald')
  assert.match(bindingEffect(emerald, 'Verdan'), /33\.5%.*Guard breaks heal more/)
  assert.doesNotMatch(bindingEffect(emerald, 'Verdan'), /25%/)
  assert.match(bindingEffect(emerald, 'Auren'), /25%.*33\.5% for Verdan/)
  assert.equal(bindingEffect(emerald, ''), emerald.description)
})

test('the inspected Jian is a Common Katana and remains discoverable under Jian', () => {
  const item = weapons.find(w => w.name === 'Jian')
  assert.deepEqual([item.type, item.rarity, item.damage, item.critical, item.posture], ['Katana', 'Common', 4.5, 12, 20])
  for (const type of ['Jian', 'Katana']) {
    assert.ok(matchesFilters(item, wikiGroups('weapon', weapons), { type: [type], rarity: ['Common'] }))
  }
})
test('Every enchantment can be equipped, remembered, cleared and shared, with notes separate from game data', () => {
  const before = JSON.stringify(enchantments)
  const weapon = weapons.find((w) => w.name === example.weapon)
  const bindings = Object.fromEntries(enchantments.map(({ name }) => [name, 'In-game note for ' + name]))
  for (const gem of enchantments) {
    const plan = sanitize({ ...example, bindings, enchantment: gem.name })
    assert.equal(plan.enchantment, gem.name)
    assert.deepEqual(plan.bindings, bindings)
    assert.deepEqual(deserialize(serialize(plan)), plan)
    assert.deepEqual(stats(plan), stats(example))
    assert.equal(weaponDamage(weapon, plan), weaponDamage(weapon, example))
    const sealed = sanitize({ ...plan, weapon: 'Hairui' })
    assert.equal(sealed.enchantment, '')
    assert.deepEqual(sealed.bindings, bindings)
  }
  assert.equal(JSON.stringify(enchantments), before)
})
test('Malformed and imported bindings are limited to known enchantments', () => {
  for (const bindings of [null, undefined, 1, 'text', {}, ['Gem']])
    assert.deepEqual(sanitize({ ...empty, bindings }).bindings, {})
  const plan = sanitize({
    bindings: {
      Ruby: '  inspected  ',
      Amethyst: {},
      Moonstone: '',
      Unlisted: 'fake',
      Sapphire: 'x'.repeat(600),
      FlAming: 1,
    },
    enchantment: 'Unlisted',
  })
  assert.equal(plan.enchantment, '')
  assert.deepEqual(plan.bindings, { Ruby: 'inspected', Sapphire: 'x'.repeat(maxBindingLength) })
})

test('Sapphire is documented by Tetsugen and the inspected Jian without a guessed freeze duration', () => {
  const gem = enchantments.find(item => item.name === 'Sapphire')
  assert.deepEqual([gem.rarity, gem.smith, gem.priceSen], ['Common', 'Tetsugen', 400])
  assert.match(bindingEffect(gem, 'Noctari'), /37% chance to freeze.*for a moment, then slow them heavily/)
  assert.ok(wikiSearchTerms(gem, 'enchantment').includes('Tetsugen'))
  const terms = wikiSearchTerms(weapons.find(item => item.name === 'Jian'), 'weapon')
  assert.ok(terms.includes('Sapphire Jian') && terms.includes('Emerald Jian'))
})
