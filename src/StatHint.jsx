import React, { createContext, useCallback, useContext, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Glyph } from './Glyph'
import { statLabels } from './model'
import { gearUnits } from './gear'
import { statInfo } from './data/statInfo'
import { nfmt } from './ui'
import { placeTooltip } from './tooltip'

const ActiveHint = createContext(null)

export function StatHints({ children }) {
  // Moving between stats only updates the two buttons involved.
  const active = useRef(null)
  return <ActiveHint.Provider value={active}>{children}</ActiveHint.Provider>
}

export function formatBonus(key, value, showZero = false) {
  if (value == null || value === '' || (!value && !showZero)) return '-'
  return (value > 0 ? '+' : '') + nfmt(Number(value)) + (gearUnits[key] ?? '%')
}

function StatTooltip({ anchor, id, stat, name, current, source, dismiss, keepOpen }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const tip = ref.current
    const stop = placeTooltip(anchor, anchor.closest('dialog, .panel') || anchor, tip)

    function outside(event) {
      if (!tip.contains(event.target) && !anchor.contains(event.target)) dismiss()
    }
    function scroll(event) {
      if (event.target !== tip) dismiss()
    }
    function keydown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismiss()
      } else if (event.target === anchor && tip.hasAttribute('data-constrained') &&
        (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault()
        tip.scrollTop += event.key === 'ArrowDown' ? 36 : -36
      }
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', keydown, true)
    window.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', dismiss)
    window.addEventListener('blur', dismiss)
    return () => {
      stop()
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', keydown, true)
      window.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', dismiss)
      window.removeEventListener('blur', dismiss)
    }
  }, [anchor, current, source, stat, dismiss])

  return createPortal(
    <div
      ref={ref}
      role="tooltip"
      id={id}
      className="stat-tooltip"
      onPointerDown={(e) => e.preventDefault()}
      onPointerEnter={keepOpen}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') dismiss() }}
    >
      <div className="stat-tooltip-head">
        <strong><Glyph inventory name={stat} size={16} />{name}</strong>
        <small>{current}</small>
      </div>
      <div className="stat-tooltip-body">
        {statInfo[stat]}
        {source && <em>{source}</em>}
      </div>
    </div>,
    anchor.closest('dialog') || document.body,
  )
}

export function StatHint({ stat, value, source, readout, className = '', children }) {
  const active = useContext(ActiveHint)
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef(null)
  const pointer = useRef(null)
  const timer = useRef(null)
  const name = statLabels[stat] || stat
  const current = readout ?? (statLabels[stat] ? 'Bonus ' + formatBonus(stat, value, true) : value + ' / 75 Codex')
  const keepOpen = () => clearTimeout(timer.current)
  const dismiss = useCallback(() => {
    clearTimeout(timer.current)
    if (active.current === setOpen) active.current = null
    setOpen(false)
  }, [active])
  function show() {
    keepOpen()
    if (active.current === setOpen) return
    active.current?.(false)
    active.current = setOpen
    setOpen(true)
  }
  useLayoutEffect(() => {
    if (!open) return
    return () => {
      clearTimeout(timer.current)
      if (active.current === setOpen) active.current = null
    }
  }, [active, open])
  return (
    <>
      <button
        type="button"
        ref={ref}
        className={'stat-hint ' + className}
        data-stat={stat}
        aria-label={name + ' · ' + current}
        aria-describedby={open ? id : undefined}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') show() }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return
          // Allow crossing the gap to scroll an exceptionally tall description.
          if (document.getElementById(id)?.hasAttribute('data-constrained')) {
            timer.current = setTimeout(dismiss, 180)
          } else dismiss()
        }}
        onPointerDown={(e) => { pointer.current = e.pointerType }}
        onPointerCancel={() => { pointer.current = null; dismiss() }}
        onFocus={(e) => { if (!pointer.current && e.target.matches(':focus-visible')) show() }}
        onBlur={() => { pointer.current = null; dismiss() }}
        onClick={event => {
          const mouse = event.detail > 0 && (event.nativeEvent.pointerType || pointer.current) === 'mouse'
          pointer.current = null
          if (!mouse && active.current === setOpen) dismiss()
          else show()
        }}
      >
        {children}
      </button>
      {open && (
        <StatTooltip {...{ id, stat, name, current, source, dismiss, keepOpen }} anchor={ref.current} />
      )}
    </>
  )
}
