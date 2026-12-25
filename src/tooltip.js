// Keep the sheet readable on wide screens. In a narrower window only the
// triggering row must stay visible, including inside the equipment dialog.
export function tooltipPosition(anchor, panel, tip, viewport, preferredSide) {
  const margin = 8, gap = 10
  const x = (anchor.left + anchor.right) / 2
  const y = (anchor.top + anchor.bottom) / 2
  const rightEdge = viewport.width - margin
  const bottomEdge = viewport.height - margin
  const beside = (bounds) => {
    const left = bounds.left - gap - tip.width
    const right = bounds.right + gap
    const roomLeft = left >= margin
    const roomRight = right + tip.width <= rightEdge
    if (roomLeft && (preferredSide === 'left' || x <= viewport.width / 2 || !roomRight)) return left
    if (roomRight) return right
    return null
  }
  const above = Math.floor(anchor.top - gap - margin)
  const below = Math.floor(bottomEdge - gap - anchor.bottom)
  // In landscape a long description may not fit above or below the row.
  // Try its side, then reserve the larger free area for scrolling.
  const side = beside(panel) ?? (tip.height > Math.max(above, below) ? beside(anchor) : null)
  const useTop = above >= tip.height || above >= below
  const available = side == null ? (useTop ? above : below) : bottomEdge - margin
  const maxHeight = Math.max(0, Math.min(available, bottomEdge - margin))
  const height = Math.min(tip.height, maxHeight)
  const left = side ?? x - tip.width / 2
  const top = side != null ? y - height / 2
    : useTop ? anchor.top - gap - height : anchor.bottom + gap
  return {
    left: Math.round(Math.max(margin, Math.min(left, rightEdge - tip.width))),
    top: Math.round(Math.max(margin, Math.min(top, bottomEdge - height))),
    maxHeight,
  }
}

// Re-measure after images or fonts load, not just on initial mount.
export function placeTooltip(anchor, panel, tip, preferredSide) {
  function place() {
    // Read layout size before transforms, including any currently scrolled
    // content. A scaled card must never affect the next measurement.
    const width = tip.offsetWidth
    const fullHeight = tip.offsetHeight + Math.max(0, tip.scrollHeight - tip.clientHeight)
    const { left, top, maxHeight } = tooltipPosition(
      anchor.getBoundingClientRect(), panel.getBoundingClientRect(), { width, height: fullHeight },
      { width: document.documentElement.clientWidth, height: window.innerHeight }, preferredSide,
    )
    tip.style.left = left + 'px'
    tip.style.top = top + 'px'
    tip.style.setProperty('--tip-height', maxHeight + 'px')
    tip.toggleAttribute('data-constrained', fullHeight > maxHeight)
    if (fullHeight > maxHeight) tip.style.setProperty('--tip-scale', maxHeight / fullHeight)
  }
  place()
  if (typeof ResizeObserver === 'undefined') return () => {}
  const observer = new ResizeObserver(place)
  observer.observe(tip)
  observer.observe(panel)
  if (anchor !== panel) observer.observe(anchor)
  return () => observer.disconnect()
}
