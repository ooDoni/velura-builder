// Bundle the Builder and its assets into the Sites Worker.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { PNG } from 'pngjs'
import cards from '../src/data/cards.json' with { type: 'json' }
import sprites from '../src/data/sprites.json' with { type: 'json' }
import { build } from 'esbuild'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'

const types = {
  '.webp': 'image/webp', '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.txt': 'text/plain',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2',
}
// Windows has a different convert.exe; always require ImageMagick explicitly there.
const converter = process.env.IMAGEMAGICK_BIN || (process.platform === 'win32' ? 'magick' : 'convert')
// Offer captures come from players' screens. An old checkout may still hold
// them, so drop the copies that the static build picked up. They never ship.
for (const name of readdirSync('dist/art/cards')) {
  if (/-(?:hand|wisp)\.png$/.test(name)) rmSync('dist/art/cards/' + name)
}
const files = readdirSync('dist', { recursive: true }).map(name => name.replaceAll('\\', '/')).filter(name =>
  !/^(?:server|drizzle|\.openai)\//.test(name) && statSync('dist/' + name).isFile())
const assets = {}
for (const name of files) {
  // The hosted app targets modern browsers. Keep only the WOFF2 source
  // for each font face, leaving the static and offline builds untouched.
  if (name.endsWith('.woff')) continue
  const type = types[extname(name)]
  assert(type, name)
  const binary = !type.startsWith('text/') && !type.includes('svg')
  let contents = readFileSync('dist/' + name, binary ? 'base64' : 'utf8')
  if (name.endsWith('.css')) {
    contents = contents.replace(/(format\("woff2"\)),url\([^)]+\.woff\) format\("woff"\)/g, '$1')
    assert(!contents.includes('.woff)'), 'Unexpected WOFF fallback in bundled CSS')
  }
  assets['/' + name] = [binary ? type : type + '; charset=utf-8', contents, binary]
}
assets['/index.html'][1] = assets['/index.html'][1].replace('<head>', '<head><meta name="velura-build-service" content="1">')
// Pack the native cards, atlas PNGs, outfits, emblem and wordmark as lossless WebP in the hosted Worker.
// Preserve their native PNGs in the repository, static build and offline Builder.
const switches = new Map()
const inventory = {}
// Sharing repeated borders and paper across cards of the same rarity keeps
// the lossless library within the Worker limit. Each browser loads a sheet once.
// Steel Tempest is one pixel taller than the other Paths, so it gets its own sheet.
const groups = Map.groupBy(cards.filter(c => sprites[c.name]?.card), c => c.rarity + (sprites[c.name].height || 336))
for (const entries of groups.values()) {
  for (let start = 0; start < entries.length; start += 12) {
    const rows = entries.slice(start, start + 12).map(c => sprites[c.name])
    const height = rows[0].height || 336
    const sheet = new PNG({ width: 236, height: height * rows.length })
    rows.forEach(({ card, icon }, index) => {
      const frame = PNG.sync.read(readFileSync('dist' + card))
      assert.equal(frame.height, height)
      assert.equal(frame.width, sheet.width)
      PNG.bitblt(frame, sheet, 0, 0, 236, height, 0, index * height)
      switches.set(icon, icon.replace('.png', '.svg'))
      delete assets[icon]
      delete assets[card]
    })
    const options = { input: sheet.data, maxBuffer: sheet.data.length + 1024 }
    const webp = execFileSync(converter, ['-size', '236x' + sheet.height, '-depth', '8', 'rgba:-',
      '-define', 'webp:lossless=true', '-define', 'webp:exact=true', '-define', 'webp:method=6',
      '-quality', '90', 'webp:-'], options)
    const decoded = execFileSync(converter, ['webp:-', '-depth', '8', 'rgba:-'], { ...options, input: webp })
    assert(decoded.equals(sheet.data), 'Card sheet changed in conversion')
    const path = '/art/cards/sheet-' + createHash('sha256').update(webp).digest('hex').slice(0, 16) + '.webp'
    assets[path] = ['image/webp', webp.toString('base64'), true]
    rows.forEach(({ card }, index) => {
      switches.set(card, path + '#' + index * height + ',' + sheet.height)
      inventory[card] = [path, index * height, height, sheet.height]
    })
  }
}
for (const name of files.filter(file => /^art\/(?:outfits\/[a-z0-9-]+|atlas-[a-z]+|moon|velura)\.png$/.test(file))) {
  const src = '/' + name
  const dest = src.replace(/\.png$/, '.webp')
  const options = ['-define', 'webp:method=6', '-quality', '90']
  const source = ['dist/' + name]
  const encode = args => execFileSync(converter, [...source, '-define', 'webp:lossless=true',
    '-define', 'webp:exact=true', ...args, 'webp:-'])
  const rgba = (source, input) => execFileSync(converter, [source, '-depth', '8', 'rgba:-'], {
    input, maxBuffer: 4 * 1024 * 1024,
  })
  const pixels = rgba('dist/' + name)
  let webp = encode(options)
  // Some ImageMagick versions change isolated pixels below quality 100.
  // Use the slower encoder only when the first pass differs.
  if (!pixels.equals(rgba('webp:-', webp))) {
    webp = encode(['-define', 'webp:method=6', '-quality', '100'])
    assert(pixels.equals(rgba('webp:-', webp)), name + ' changed in conversion')
  }
  switches.set(src, dest)
  assets[dest] = ['image/webp', webp.toString('base64'), true]
  delete assets[src]
}
for (const asset of Object.values(assets)) {
  if (!asset[2]) asset[1] = asset[1].replace(/\/art\/(?:(?:cards|outfits)\/[a-z0-9-]+|atlas-[a-z]+|moon|velura)\.png/g, path => switches.get(path) ?? path)
}
assets['/index.html'][1] = assets['/index.html'][1].replace('type="image/png" href="/art/moon.webp"', 'type="image/webp" href="/art/moon.webp"')
// The hosting project file stays out of the public repository.
if (existsSync('.openai/hosting.json')) {
  mkdirSync('dist/.openai', { recursive: true })
  cpSync('.openai/hosting.json', 'dist/.openai/hosting.json')
}
cpSync('drizzle', 'dist/drizzle', { recursive: true })
await build({
  entryPoints: ['worker/index.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  outfile: 'dist/server/index.js',
  plugins: [{
    name: 'velura-assets',
    setup(builder) {
      builder.onResolve({ filter: /^velura:inventory$/ }, () => ({ namespace: 'inventory', path: 'cards' }))
      builder.onLoad({ filter: /.*/, namespace: 'inventory' }, () => ({
        loader: 'json', contents: JSON.stringify(inventory),
      }))
      builder.onResolve({ filter: /^velura:assets$/ }, () => ({ namespace: 'velura', path: 'assets' }))
      builder.onLoad({ filter: /.*/, namespace: 'velura' }, () => ({
        loader: 'json', contents: JSON.stringify(assets),
      }))
    },
  }],
})
const bytes = gzipSync(readFileSync('dist/server/index.js')).byteLength
console.log('Worker assets', files.length, 'compressed bytes', bytes)
assert(bytes < 10 * 1024 * 1024)
