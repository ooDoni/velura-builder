import test from 'node:test'
import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import assert from 'node:assert/strict'
import { bounds, fit, overview, zoomLimit, terrain, overlappingPins, pinSize, moveCamera, regionLabels } from '../src/atlas.js'
import { places, layers, pendingShrines, regions, localAreas, areas } from '../src/data/atlas.js'

test('the atlas lists 16 travel destinations and pins only confirmed shrines', () => {
  assert.equal(new Set(places.map(p => p.id)).size, places.length)
  assert.deepEqual(Object.keys(layers), ['shrine', 'trainer', 'person'])
  assert.deepEqual(Object.keys(layers).map(id => places.filter(p => p.layer === id).length), [15,31,7])
  assert.deepEqual(pendingShrines, ['Weeping Grove'])
  for (const p of places) {
    assert.ok(!pendingShrines.includes(p.name))
    assert.ok(p.x >= bounds.x && p.x <= bounds.x + bounds.w)
    assert.ok(p.y >= bounds.y && p.y <= bounds.y + bounds.h)
    assert.ok(!p.detail && !p.capture)
  }
  assert.equal(places.filter(p => p.url?.startsWith('https://trello.com/c/')).length, 14)
})

test('portrait assets keep native Journal or map resolution and stable trainer links', () => {
  const people = places.filter(p => p.layer !== 'shrine')
  assert.deepEqual(people.filter(p => !p.portrait).map(p => p.id), ['kaede'])
  const portraits = people.filter(p => p.portrait).map(p => p.portrait)
  assert.equal(new Set(portraits).size, 37)
  const images = portraits.map(file => PNG.sync.read(readFileSync('public' + file)))
  assert.ok(images.every(p => p.width > 20 && p.height > 20))
  assert.equal(images.filter(p => p.width === 54 && p.height === 54).length, 17)
  assert.equal(people.find(p => p.id === 'isao').skill, 'Stalker')
  assert.equal(people.find(p => p.id === 'mo-yuan').alias, 'MoYuan')
})

test('independent screen captures agree with marker placement across zoom levels', () => {
  // Each transform maps native terrain pixels to the capture's UI coordinates.
  const checks = [
    ['itomaki', 0.400015, 0.399914, -1.38, -602.11, 152, 627],
    ['remiel', 0.400028, 0.399923, -19.40, -602.13, 148, 596],
    ['raika', 0.400020, 0.399920, -17.39, -602.13, 155, 552],
    ['uroko', 0.400028, 0.399926, -81.41, -596.15, 198, 515],
    ['ochiba', 0.400017, 0.399929, -82.39, -605.17, 350, 452],
    ['hoshimi', 0.320043, 0.319886, -512.74, -453.00, 803, 316],
    ['whitedragon', 0.319300, 0.319943, 19.80, -41.35, 696, 225],
    ['toragami', 0.319305, 0.320058, 22.76, -36.54, 605, 251],
    ['daichi', 0.319300, 0.320048, 19.76, -43.52, 578, 229],
    ['kagenori', 0.399931, 0.399980, -208.26, -622.28, 470, 484],
    ['the-great-owl', 0.400094, 0.399897, -469.54, -637.06, 502, 305],
    ['soen', 0.400099, 0.399878, -477.55, -639.01, 517, 164],
    ['area-mirror-basin', 0.320271, 0.319593, -138.45, -786.32, 372, 171],
    ['area-kogane-pass', 0.320117, 0.319877, -570.20, -641.96, 381, 134],
    ['area-yukimori-woods', 0.320254, 0.319406, -192.46, -67.76, 310, 137],
    ['the-crossing', 0.399925, 0.399925, 20.72, -634.17, 378, 423],
    ['mirror-basin-shrine', 0.400075, 0.4, -442.48, -687.31, 194.5, 509],
    ['miwa-outpost', 0.400075, 0.4, -442.48, -687.31, 523, 500.5],
    ['tsukiyado', 0.39995, 0.3996, -1016.16, -630.23, 604, 286],
    ['the-treehouse', 0.25595, 0.25585, -268.76, -306.49, 180.5, 137.5],
    ['kokoro', 0.7223, 0.7224, -276.45, -1295.71, 529.5, 375.5],
  ]
  for (const [id, sx, sy, dx, dy, x, y] of checks) {
    const pin = [...places, ...areas].find(p => p.id === id)
    const screenX = (pin.x - terrain.x) * 4700 / terrain.w * sx + dx
    const screenY = (pin.y - terrain.y) * 4250 / terrain.h * sy + dy
    assert.ok(Math.hypot(screenX - x, screenY - y) < 1.5, id)
  }
})

