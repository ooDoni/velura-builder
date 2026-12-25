import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { deserialize, serialize, sanitize, weapons, showcase } from '../src/model.js'
import { hands, swapWeapons, weaponDamage } from '../src/weapons.js'
import icons from '../src/data/weapon-icons.json' with {type:'json'}
import previews from '../src/data/weapon-previews.json' with {type:'json'}

test('legacy builds keep the original weapon and enchantment with an empty off hand', () => {
  const build = sanitize({ weapon: 'Jian', enchantment: 'Moonstone' })
  assert.deepEqual(hands.map(h => [build[h.weapon], build[h.gem]]), [['Jian','Moonstone'],['','']])
  assert.equal(sanitize({secondWeapon: {}, secondEnchantment: 123}).secondEnchantment, '')
  assert.equal(sanitize({secondWeapon:'unknown'}).secondWeapon,'')
})

test('duplicate daggers and a dagger with a bow survive a share code and two swaps', () => {
  for (const secondWeapon of ["Veyra's Blade", 'Recurve Bow']) {
    const build = sanitize({...showcase,weapon:"Veyra's Blade",secondWeapon,
      enchantment:'Ruby',secondEnchantment:'Amethyst',scaling:{"Veyra's Blade": 0, 'Recurve Bow':1}})
    assert.deepEqual(deserialize(serialize(build)),build)
    const damage = hands.map(h => weaponDamage(weapons.find(w => w.name === build[h.weapon]),build))
    assert.deepEqual(damage,[null,secondWeapon==='Recurve Bow' ? 5.9 : null])
    const swapped = sanitize({...build,...swapWeapons(build)})
    assert.equal(swapped.enchantment, 'Amethyst')
    assert.equal(swapped.weapon,secondWeapon)
    assert.deepEqual(sanitize({...swapped,...swapWeapons(swapped)}),build)
  }
})
test('Hairui seals only the hand holding it and an off-hand weapon can stand alone', () => {
  const plan = sanitize({weapon:'Jian',secondWeapon:'Hairui',enchantment:'Onyx',secondEnchantment:'Ruby'})
  assert.equal(plan.enchantment,'Onyx')
  assert.equal(plan.secondEnchantment,'')
  const off = sanitize({...plan, weapon:'',secondWeapon:'Night Tanto',secondEnchantment:'Ruby'})
  assert.equal(off.secondWeapon,'Night Tanto')
  assert.equal(off.secondEnchantment,'Ruby')
})
test('each type has a transparent icon, each photographed weapon its own lossless frame', () => {
  for (const [type, icon] of Object.entries(icons)) {
    assert.ok(icon.startsWith('data:image/svg+xml,'), type)
    const svg=decodeURIComponent(icon.slice(icon.indexOf(',')+1))
    assert.match(svg, /<path /, type)
    assert.doesNotMatch(svg, /<image|data:image\/(png|webp)|<script/, type)
    const bounds=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
    assert.ok(bounds.every(Number.isFinite) && bounds[2] > 0 && bounds[2] === bounds[3], type)
  }
  // A new documented recipe can precede an authorized artwork extraction.
  for (const name of Object.keys(previews)) assert.ok(weapons.find(w => w.name === name)?.craftDamage)
  assert.deepEqual(weapons.filter(w => w.craftDamage && !Object.hasOwn(previews, w.name)).map(w => w.name), ['Kiba'])
  assert.deepEqual(Object.values(previews).sort(),[0,1,2,3,4,5,6,7,8,9])
  const atlas=readFileSync(new URL('../public/art/frames-weapons.webp',import.meta.url))
  assert.equal(atlas.toString('ascii',12,16),'VP8L')
  assert.equal((atlas.readUInt32LE(21)&16383)+1, 218*10)
  assert.equal(((atlas.readUInt32LE(21)>>14)&16383)+1,282)
})
