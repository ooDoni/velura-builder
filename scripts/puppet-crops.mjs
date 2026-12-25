// Lossless crops from the two user-supplied crafting screenshots.
// node scripts/puppet-crops.mjs <folder-containing-originals>
import { PNG } from 'pngjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const source = process.argv[2]
if (!source) throw new Error('Supply the original screenshot folder.')
const entries = [
  ['The Black Puppet', 'black-puppet', 222, 146, 651, 492],
  ['The Black Puppet, Bare Hands', 'black-puppet-bare-hands', 232, 150, 652, 497],
]
const sprites = JSON.parse(readFileSync('src/data/outfit-sprites.json', 'utf8'))
for (const [name, slug, left, top, width, height] of entries) {
  const original = PNG.sync.read(readFileSync(join(source, slug + '-original.png')))
  assert.deepEqual([original.width, original.height], [width, height], name)
  const crop = new PNG({ width: 198, height: 198 })
  for (let y = 0; y < 198; y++) {
    const x0 = y < 99 ? 0 : 50, x1 = y < 99 ? 198 : 148
    for (let x = x0; x < x1; x++) {
      // Exclude the blue panel beyond the rounded corners of the block model.
      const edge = Math.min(x - x0, x1 - 1 - x)
      const vertical = y < 99 ? Math.min(y, 98 - y) : 197 - y
      if (edge + vertical < 3) continue
      const offset = ((top + y) * original.width + left + x) * 4
      crop.data.set(original.data.subarray(offset, offset + 4), (y * 198 + x) * 4)
    }
  }
  const destination = '/art/outfits/' + slug + '.png'
  writeFileSync('public' + destination, PNG.sync.write(crop))
  sprites[name] = destination
  console.log(name + ': 198 × 198, original pixels, transparent background')
}
writeFileSync('src/data/outfit-sprites.json', JSON.stringify(sprites, null, 2) + '\n')
