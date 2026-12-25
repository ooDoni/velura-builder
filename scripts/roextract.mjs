// Only import the identified files in the manifest. No raw cache, account data,
// unrelated textures or source filenames are served by the website.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import manifest from './roextract.json' with { type: 'json' }
import outfits from '../src/data/outfit-sprites.json' with { type: 'json' }
import { outfitTexture, pairTextures } from '../src/outfitCrop.js'

const [, , input, destination] = process.argv
assert(input, 'Usage: node scripts/roextract.mjs <RoExtract images> [output-map.png]')
const bytes = file => readFileSync(join(input,file))
const load = file => PNG.sync.read(bytes(file))
const uri = file => 'data:image/png;base64,' + bytes(file).toString('base64')
const json = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
const webp = (file, data, params) => execFileSync('convert',
  ['png:-', ...params, '-quality', '89', 'public/art/atlas-' + file + '.webp'], {input:data})

// 940 x 850 tiles matched along both axes. The four blank cells are outside
// the landmass. Keep the full PNG separate from the progressive web tiles.
const map = new PNG({width:4700, height:4250})
const paths = manifest.terrain.map((file,i) => {
  if (!file) return null
  const tile = load(file)
  assert.deepEqual([tile.width,tile.height],[940,850])
  PNG.bitblt(tile,map,0,0,940,850,i%5*940,Math.floor(i/5)*850)
  webp(i,bytes(file),[])
  return '/art/atlas-' + i + '.webp'
})
json('src/data/terrain.json',paths)
const full = PNG.sync.write(map)
if (destination) writeFileSync(destination,full)
webp('overview',full,['-resize','1175x1063'])

for (const [name,[shirt,pants]] of Object.entries(manifest.outfits)) {
  const top = outfitTexture(load(shirt)), bottom = outfitTexture(load(pants))
  const combined = pairTextures(top,bottom)
  // The same opaque white mannequin as in Kuroe's preview. Leave the area
  // around the legs transparent. Pants cover the torso under the shirt.
  const pixels = combined.data
  for(let y=0;y<256;y++) for(let x=y<128?0:64;x<(y<128?256:192);x++){
    const i=4*(256*y+x)
    const under=y<128 && x>=64 && x<192 ? bottom.data[i+3]/255 : 0
    const alpha=pixels[i+3]/255
    for(let k=i;k<i+3;k++) {
      const bg=255*(1-under)+bottom.data[k]*under
      pixels[k]=Math.round(pixels[k]*alpha+bg*(1-alpha))
    }
    pixels[i+3]=255
  }
  writeFileSync('public'+outfits[name],PNG.sync.write(combined))
}
for (const [name,file] of Object.entries(manifest.files)) {
  // Lossless repacking drops metadata and profiles from UI PNGs.
  writeFileSync('public/art/'+name+'.png',PNG.sync.write(load(file)))
}
json('src/data/native.json',Object.fromEntries(Object.entries(manifest.glyphs).map(([k,f])=>[k,uri(f)])))
const forge='src/data/forge-sprites.json'
json(forge,{...JSON.parse(readFileSync(forge)),Coin:uri(manifest.coin)})

// Separate archipelago map and the matching red territory overlay.
const chart = new PNG({width:1920,height:1080})
for (const [i,file] of manifest.islands.entries()) {
  const part = load(file)
  assert.deepEqual([part.width,part.height],[960,540])
  PNG.bitblt(part,chart,0,0,960,540,i%2*960,Math.floor(i/2)*540)
}
const islands = PNG.sync.write(chart)
webp('islands',islands,[])
if(process.argv[4]) writeFileSync(process.argv[4],islands)

const flower = new PNG({width:128,height:128})
PNG.bitblt(load(manifest.canto),flower,0,0,128,128,0,0)
const strip = load(manifest.moons)
const moons = new PNG({width:304,height:140})
for (const [i,[x,y]] of [[0,101],[17,51],[69,17],[134,0],[197,17],[250,51],[268,101]].entries())
  PNG.bitblt(strip,moons,(i+1)*36,0,36,36,x,y)
const glyphFile='src/data/glyphs.json'
const encode=png=>'data:image/png;base64,'+PNG.sync.write(png).toString('base64')
json(glyphFile,{...JSON.parse(readFileSync(glyphFile)),star:encode(flower),moons:encode(moons)})

// The inventory paper and border are distinct layers. Tint the paper as in
// the common and rare inventory captures, keeping its original texture.
for(const [type,file] of Object.entries(manifest.card)){
  const card=load(file),paper=load(manifest.paper)
  const tint=type==='common'?[1,.965,.886]:[.936,.968,.92]
  for(let i=0;i<card.data.length;i+=4){
    const alpha=paper.data[i+3]/255
    if(!alpha) continue
    for(let j=0;j<3;j++)card.data[i+j]=Math.round(card.data[i+j]*(1-alpha)+paper.data[i+j]*alpha*tint[j])
    card.data[i+3]=Math.round(255*alpha+card.data[i+3]*(1-alpha))
  }
  execFileSync('convert',['png:-','-quality','94','public/art/frames-card-'+type+'.webp'],{input:PNG.sync.write(card)})
}
