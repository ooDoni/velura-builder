// Native dialog focus can move both the document and the trigger's scroll panels.
// Restore them before paint and return keyboard focus without scrolling on close.
export function openDialog(dialog, doc = document, view = window) {
  const trigger = doc.activeElement
  const positions = []
  for (let el = trigger; el; el = el.parentElement) {
    positions.push([el, el.scrollLeft, el.scrollTop])
  }
  const x = view.scrollX, y = view.scrollY
  const restore = () => {
    for (const [el, left, top] of positions) {
      if (el.isConnected) { el.scrollLeft = left; el.scrollTop = top }
    }
    view.scrollTo({ left: x, top: y, behavior: 'instant' })
  }
  dialog.showModal()
  dialog.querySelector('[aria-label="Close"]')?.focus({ preventScroll: true })
  restore()
  return () => {
    dialog.close()
    if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    restore()
  }
}
