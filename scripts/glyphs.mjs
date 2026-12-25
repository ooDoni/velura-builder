// node scripts/glyphs.mjs [path/to/n11.png]
// Read the unscaled 587 × 882 Vesper panel. No game screenshots are needed at runtime.
import { PNG } from 'pngjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const path = process.argv[2] ?? new URL('../scratch/originals/n11.png', import.meta.url)
const image = PNG.sync.read(readFileSync(path))
assert.equal(image.width, 587)
assert.equal(image.height, 882)

function rgb(x, y) {
  const i = (image.width * y + x) * 4
  return Array.from(image.data.subarray(i, i + 3))
}

function crop(left, top, width, height, separate) {
  const out = new PNG({ width, height })
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = separate(rgb(left + x, top + y), left + x, top + y)
      if (value) out.data.set(value, (y * width + x) * 4)
    }
  }
  return 'data:image/png;base64,' + PNG.sync.write(out).toString('base64')
}

// Sample the surrounding panel for each symbol, then undo its contribution to
// antialiased edges. Opaque pixels keep the exact ink from the screenshot.
const parchment = [206, 199, 186]
const karma = [190, 178, 154]
const iron = [123, 120, 114]
function symbol(x, y, ink = parchment, size = 16) {
  const surrounding = []
  for (let i = -1; i <= size; i++) {
    surrounding.push(rgb(x - 1, y + i), rgb(x + size, y + i))
    surrounding.push(rgb(x + i, y - 1), rgb(x + i, y + size))
  }
  const base = ink.map((_, c) => {
    const sorted = surrounding.map((p) => p[c]).sort((a, b) => a - b)
    return sorted[Math.floor(sorted.length / 2)]
  })
  return crop(x, y, size, size, (pixel) => {
    const opacity = ink.map((value, i) => (pixel[i] - base[i]) / (value - base[i]))
    const alpha = opacity.sort((a, b) => a - b)[1]
    if (alpha <= 0.028) return null
    if (alpha > 0.95) return [...pixel, 255]
    return [...ink, Math.round(255 * alpha)]
  })
}

const character = {
  grace: symbol(37, 217, karma),
  malice: symbol(37, 237, karma),
  Remnants: symbol(37, 257, karma),
  Sinew: symbol(37, 314),
  Breath: symbol(37, 335),
  Resolve: symbol(37, 356),
  Vitality: symbol(37, 377),
  Mushin: symbol(37, 398),
}

const inventory = {
  damage: symbol(37, 743),
  postureDamage: symbol(37, 763),
  posture: symbol(37, 783),
  pulse: symbol(37, 803),
  fallResistance: symbol(37, 823),
  reduction: symbol(299, 743),
  health: symbol(299, 763),
  blood: symbol(299, 783),
  lifesteal: symbol(299, 803),
  heatResistance: symbol(299, 823),
  coldResistance: symbol(365, 666),
  stormResistance: symbol(429, 666),
  bleedResistance: symbol(493, 666),
  toxinResistance: symbol(299, 688),
  injuryResistance: symbol(429, 688),
  speed: symbol(37, 688),
}

const slots = {
  Head: symbol(54, 480, iron, 24),
  Face: symbol(146, 480, iron, 24),
  Neck: symbol(206, 480, iron, 24),
  Outfit: symbol(266, 480, iron, 24),
  Arms: symbol(326, 480, iron, 24),
  Shoulders: symbol(386, 480, iron, 24),
  Pants: symbol(54, 556, iron, 24),
  Legs: symbol(114, 556, iron, 24),
  // n11 has a filled first charm. Both early slots use the same bag in r02.
  'Charm 2': symbol(250, 556, iron, 24),
  'Charm 3': symbol(310, 556, iron, 24),
}

// Keep the original lunar texture and dark faces. Mask the central number,
// which is painted separately by the live Canto control.
const phases = [
  [352, 115],
  [363, 95],
  [376, 80],
  [398, 72],
  [420, 72],
  [442, 80],
  [455, 95],
  [466, 115],
]
const moons = crop(343, 63, 132, 61, (pixel, x, y) => {
  const distance = Math.min(...phases.map(([cx, cy]) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy)))
  if (distance > 8.9) return null
  if (distance < 7.9 || pixel[0] > 100) return [...pixel, 255]
  return [...pixel, Math.round(255 * (8.9 - distance))]
})

// The centre red mark includes its own glow. Remove the green forest behind it.
const star = crop(398, 188, 23, 26, ([r, g, b]) => {
  if (r < 23 || r < g * 1.05) return null
  const alpha = Math.min(1, (r - 14) / 61)
  return [Math.round(14 + (r - 14) / alpha), g, b, Math.round(255 * alpha)]
})

// Footer symbols have dark ink on parchment, unlike the character panel.
const card = {}
for (const [name, slug, left] of [
  ['postureDamage', 'giant-slayer', 97],
  ['posture', 'wind-cutter', 104],
  ['pulse', 'attunement', 104],
  ['health', 'tailwind', 104],
  ['blood', 'butcher', 104],
  ['speed', 'light-step', 101],
  ['fallResistance', 'featherweight', 120],
]) {
  const original = PNG.sync.read(readFileSync('public/art/cards/' + slug + '-card.png'))
  const out = new PNG({ width: 15, height: 15 })
  PNG.bitblt(original, out, left, 296, 15, 15, 0, 0)
  card[name] = 'data:image/png;base64,' + PNG.sync.write(out).toString('base64')
}
const data = { character, inventory, slots, moons, star, card }
writeFileSync(new URL('../src/data/glyphs.json', import.meta.url), JSON.stringify(data, null, 2) + '\n')
