import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

const options = ['Velura', 'Jade', 'Tide', 'Moonstone', 'Ember', 'Crimson']
const key = 'velura:theme:1'
function savedTheme() {
  try {
    const saved = localStorage.getItem(key)
    if (options.includes(saved)) return saved
  } catch { /* Storage is optional in the standalone file. */ }
  return options[0]
}

export function ThemePicker() {
  const [selected, setSelected] = useState(savedTheme)
  const [preview, setPreview] = useState(null)
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)
  const active = preview || selected

  useLayoutEffect(() => {
    const html = document.documentElement
    html.dataset.theme = active
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = getComputedStyle(html).getPropertyValue('--sky-edge').trim()
  }, [active])

  function close() {
    setPreview(null)
    setOpen(false)
  }
  useEffect(() => {
    if (!open) return
    function outside(event) {
      if (!root.current?.contains(event.target)) close()
    }
    function escape(event) {
      if (event.key !== 'Escape') return
      close()
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  function choose(name) {
    try { localStorage.setItem(key, name) } catch { /* Keep the session selection. */ }
    setSelected(name)
    close()
    trigger.current.focus()
  }

  return (
    <div className="theme-picker" ref={root}>
      <button className="theme-toggle" type="button" aria-label="Theme"
        ref={trigger} aria-expanded={open} aria-controls={open ? 'theme-options' : undefined}
        onClick={() => open ? close() : setOpen(true)}>
        <i aria-hidden="true" />
      </button>
      {open && (
        <div className="theme-options" id="theme-options" role="group" aria-label="Choose a theme">
          {options.map(name => (
            <button type="button" key={name} data-theme={name} aria-label={name} aria-pressed={selected === name}
              onPointerEnter={event => { if (event.pointerType === 'mouse') setPreview(name) }}
              onPointerLeave={() => setPreview(null)}
              onFocus={event => { if (event.target.matches(':focus-visible')) setPreview(name) }}
              onBlur={() => setPreview(null)}
              onClick={() => choose(name)}>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
