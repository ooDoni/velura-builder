// Preserve the 8 px border of the Pulse tooltip. Skip both the text and game scene.
import { PNG } from 'pngjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const path = process.argv[2] ?? 'scratch/originals/s06.png'
const image = PNG.sync.read(readFileSync(path))
assert.equal(image.width, 1920)
const border = new PNG({ width: 298, height: 112 })
for (const [x, y, w, h] of [
  [0, 1, 298, 7],
  [0, 104, 298, 7],
  [0, 8, 8, 96],
  [290, 8, 8, 96],
]) {
  PNG.bitblt(image, border, 1445 + x, 590 + y, w, h, x, y)
}
writeFileSync('public/art/frames-tip.png', PNG.sync.write(border))
