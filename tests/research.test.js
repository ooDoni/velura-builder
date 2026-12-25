import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, weapons, trees, sanitize, serialize, deserialize, stats, racial, outfits, races, classes } from '../src/model.js'
import { weaponDamage } from '../src/weapons.js'
import { wornChange, equipmentStats, gearItem } from '../src/gear.js'
import { enchantments, bindingEffect } from '../src/data/enchantments.js'
import { evidenceNotes } from '../src/researchNotes.js'
import { uncharted } from '../src/data/fieldNotes.js'

test('research fills Kiba crafting damage without changing existing inventory bases or gem effects', () => {
  const kiba = weapons.find(w => w.name === 'Kiba')
  assert.equal(weaponDamage(kiba), 10)
  assert.equal(kiba.damage, 4.8)
  assert.equal(kiba.craftPostureDamage, 26)
  assert.equal(kiba.craftSmith, 'Kanetsugu')
  assert.equal(kiba.crafting, '380 · 5 Steel Ore · 2 Gold Ore · 4 Coal · 2 Scorpion Stinger')
  for (const [name, damage] of [['Jian',10.2], ['Beast Hunter',7.3], ['Tatsunami',10.6], ['Naginata',null], ['Duskbinders',7.2]]) {
    assert.equal(weaponDamage(weapons.find(w => w.name === name)), damage, name)
  }
  assert.equal(weapons.find(w => w.name === 'Tatsunami').rarity, 'Mythic')
  assert.match(bindingEffect(enchantments.find(g => g.name === 'Onyx'), ''), /22%/)
  assert.match(bindingEffect(enchantments.find(g => g.name === 'Malachite'), ''), /37%.*4 seconds.*30%/)
  assert.ok(evidenceNotes('enchantment', 'Malachite').some(n => n.label.startsWith('Tetsugen')))
})

test('new partial charms preserve manual rolls and never add conditional healing to totals', () => {
  for (const name of ['Broken Tsuba...', 'Lantern of the...']) {
    const empty = sanitize({})
    const plan = sanitize({ ...empty, ...wornChange(empty, 'Charm 1', name, 'Legendary') })
    assert.ok(gearItem(plan, 'Charm 1').binding)
    assert.deepEqual(equipmentStats(plan), equipmentStats(empty))
    const edited = sanitize({ ...plan, ...wornChange(plan, 'Charm 1', name, 'Legendary', { posture: '-32', heatAffinity: '-0,33' }) })
    assert.equal(equipmentStats(edited).posture, -32)
    assert.equal(equipmentStats(edited).heatAffinity, -.33)
    assert.deepEqual(deserialize(serialize(edited)), edited)
  }
  assert.ok(racial.some(r => r.tree === 'Zora' && r.name === 'Riptide'))
})

test('Windstep names survive sharing while unknown card effects add no numeric bonus', () => {
  const names = ['Loose Shoulders', 'Slip', 'Desperate Feet']
  const base = sanitize({ xpLevel: 20, points: { Breath: 40 } })
  const plan = sanitize({ ...base, cards: names })
  assert.deepEqual(deserialize(serialize(plan)), plan)
  for (const name of names) {
    const card = cards.find(c => c.name === name)
    assert.equal(card.description, null)
    assert.equal(card.required, null)
    assert.equal(card.rarity, 'Unconfirmed')
  }
  const result = stats(plan)
  assert.deepEqual(result, { ...stats(base), bonuses: result.bonuses })
  assert.ok(result.bonuses.some(b => /Windstep.*0\.03/.test(b)))
  assert.deepEqual(trees.Windstep.thresholds, { Vivid: 15, Indelible: 40 })
  assert.ok(uncharted.some(p => p.name === 'Weeping Grove'))
  assert.ok(uncharted.every(p => p.x == null && p.y == null))
})

