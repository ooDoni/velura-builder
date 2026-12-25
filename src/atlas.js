export const bounds = { x: 159, y: 7, w: 774, h: 648 }
const clamp = (value, min, max) => Math.max(min, Math.min(value, max))
export const overview = { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2, zoom: 1 }
// Miwa Outpost and Jinza are just 12 terrain pixels apart horizontally.
// Allow enough zoom to separate them on narrow phones as well as desktops.
export function zoomLimit(size) {
  return Math.max(16, Math.ceil(20 / fit(size)))
}

export function fit({ w, h }) {
  return Math.min(w / bounds.w, h / bounds.h)
}

export function constrain(view, size) {
  const zoom = clamp(view.zoom, 1, zoomLimit(size))
  const s = fit(size) * zoom
  const dx = Math.max(0, (bounds.w - size.w / s) / 2)
  const dy = Math.max(0, (bounds.h - size.h / s) / 2)
  return {
    zoom,
    x: clamp(view.x, overview.x - dx, overview.x + dx),
    y: clamp(view.y, overview.y - dy, overview.y + dy),
  }
}

// Keep the same world point under the pointer (or pinch midpoint).
export function moveCamera(view, size, factor, from = { x: 0, y: 0 }, to = from) {
  const zoom = clamp(view.zoom * factor, 1, zoomLimit(size))
  return constrain({
    x: view.x + (from.x / view.zoom - to.x / zoom) / fit(size),
    y: view.y + (from.y / view.zoom - to.y / zoom) / fit(size),
    zoom,
  }, size)
}

export function pinSize(scale) {
  return Math.round(clamp(scale * 12, 23, 32))
}

// This only supplies shortcuts in the details panel. Each pin remains an
// independent button at its measured center, including at overview zoom.
export function overlappingPins(pins, selected, scale) {
  if (!selected || selected.layer === 'region') return []
  const span = pinSize(scale) / scale
  return pins.filter(p => p.id !== selected.id &&
    Math.abs(p.x - selected.x) < span && Math.abs(p.y - selected.y) < span)
}

// Move only the text to clear markers. Prioritize the chosen name, then
// region names, then local landmarks as more room becomes available.
const offsets = [0, -16, 16, -32, 32, -48, 48, -60, 60].flatMap(dx =>
  [0, -6, 6, -14, 14, -20, 20, -26, 26, -31, 31, -36, 36, -42, 42, -48, 48]
    .map(dy => ({ dx, dy, distance: Math.hypot(dx, dy) }))
).sort((a, b) => a.distance - b.distance)
export function regionLabels(areas, pins, scale, focus) {
  const radius = pinSize(scale) / 2 + 2
  const occupied = pins.map(p => ({ x: p.x * scale, y: p.y * scale, w: radius, h: radius }))
  const ordered = focus ? [focus, ...areas.filter(p => p.id !== focus.id)] : areas
  const result = []
  for (const area of ordered) {
    if (area.local && scale < 1.25 && area !== focus) continue
    const w = area.name.length * (area.local || scale < 1 ? 3.2 : 3.7) + 5
    const h = area.local ? 10 : 11
    for (const { dx, dy, distance } of offsets) {
      if (distance > Math.max(40, 48 * scale)) break
      const x = area.x * scale + dx, y = area.y * scale + dy
      if (x - w < bounds.x * scale || x + w > (bounds.x + bounds.w) * scale ||
          y - h < bounds.y * scale || y + h > (bounds.y + bounds.h) * scale ||
          occupied.some(p => Math.abs(p.x - x) < w + p.w && Math.abs(p.y - y) < h + p.h)) continue
      occupied.push({ x, y, w, h })
      result.push({ ...area, x: x / scale, y: y / scale })
      break
    }
  }
  return result
}

// Registration against the 1031 × 674 overview, including transparent margins.
export const terrain = { x:177.95, y:-26.4, w:723.4, h:653.6 }
export function visibleTiles(view, size) {
  const scale = fit(size) * view.zoom
  if (scale < 1.48) return []
  const w = terrain.w / 5, h = terrain.h / 5
  const result = []
  for (let i=0; i<25; i++) {
    const col=i%5, row=Math.floor(i/5)
    if (col >= 3 && row < 2) continue
    const cx=terrain.x+(col+.5)*w, cy=terrain.y+(row+.5)*h
    // Load just beyond each edge so a short drag doesn't flash empty tiles.
    if (Math.abs(cx-view.x) > (size.w/scale + w*1.3)/2 ||
        Math.abs(cy-view.y) > (size.h/scale + h*1.3)/2) continue
    result.push({ i, left:col*20+'%', top:row*20+'%' })
  }
  return result
}
