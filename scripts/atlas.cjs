// Bundle only the portrait rectangles used by the UI. The source captures and
// player interface stay outside the public bundle. Pixel sizes are native.
const fs = require('node:fs')
const path = require('node:path')
const { PNG } = require('pngjs')

const [journal, screenshots] = process.argv.slice(2)
if (!journal || !screenshots) throw new Error('Expected the Journal directory and map capture directory')
const dest = id => path.join('public/art', 'atlas-' + id.replaceAll('-', '') + '.png')
const entries = JSON.parse(fs.readFileSync(path.join(journal, 'npcs.json')))
for (const id of [
  'akagane', 'gennai', 'genji', 'gensai', 'hanbei', 'hayate', 'hayato', 'isao',
  'kokoro', 'mo-yuan', 'mumyo', 'okuri', 'rensai', 'sorae', 'tsubaki', 'vaelor', 'yoichi',
]) {
  const person = entries.find(p => p.id === id)
  if (!person || person.portraitPartial) throw new Error('Missing full portrait of ' + id)
  fs.copyFileSync(path.join(journal, person.portrait), dest(id))
}

// Prefer unselected icons from adjacent screenshots so no pointer or tooltip
// is included. Inei's frame is visible only up to the pointer on the right.
const slots = {
  inei:     [43, 986, 364, 23, 28],
  jinza:    [41, 1138, 679, 27, 27],
  kokushin: [31, 585, 784, 27, 27],
  nenji:    [39, 1183, 445, 27, 27],
  regardo:  [31, 667, 583, 27, 27],
  rokuro:   [24, 799, 494, 27, 27],
  tenzen:   [27, 915, 544, 27, 27],
  tsumuji:  [23, 878, 532, 27, 27],
}
for (const [id, [file, x, y, width, height]] of Object.entries(slots)) {
  const input = PNG.sync.read(fs.readFileSync(path.join(screenshots, file+'.png')))
  const slot = new PNG({ width, height })
  PNG.bitblt(input, slot, x, y, width, height, 0, 0)
  fs.writeFileSync(dest(id), PNG.sync.write(slot))
}