test('only labels move to avoid individual icons, from mobile overview to maximum zoom', () => {
  const original = structuredClone(places)
  for (const w of [250, 300, 410, 620, 798]) {
    const size = { w, h: 700 }
    const maxZoom = zoomLimit(size)
    for (const zoom of [1, 2.3, 4, 7, maxZoom]) {
      const scale = fit(size) * zoom
      const labels = regionLabels(areas, places, scale)
      assert.equal(labels.length, new Set(labels.map(p => p.id)).size)
      if (zoom === maxZoom) assert.equal(labels.length, areas.length)
      for (const p of places) {
        const nearby = overlappingPins(places, p, scale)
        if (zoom === maxZoom) assert.deepEqual(nearby, [])
        for (const label of labels) {
          const distance = Math.max(Math.abs(label.x - p.x), Math.abs(label.y - p.y)) * scale
          assert.ok(distance > pinSize(scale) / 2 + 10, label.name)
        }
      }
    }
  }
  assert.deepEqual(places, original)
})

test('zoom preserves its target, pan is bounded, and zooming all the way out centers the map', () => {
  const size = { w: bounds.w, h: bounds.h }
  const twice = moveCamera(overview, size, 2, { x: 90, y: 80 })
  assert.deepEqual(twice, { zoom: 2, x: overview.x + 45, y: overview.y + 40 })
  const corner = moveCamera(twice, size, 1, { x: 0, y: 0 }, { x: 999, y: 999 })
  assert.equal(corner.x, bounds.x + bounds.w / 4)
  assert.deepEqual(moveCamera(corner, size, .01), overview)
})

test('a covered marker can be selected through a visible neighbor without merging their positions', () => {
  const jinza = places.find(p => p.id === 'jinza')
  const miwa = places.find(p => p.id === 'miwa-outpost')
  assert.notEqual(jinza.x, miwa.x)
  assert.deepEqual(overlappingPins(places, jinza, 3.2), [miwa])
  assert.deepEqual(overlappingPins(places, miwa, 3.2), [jinza])
  assert.deepEqual(overlappingPins(places.filter(p => p.layer !== 'shrine'), jinza, 3.2), [])
  const hoshimi = places.find(p => p.id === 'hoshimi')
  const inei = places.find(p => p.id === 'inei')
  assert.deepEqual(overlappingPins(places, hoshimi, 3.2), [inei])
  assert.deepEqual(overlappingPins(places, null, 1), [])
  assert.deepEqual(overlappingPins(places, localAreas[0], 1), [])
})

test('The five-by-five terrain grid loads only the 21 real land tiles while zooming',async()=>{
  const { visibleTiles, terrain } = await import('../src/atlas.js')
  const {default:paths}=await import('../src/data/terrain.json',{with:{type:'json'}})
  const size={w:774,h:648}
  assert.equal(visibleTiles(overview,size).length,0)
  const seen=new Set()
  for(let row=0;row<5;row++) for(let col=0;col<5;col++){
    const view={zoom:10,x:terrain.x+(col+.5)*terrain.w/5,y:terrain.y+(row+.5)*terrain.h/5}
    const tiles=visibleTiles(view,size)
    if(paths[row*5+col]) assert.ok(tiles.some(tile=>tile.i===row*5+col))
    for(const {i} of tiles) {
      assert.equal(paths[i],'/art/atlas-'+i+'.webp')
      seen.add(i)
    }
  }
  assert.equal(seen.size,21)
})

test('All eight region labels match the full-map capture and can be focused on small screens', () => {
  const expected = {
    'Kanzan Highlands': [387,106], 'Northern Crags': [365,235], 'Verdant Hollow': [468,281],
    'Rocky Cliffs': [287,324], 'Eastern Reach': [548,303], Mournwood: [468,424],
    'The Grey Plateau': [305,525], 'The Sajin Wastes': [767,424],
  }
  assert.deepEqual(regions.map(p => p.name), Object.keys(expected))
  for (const { name, x, y } of regions) {
    const [cx, cy] = expected[name]
    assert.ok(Math.abs((x - terrain.x) / terrain.w * 4700 * 0.163875 + 136.63 - cx) < 1)
    assert.ok(Math.abs((y - terrain.y) / terrain.h * 4250 * 0.1637 - 42.52 - cy) < 1)
    assert.ok(regionLabels(areas, places, 2.1).some(p => p.name === name))
  }
})

test('the 30 local names have distinct links and can all be focused without adding visits', () => {
  assert.equal(localAreas.length, 30)
  assert.equal(areas.length, 38)
  assert.equal(new Set([...places, ...areas].map(p => p.id)).size, places.length + areas.length)
  assert.ok(places.some(p => p.id === 'cinderfall' && p.layer === 'shrine'))
  assert.ok(localAreas.some(p => p.id === 'area-cinderfall'))
  assert.equal(areas.find(p => p.id === 'the-sajin-wastes').alias, 'Restless')
  for (const scale of [2.08, 2.6, 3.2]) {
    assert.deepEqual(regionLabels(areas, places, scale).map(p => p.id), areas.map(p => p.id))
  }
  for (const area of areas) {
    const [focused] = regionLabels(areas, places, area.local ? 3.2 : 2.1, area)
    assert.equal(focused.id, area.id)
    assert.equal(focused.layer, 'region')
  }
})
