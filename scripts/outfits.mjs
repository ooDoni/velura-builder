// node scripts/outfits.mjs /path/to/screenshots /path/to/output
import { PNG } from 'pngjs'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { outfitCrop } from '../src/outfitCrop.js'
const [, , input, dir] = process.argv
mkdirSync(dir, {recursive:true})
for (const file of readdirSync(input).filter(f => /\.png$/i.test(f))) {
  const crop = outfitCrop(PNG.sync.read(readFileSync(join(input,file))))
  if (!crop) continue
  const name = crop.name || 'review-' + file.slice(0,-4)
  console.log(file, name)
  writeFileSync(join(dir,name+'.png'), PNG.sync.write({...crop, data:Buffer.from(crop.data)}))
}
