// Offer captures (hand, wisp) are private evidence. Keep them out of public/.
// Rebuild the lossless sprite library from the player's unscaled screenshots.
// r05–r38 refer to the older inventory series. n01–n10 are the five hands
// followed by the five opened cards. u01–u12 are six Wind Dancer hands and
// six inventory details. The rest of each screenshot stays local.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import assert from 'node:assert/strict'
import cards from '../src/data/cards.json' with { type: 'json' }

const folder = process.argv[2] || 'scratch/originals'
const out = 'public/art/cards'
const inventory = [
  'Honest Footing',
  'Beastbane',
  'Old Foes',
  'Trophy Taker',
  'Giant Slayer',
  'Lionheart',
  'Anger',
  'Measured Strikes',
  'Dread',
  'Relentless',
  'Warlord',
  'Reversal',
  'Steeled',
  'Shatterpoint',
  'Tempered Guard',
  'Stone Face',
  'Measured Guard',
  'Mire',
  'Pain Endures',
  'Settled Stance',
  'Thick Skin',
  'Butcher',
  'Cull the Weak',
  'Light Step',
  'Slip the Noose',
  'Attunement',
  'Ready Spirit',
  'Featherweight',
  'Spoils Sense',
  'Sheathed Edge',
  'Sanguine',
  'Momentum Edge',
  'Guardian',
  'Steadfast',
]
const latest = ['Edge of the Gale', 'Gale Step', 'Tailwind', 'Wind Cutter', 'Tidewalker']
const hands = {
  Tidewalker: ['n01', 319, 308, 420, 401],
  "Forager's Luck": ['n01', 750, 275, 420, 396],
  'Shield Bearer': ['n01', 1180, 300, 420, 426],
  Tailwind: ['n02', 255, 235, 336, 332],
  'Wind Cutter': ['n02', 600, 220, 336, 317],
  'Gust Wall': ['n02', 945, 235, 336, 332],
  Slipstream: ['n03', 255, 235, 336, 332],
  'Edge of the Gale': ['n03', 600, 201, 336, 355],
  'Gale Step': ['n04', 255, 235, 336, 350],
  'Pressing On': ['u01', 319, 304, 420, 393],
  'Patient Guard': ['u01', 750, 271, 420, 413],
  'Echoed Strike': ['u01', 1180, 305, 420, 392],
  'Steel Tempest': ['u02', 319, 310, 420, 472],
  'Whirling Leaves': ['u04', 319, 303, 420, 394],
  'Red Leaves': ['u06', 1180, 302, 420, 395],
  'Divine Gale': ['u03', 1180, 304, 420, 393],
  'Hisagi Draw': ['u05', 319, 307, 420, 366],
  'Full Sail': ['u05', 750, 299, 420, 355],
  'Eye of the Storm': ['u06', 750, 283, 420, 378],
}
const sprites = {}
const checks = []
mkdirSync(out, { recursive: true })
function source(key) {
  return PNG.sync.read(readFileSync(folder + '/' + key + '.png'))
}
function saveCut(name, type, frame, x, y, width, height) {
  assert(cards.some((c) => c.name === name))
  const dest = new PNG({ width, height })
  PNG.bitblt(frame, dest, x, y, width, height, 0, 0)
  const url =
    '/art/cards/' + name.toLowerCase().replaceAll("'", '').replaceAll(' ', '-') + '-' + type + '.png'
  writeFileSync('public' + url, PNG.sync.write(dest, { deflateLevel: 9 }))
  // Independently verify the bytes of every row in the saved file.
  const result = PNG.sync.read(readFileSync('public' + url))
  for (let i = 0; i < height; i++) {
    const index = ((y + i) * frame.width + x) * 4
    assert(
      frame.data
        .subarray(index, index + width * 4)
        .equals(result.data.subarray(i * width * 4, (i + 1) * width * 4)),
      name + ' / ' + type + ' / row ' + i,
    )
  }
  checks.push({ name, type, pixels: width * height })
  sprites[name] ??= {}
  sprites[name][type] = url
}
for (const [items, letter, start] of [
  [inventory, 'r', 5],
  [latest, 'n', 6],
]) {
  for (const [n, name] of items.entries()) {
    const frame = source(letter + String(n + start).padStart(2, '0'))
    assert.equal(frame.width, 1920)
    assert.equal(frame.height, 1057)
    saveCut(name, 'card', frame, 1334, 149, 236, 336)
    saveCut(name, 'icon', frame, 1392, 200, 120, 116)
  }
}
// The new inventory captures were cropped independently before upload.
for (const [name, id, x, y, height = 336] of [
  ['Echoed Strike', 'u07', 47, 63],
  ['Steel Tempest', 'u08', 41, 48, 337],
  ['Divine Gale', 'u09', 88, 79],
  ['Whirling Leaves', 'u10', 42, 47],
  ['Full Sail', 'u11', 16, 42],
  ['Hisagi Draw', 'u12', 55, 52],
]) {
  const frame = source(id)
  saveCut(name, 'card', frame, x, y, 236, height)
  saveCut(name, 'icon', frame, x + 58, y + 51, 120, 116)
  if (height !== 336) sprites[name].height = height
}
for (const [name, [id, ...bounds]] of Object.entries(hands)) {
  saveCut(name, 'hand', source(id), ...bounds)
}
for (const [name, id, cx, cy] of [
  ["Forager's Luck", 'n01', 963, 386],
  ['Shield Bearer', 'n01', 1398, 408],
  ['Gust Wall', 'n02', 1118, 329],
  ['Slipstream', 'n03', 421, 321],
  ['Patient Guard', 'u01', 953, 364],
  ['Eye of the Storm', 'u06', 966, 377],
]) {
  saveCut(name, 'wisp', source(id), cx - 80, cy - 80, 160, 160)
}
// Taizen's files are numbered in upload order. Only the inventory rectangle
// is imported. Several screenshots end a few pixels inside the outer trim.
// Keep those missing pixels transparent without stretching any lettering.
const taizen = process.argv[3] || 'scratch/taizen31'
for (const [name, id, x, y] of [
  ["Practiced Draw", 2, 1, -2],
  ["Cracked Facade", 4, -7, 0],
  ["Dual Flow", 5, -3, -3],
  ["Mirror Mask", 6, 10, 2],
  ["Twin Currents", 7, -3, 4],
  ["Dark Tithe", 8, 0, 3],
  ["Light Returns", 10, -1, 2],
  ["Sealed Fate", 11, 0, 4],
  ["Yin Yang Ward", 12, 5, 7],
  ["Pressing On", 65, 4, 5],
  ["Riposte Timing", 15, -3, -7],
  ["Perfect Form", 17, 9, 12],
  ["Stillwater", 18, 4, 5],
  ["Heavy Hand", 71, 22, 15],
  ["Close Shave", 20, 2, 2],
  ["Edge Discipline", 74, 25, 12],
  ["Pinning Strike", 22, 1, 1],
  ["Thousand Cuts", 75, 29, 9],
  ["Cold Hands", 25, 9, 11],
  ["Blood Harvest", 26, 2, 7],
  ["Finality", 78, 18, 10],
  ["Hamstring", 62, 11, 10],
  ["Plunderer", 31, 2, 2],
  ["Dragonslayer", 32, -3, -1],
  ["Blood Rush", 33, 0, 2],
  ["Quarry", 34, 3, 7],
  ["Relentless Pursuit", 35, 8, 5],
  ["Tracker's Eye", 36, 6, 3],
  ["Saltwater", 38, 6, 6],
  ["Concussion", 40, 9, 2],
  ["Immovable", 44, -3, -1],
  ["Cucco's Wrath", 45, 7, -2],
  ["Sure Hands", 46, 2, 2],
  ["Scars", 47, 0, 8],
  ["Red Leaves", 56, 4, 2],
  ["Keen Eye", 59, 9, 5],
  ["Skinner", 60, 7, 7],
  ["Thick Hide", 61, -1, 6],
  ["War Chest", 64, 25, 11],
  ["Counterweight", 68, 33, 2],
  ["Deflect Flow", 73, 27, 21],
]) {
  const src = PNG.sync.read(readFileSync(taizen + '/' + id + '.png'))
  const frame = new PNG({ width: 236, height: 336, fill: true })
  const left = Math.max(0, x), top = Math.max(0, y)
  const width = Math.min(x + frame.width, src.width) - left
  const height = Math.min(y + frame.height, src.height) - top
  assert(width >= 224 && height >= 327, name)
  PNG.bitblt(src, frame, left, top, width, height, left - x, top - y)
  saveCut(name, 'card', frame, 0, 0, frame.width, frame.height)
  saveCut(name, 'icon', src, x + 58, y + 51, 120, 116)
}
writeFileSync('src/data/sprites.json', JSON.stringify(sprites, null, 2) + '\n')
const panel = source('n06')
for (const [name, frame, x, y, width, height] of [
  ['hover', panel, 1622, 542, 14, 16],
  ['search-icon', panel, 1639, 225, 14, 14],
  ['active', panel, 1623, 783, 12, 14],
  ['inactive', source('r24'), 1623, 430, 12, 14],
]) {
  const cut = new PNG({ width, height })
  PNG.bitblt(frame, cut, x, y, width, height, 0, 0)
  writeFileSync('public/art/frames-' + name + '.png', PNG.sync.write(cut))
}
for (const type of ['card', 'icon', 'hand', 'wisp']) {
  const checked = checks.filter((test) => test.type === type)
  console.log(
    type,
    checked.length,
    'pixel-perfect PNG crops,',
    checked.reduce((n, t) => n + t.pixels, 0),
    'RGBA pixels checked',
  )
}
