import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { weapons, outfits, sanitize } from '../src/model.js'
import { weaponDamage } from '../src/weapons.js'
import { gearItem, equipmentStats } from '../src/gear.js'
import { outfitCrop, outfitTexture, pairTextures } from '../src/outfitCrop.js'
import icons from '../src/data/weapon-icons.json' with {type:'json'}
import sources from '../scripts/roextract.json' with {type:'json'}
import crops from '../src/data/outfit-sprites.json' with {type:'json'}

test('Only the photographed outfits have public previews and fixed sheets', () => {
  assert.equal(outfits.length,37)
  assert.equal(Object.keys(crops).length,33)
  // These sheets were captured with a mechanical arm over the outfit, or cut off, so no portrait was made.
  const noPortrait = ['Ember Oath', 'Reforged Plated Frame', 'Black Reforged Plated Frame']
  assert.deepEqual(outfits.filter(x=>x.documented && !noPortrait.includes(x.name)).map(x=>x.name).sort(), Object.keys(crops).sort())
  for(const [name,path] of Object.entries(crops)) {
    if (typeof path === 'object') {
      assert.ok(path.viewBox && readFileSync('public' + path.src).length); continue
    }
    const image=PNG.sync.read(readFileSync('public'+path))
    const side = sources.outfits[name] ? 256 : 198
    assert.deepEqual([image.width,image.height],[side,side],name)
    assert.equal(image.data[4*(side*156+26)+3],0)
    assert.equal(image.data[4*(side*156+93)+3],255)
  }
})

test('Kaze Haori keeps Carried separate from its fixed bonuses and leaves Wind Haori intact', () => {
  const build = sanitize({ outfit: 'Kaze Haori' })
  const item = gearItem(build, 'Outfit')
  assert.equal(item.rarity, 'Legendary')
  assert.equal(item.durability, 300)
  assert.equal(item.crafting, '760 · 12 String · 10 Coarse Fur · 3 Tempering Cinder')
  assert.deepEqual(item.stats, { health: 25, posture: 10, damage: 2.5, reduction: 5, bleedResistance: 15 })
  assert.match(item.passive, /^Carried · .*10% faster.*next hit deal 8% more damage/)
  assert.equal(equipmentStats(build).speed, 0)
  assert.equal(equipmentStats(build).damage, 2.5)
  assert.match(gearItem(sanitize({ outfit: 'Wind Haori' }), 'Outfit').passive, /^Tailwind · /)
})

test('Legacy saves and imported rolls cannot edit the outfit or replace a passive', () => {
  const source={outfit:'Rust Robe',rolls:{Outfit:{stats:{health:5500},passive:'other'}}}
  const cleaned=sanitize(source)
  assert.equal(cleaned.rolls.Outfit,undefined)
  for(const input of [source,cleaned]) {
    assert.equal(equipmentStats(input).health,20)
    assert.equal(equipmentStats(input).speed,2)
    assert.match(gearItem(input,'Outfit').passive,/Nothing to Lose/)
  }
  assert.equal(sanitize({outfit:'Fake outfit'}).outfit,'')
  assert.equal(equipmentStats({outfit:'Frost Wanderer'}).health,0)
  assert.equal(gearItem({outfit:'Midnight Lamellar'},'Outfit').crafting,null)
})

test('Kuroe crop keeps unaltered centre pixels and filters out the Weapons tab',()=>{
  const width=1920,height=1057
  const data=new Uint8ClampedArray(width*height*4)
  const point=(x,y)=>4*(width*y+x)
  for(let i=2;i<data.length;i+=4) data[i]=50
  data[point(912,274)+2]=2
  for(let y=636;y<=660;y++) data.fill(0,point(657,y),point(724,y))
  data.set([255,243,237,255],point(1016,515))
  const crop=outfitCrop({width,height,data})
  assert.equal(crop.name,'Rust Robe')
  assert.deepEqual([...crop.data.slice((60*198+10)*4,(60*198+11)*4)],[255,243,237,255])
  data[point(796,274)+2]=0
  assert.equal(outfitCrop({width,height,data}),null)
})

test('Classic templates preserve the left and right sides of sleeves and pants',()=>{
  const shirt=new PNG({width:585,height:559})
  const pants=new PNG({width:585,height:559})
  for(const [i,x] of [217,308].entries()) {
    shirt.data[4*(355*585+x)]=i+22
    pants.data[4*(355*585+x)]=i+44
  }
  const result=pairTextures(outfitTexture(shirt),outfitTexture(pants))
  assert.deepEqual([[0,0],[192,0],[64,128],[128,128],[0,128]].map(([x,y])=>result.data[4*(y*256+x)]),[22,23,44,45,0])
  assert.equal(outfitTexture({width:559,height:585}),null)
})

test('Weapon types have distinct symbols and only crafting establishes base damage',()=>{
  assert.equal(weapons.filter(w=>w.craftDamage).length,11)
  assert.equal(new Set(Object.values(icons)).size,Object.keys(icons).length)
  for(const w of weapons) assert.ok(Object.hasOwn(icons,w.type),w.type)
  const han=weapons.find(w=>w.name==='Jian Han')
  assert.equal(han.craftDamage,10.2)
  assert.equal(weaponDamage(han,{}),10.2)
  assert.equal(weaponDamage(weapons.find(w=>w.name==='Raiun'),{points:{Sinew:75}}),11.8)
})

test('Tetsugen outfit sheets preserve the price, passive and fixed stats for each piece', () => {
  const rows = [
    ['Wandering Ronin', 350, 150, { health:15, speed:2, injuryResistance:10 }, 'No Lord Left'],
    ['Black Bone', 350, 150, { health:25, posture:6, coldResistance:32.4 }, 'Bone Breaker'],
    ['Scorched Recruit', 120, 125, { health:5, speed:1, heatResistance:32.4 }, ''],
    ['Sand Rags', 15, 100, { health:10, heatResistance:41.9 }, 'Child of the Wastes'],
    ['Village Kimono', 15, null, {}, ''],
  ]
  for (const [name, cost, durability, stats, passive] of rows) {
    const item = gearItem(sanitize({outfit:name}), 'Outfit')
    assert.equal(item.craftSmith, 'Tetsugen')
    assert.equal(item.crafting.split(' · ')[0], String(cost))
    assert.equal(item.durability, durability)
    assert.deepEqual(item.stats, stats, name)
    assert.equal(item.passive.split(' · ')[0], passive)
  }
  assert.match(gearItem({outfit:'Rust Robe'}, 'Outfit').crafting, /^333 ·/)
})
