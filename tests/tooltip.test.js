import test from 'node:test'
import assert from 'node:assert/strict'
import { tooltipPosition } from '../src/tooltip.js'

test('Desktop tooltips sit outside the sheet on the same side as the hovered stat', () => {
  const viewport = { width: 1440, height: 800 }
  const tip = { width: 298, height: 150 }
  const panel = { left: 442, right: 998 }
  const row = { left: 455, right: 712, top: 730, bottom: 754 }
  const left = tooltipPosition(row, panel, tip, viewport)
  assert.ok(left.left + tip.width < panel.left)
  assert.ok(left.top + tip.height <= viewport.height - 8)
  const right = tooltipPosition({ ...row, left: 728, right: 985 }, panel, tip, viewport)
  assert.ok(right.left > panel.right)
})

test('Stat tips fit at the edges of small screens without covering the tapped stat', () => {
  for (const width of [320, 375, 390, 440, 768, 1024]) {
    for (const height of [360, 640, 840]) {
      const panel = { left: (width - Math.min(width - 24, 556)) / 2 }
      panel.right = width - panel.left
      for (const top of [0, 12, 125, height / 2, height - 36]) {
        for (const left of [panel.left + 8, panel.right - 80]) {
          const row = { left, right: left + 72, top, bottom: top + 36 }
          const tip = { width: 298, height: 118 }
          const pos = tooltipPosition(row, panel, tip, { width, height })
          assert.ok(pos.left >= 8 && pos.left + tip.width <= width - 8)
          assert.ok(pos.top >= 8 && pos.top + tip.height <= height - 8)
          assert.ok(pos.top + tip.height <= row.top || pos.top >= row.bottom)
        }
      }
    }
  }
})

test('A long effect with bonus sources keeps a gap to its stat in landscape', () => {
  const viewport = { width: 390, height: 320 }
  const panel = { left: 12, right: 378 }
  const tip = { width: 298, height: 206 }
  for (const top of [120, 142, 161]) {
    const row = { left: 90, right: 167, top, bottom: top + 36 }
    const pos = tooltipPosition(row, panel, tip, viewport)
    assert.equal(pos.maxHeight, Math.max(top, viewport.height - row.bottom) - 18)
    assert.ok(pos.top + pos.maxHeight + 10 <= row.top || pos.top >= row.bottom + 10)
    assert.ok(pos.top >= 8 && pos.top + pos.maxHeight <= viewport.height - 8)
  }
})

test('A tall preview uses available horizontal space before limiting its height', () => {
  const viewport = { width: 740, height: 376 }
  const panel = { left: 92, right: 648 }
  const row = { left: 140, right: 212, top: 158, bottom: 194 }
  const tip = { width: 236, height: 442 }
  const pos = tooltipPosition(row, panel, tip, viewport)
  assert.ok(pos.left >= row.right + 10 && pos.left + tip.width <= viewport.width - 8)
  assert.equal(pos.top, 8)
  assert.equal(pos.maxHeight, viewport.height - 16)
})

test('card previews prefer the left of either deck pane and use the right when necessary', () => {
  const tip = { width: 236, height: 392 }
  const viewport = { width: 1440, height: 800 }
  for (const left of [300, 726]) {
    const pane = { left, right: left + 414 }
    const row = { left: left + 8, right: pane.right - 8, top: 260, bottom: 348 }
    const position = tooltipPosition(row, pane, tip, viewport, 'left')
    assert.equal(position.left + tip.width + 10, pane.left)
    assert.equal(position.top + tip.height / 2, (row.top + row.bottom) / 2)
  }
  const pane = { left: 20, right: 420 }
  const row = { ...pane, top: 50, bottom: 146 }
  assert.equal(tooltipPosition(row, pane, tip, viewport, 'left').left, pane.right + 10)
})
