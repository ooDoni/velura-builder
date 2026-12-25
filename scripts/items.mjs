// Regenerate from the unscaled game captures, e.g. node scripts/items.mjs scratch/originals
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { PNG } from 'pngjs'

const folder = process.argv[2] || 'scratch/originals'
const frames = new Map()

// Only labelled items. The Jian tooltip shows the Moonstone binding in b06.
// The equipped crown is identified by b07 and the red pouch by r02 and r03.
// b12 labels the outfit and its three crafting materials.
const items = {
  Jian: ['b06', 285, 532, 33],
  'Stormwake Crown': ['b06', 1059, 400, 31],
  'Omamori of Safe Roads': ['b06', 1210, 459, 31],
  String: ['b12', 616, 349, 32],
  'Coarse Fur': ['b12', 616, 399, 32],
  'Tempering Cinder': ['b12', 616, 449, 32],
}

// The other occupied positions have no visible name tooltip. Keep them
// separate from named artwork and from the silhouettes of empty slots.
const slots = {
  Face: ['b06', 1130, 400, 31],
  Arms: ['b06', 1268, 400, 31],
  Pants: ['b06', 1059, 459, 31],
  Legs: ['b06', 1105, 459, 31],
  'Charm 1': ['b06', 1163, 459, 31],
}

function cropGroup(regions) {
  const output = {}
  for (const [name, [id, x, y, size]] of Object.entries(regions)) {
    if (!frames.has(id)) {
      const frame = PNG.sync.read(readFileSync(join(folder, id + '.png')))
      assert.deepEqual([frame.width, frame.height], [1475, 812], id + ' must be unscaled')
      frames.set(id, frame)
    }
    const frame = frames.get(id)
    const tile = new PNG({ width: size, height: size })
    PNG.bitblt(frame, tile, x, y, size, size, 0, 0)
    const encoded = PNG.sync.write(tile, { deflateLevel: 9 }).toString('base64')
    const decoded = PNG.sync.read(Buffer.from(encoded, 'base64'))
    for (let row = 0; row < size; row++) {
      const start = ((y + row) * frame.width + x) * 4
      const expected = frame.data.subarray(start, start + size * 4)
      const actual = decoded.data.subarray(row * size * 4, (row + 1) * size * 4)
      assert(actual.equals(expected), name + ' pixel mismatch at row ' + row)
    }
    output[name] = 'data:image/png;base64,' + encoded
  }
  return output
}

const sprites = { items: cropGroup(items), slots: cropGroup(slots) }
writeFileSync('src/data/item-sprites.json', JSON.stringify(sprites, null, 2) + '\n')
