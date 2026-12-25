// Rebuild the images from the matching 1920 x 1057 crafting screens.
// The pane is the same in every shot. A single lossless strip shares its background.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import assert from 'node:assert/strict'
import positions from '../src/data/weapon-previews.json' with {type:'json'}

const folder = process.argv[2]
assert(folder, 'Pass the directory containing the Kuroe and Tetsugen captures')
const screens = {
  Raiun:29, 'Jian Han':31, Kokuryu:32, Nagigama:34, Tsukikage:35,
  Kurogane:37, 'Night Tanto':38, 'Recurve Bow':39, Shakujo:40,
  'Bone Maws':'t5',
}
const strip = new PNG({width:218 * Object.keys(screens).length, height:282})
for (const [weapon,number] of Object.entries(screens)) {
  const key = typeof number === 'number' ? 'k' + number : number
  const shot = PNG.sync.read(readFileSync(join(folder,key+'.png')))
  assert.deepEqual([shot.width,shot.height],[1920,1057],weapon)
  PNG.bitblt(shot, strip, 996,420,218,282,218*positions[weapon],0)
}
const data = execFileSync('convert',['png:-','-quality','100','-define','webp:lossless=true','-define','webp:method=6','webp:-'], {input:PNG.sync.write(strip)})
const pixels = execFileSync('convert',['webp:-','-depth','8','rgba:-'],{input:data,maxBuffer:3*1024*1024})
assert(pixels.equals(strip.data),'Crafting preview pixels changed')
writeFileSync('public/art/frames-weapons.webp', data)