test('22 Dec captures preserve conditional effects, source distinctions and unknowns', () => {
  for (const name of ['The Black Puppet', 'The Black Puppet, Bare Hands']) {
    const item = outfits.find(x => x.name === name)
    assert.equal(item.rarity, null)
    assert.equal(item.craftSmith, null)
    assert.equal(item.crafting, '800 · 12 String · 10 Coarse Fur · 3 Tempering Cinder')
    const build = sanitize({outfit:name})
    assert.equal(equipmentStats(build).damage, 2.5)
    assert.equal(equipmentStats(build).reduction, 5)
    assert.deepEqual(deserialize(serialize(build)), build)
  }
  const copy = sanitize({custom:{Face:'Bridle Straps', Arms:"Archer's..."}})
  assert.deepEqual(equipmentStats(copy), equipmentStats(sanitize({})))
  assert.equal(gearItem(copy, 'Arms').binding.name, 'Clean Release')
  const dusk = weapons.find(x => x.name === 'Duskbinders')
  assert.equal(dusk.cantoRequired, 15)
  assert.equal(dusk.requirements, undefined)
  assert.match(dusk.passive, /15%.*8s cooldown/)
  assert.equal(weaponDamage(dusk, {points:{Sinew:75}}), 7.2)
  assert.equal(weaponDamage(weapons.find(x=>x.name==='Ruyi Jingu Bang')), 10.8)
  for (const name of ['Enkari','Wukari']) {
    const race = races.find(x=>x.name===name)
    assert.equal(race.lineageRarity, 'Legendary')
    assert.equal(race.chance, name === 'Wukari' ? .4 : null)
  }
  assert.deepEqual(classes.find(x=>x.name==='Onmyoji').skills, ['Cross','Gravefall'])
  assert.match(cards.find(x=>x.name==='Empty Shell').handText, /3 posture/)
  assert.equal(cards.find(x=>x.name==='Empty Shell').posture, 6)
  const base = sanitize({className:'Hollow Vessel',xpLevel:20})
  const withCard = sanitize({...base,cards:['Borrowed Strength']})
  assert.deepEqual(stats(withCard),stats(base))
})

test('new supplied offers add documented effects without invented requirements or permanent bonuses', () => {
  const names=['Deep Rest','Boss Breaker','Long Lungs']
  const base=sanitize({xpLevel:20,points:{Breath:40,Vitality:40}})
  const selected=sanitize({...base,cards:names})
  for(const name of names){const item=cards.find(c=>c.name===name);assert.equal(item.required,null);assert.equal(item.handOnly,true)}
  assert.deepEqual(deserialize(serialize(selected)),selected)
  assert.deepEqual(stats(selected),stats(base))
  assert.match(cards.find(c=>c.name==='Deep Rest').description,/further 75%/)
  assert.match(cards.find(c=>c.name==='Boss Breaker').description,/25%.*12 seconds/)
  assert.match(cards.find(c=>c.name==='Long Lungs').description,/breath longer underwater/)
  assert.match(cards.find(c=>c.name==="Cucco's Wrath").description,/5 hits within 4 seconds.*10 second cooldown/)
})

test('new Hunter names remain shareable without invented individual bonuses', () => {
  const names=['Itchy Trigger','Second Barrel','Hang Them High'];
  for(const name of names) {
    const card=cards.find(c=>c.name===name);
    assert.equal(card.rarity,'Legendary');
    assert.equal(card.description,null);
    assert.equal(card.required,null);
    const base=sanitize({xpLevel:20});
    const selected=sanitize({...base,cards:[name]});
    assert.deepEqual(deserialize(serialize(selected)),selected);
    assert.deepEqual(stats(selected),stats(base));
  }
  const together=sanitize({xpLevel:20,cards:names});
  assert.deepEqual(stats(together),stats(sanitize({xpLevel:20})));
  assert.ok(evidenceNotes('cards','Boss Breaker').some(n=>/Reworked.*23 Dec/.test(n.text)));
});
