import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, weapons, outfits } from '../src/model.js'
import { wikiGroups, matchesFilters } from '../src/wikiFilters.js'
import { wikiSummary } from '../src/wikiSummary.js'
import { cardRarity, cardRarityLabel } from '../src/cardRarity.js'

test('card rarity aliases give exactly the same results without duplicate options or changing evidence', () => {
  const before = JSON.stringify(cards)
  const groups = wikiGroups('cards', cards)
  const select = rarity => cards.filter(card => matchesFilters(card, groups, {rarity:[rarity]})).map(card => card.name)
  assert.deepEqual(select('Rare'), select('Vivid'))
  assert.deepEqual(select('Legendary'), select('Indelible'))
  assert.deepEqual(groups.find(g=>g.id==='rarity').options.map(o=>o.label), ['Common','Rare / Vivid','Legendary / Indelible','Path','Unconfirmed'])
  assert.equal(cardRarity('Vivid'),'Rare')
  assert.equal(cardRarityLabel('Indelible'),'Legendary / Indelible')
  assert.equal(JSON.stringify(cards),before)
  assert.equal(cards.find(c=>c.name==='Saltwater').rarity,'Indelible')
})

test('non-card rarity filters preserve the rarity recorded for equipment', () => {
  const options = wikiGroups('outfit',outfits).find(g=>g.id==='rarity').options
  assert.ok(options.some(o=>o.label==='Rare'))
  assert.ok(options.some(o=>o.label==='Legendary'))
  assert.ok(options.every(o=>!o.label.includes('/')))
})

test('weapon grid prefers measured crafting, then inspected copy, with no presumed scaling or Trello damage', () => {
  const dusk = wikiSummary(weapons.find(w=>w.name==='Duskbinders'),'weapon')
  assert.equal(dusk.facts.find(f=>f.key==='damage').value,7.2)
  assert.equal(dusk.source,'Inspected copy')
  assert.deepEqual(dusk.tags,['Canto 15'])
  const kiba = wikiSummary(weapons.find(w=>w.name==='Kiba'),'weapon')
  assert.equal(kiba.facts.find(f=>f.key==='damage').value,10)
  assert.equal(kiba.recipe.cost,'380')
  assert.equal(wikiSummary({damage:100,scaling:99},'weapon').facts[0].value,null)
})

test('outfit grid preserves percent units, passive separation, unknown values and recorded recipes', () => {
  const puppet=wikiSummary(outfits.find(o=>o.name==='The Black Puppet'),'outfit')
  assert.equal(puppet.facts.find(f=>f.key==='health').value,25)
  assert.equal(puppet.facts.find(f=>f.key==='damage').unit,'%')
  assert.equal(puppet.facts.find(f=>f.key==='damage').value,2.5)
  assert.equal(puppet.recipe.cost,'800')
  assert.equal(puppet.recipe.materials.length,3)
  const unknown=wikiSummary(outfits.find(o=>o.name==='Frost Wanderer'),'outfit')
  assert.deepEqual(unknown.facts,[])
  assert.equal(unknown.source,'Stats unconfirmed')
})
