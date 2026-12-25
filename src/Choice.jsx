import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import { choiceGroups, filterGroups, menuPosition } from './choices.js'
import { Glyph } from './Glyph'
import weaponIcons from './data/weapon-icons.json'

function ChoiceMenu({ anchor, listId, groups, value, label, placeholder, initial, close, choose }) {
  const panel = useRef(null)
  const list = useRef(null)
  const search = useRef(null)
  const [query, setQuery] = useState(initial)
  const [usingMouse, setUsingMouse] = useState(false)
  const [position, setPosition] = useState({})
  const searchable = groups.reduce((sum, g) => sum + g.options.length, 0) > 7
  const sections = useMemo(() => {
    const matches = filterGroups(groups, searchable ? query : '')
    if (searchable && query.trim()) return matches
    return [{ name: '', options: [{ key: '', text: placeholder === '-' ? 'None' : placeholder }] }, ...matches]
  }, [groups, placeholder, query, searchable])
  const options = sections.flatMap(g => g.options)
  const [activeKey, setActiveKey] = useState(() => {
    if (initial && !searchable) {
      return options.find(o => o.text.toLowerCase().startsWith(initial.toLowerCase()))?.key
    }
    return initial ? null : value
  })
  const index = Math.max(0, options.findIndex(o => o.key === activeKey))
  const activeId = options[index] ? listId + '-' + index : undefined

  useLayoutEffect(() => {
    const button = anchor.current
    const viewport = window.visualViewport
    const place = () => {
      const rect = button.getBoundingClientRect()
      const bounds = viewport || { width: window.innerWidth, height: window.innerHeight }
      setPosition(menuPosition(rect, bounds, searchable ? 286 : 200))
    }
    const outside = (e) => {
      if (!panel.current?.contains(e.target) && !button.contains(e.target)) close()
    }
    const scroll = (e) => {
      if (panel.current?.contains(e.target)) return
      const rect = button.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > window.innerHeight) close()
      else place()
    }
    place()
    const touch = window.matchMedia?.('(pointer: coarse)').matches
    const focus = search.current && (!touch || initial) ? search.current : list.current
    focus.focus({ preventScroll: true })
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside)
    document.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', place)
    viewport?.addEventListener('resize', place)
    viewport?.addEventListener('scroll', place)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', place)
      viewport?.removeEventListener('resize', place)
      viewport?.removeEventListener('scroll', place)
    }
  }, [anchor, searchable, initial, close])

  useLayoutEffect(() => {
    const box = list.current
    const row = box.querySelector('[data-active="true"]')
    if (!row) return
    const { top, bottom } = row.getBoundingClientRect()
    const bounds = box.getBoundingClientRect()
    const inset = row.parentElement.querySelector('.choice-heading')?.offsetHeight || 0
    if (top < bounds.top + inset) box.scrollTop -= bounds.top + inset - top
    else if (bottom > bounds.bottom) box.scrollTop += bottom - bounds.bottom
  }, [activeId, position, query])

  function onKeyDown(event) {
    if (event.nativeEvent.isComposing) return
    setUsingMouse(false)
    const key = event.key
    event.stopPropagation()
    if (key === 'Tab') {
      // Let the browser continue from the original field, not the portal.
      anchor.current.focus({ preventScroll: true })
      close()
      return
    }
    if (key === 'Escape') {
      event.preventDefault()
      anchor.current.focus({ preventScroll: true })
      close()
      return
    }
    if (key === 'Enter' || (key === ' ' && event.target === list.current)) {
      event.preventDefault()
      if (options[index]) choose(options[index].key)
      return
    }
    const last = options.length - 1
    const step = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: last, PageUp: index - 7, PageDown: index + 7 }
    if (Object.hasOwn(step, key)) {
      event.preventDefault()
      if (last >= 0) setActiveKey(options[Math.max(0, Math.min(last, step[key]))].key)
    } else if (event.target === list.current && key.length === 1 && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
      if (searchable) {
        search.current.focus()
        setQuery(key)
        setActiveKey(null)
      } else {
        const next = options.slice(index + 1).concat(options.slice(0, index + 1))
          .find(o => o.text.toLowerCase().startsWith(key.toLowerCase()))
        if (next) setActiveKey(next.key)
      }
    }
  }

  let nextIndex = 0
  return (
    <div ref={panel} className="choice-menu" style={position} onKeyDown={onKeyDown}>
      {searchable && (
        <div className="choice-search">
          <span className="search-glyph" aria-hidden="true" />
          <input ref={search} role="combobox" autoComplete="off" spellCheck={false}
            aria-label={'Search ' + label} aria-autocomplete="list" aria-expanded="true"
            aria-controls={listId} aria-activedescendant={activeId}
            placeholder={'Search ' + label.toLowerCase() + '…'} value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveKey(null); list.current.scrollTop = 0 }} />
          <small aria-live="polite">{options.length - (query.trim() ? 0 : 1)}</small>
        </div>
      )}
      <div className="choice-list scroll" id={listId} role="listbox" aria-label={label + ' options'}
        data-mouse={usingMouse} onPointerMove={e => {
          if (!usingMouse && e.pointerType === 'mouse') setUsingMouse(true)
        }}
        ref={list} tabIndex={-1} aria-activedescendant={activeId}>
        {sections.map((section, i) => (
          <div key={section.name || i} role={section.name ? 'group' : 'presentation'}
            aria-label={section.name ? [section.name, section.note].filter(Boolean).join(' · ') : undefined}>
            {section.name && (
              <div className="choice-heading" data-tone={section.tone} aria-hidden="true">
                <span>{section.name}</span><i />{section.note && <small>{section.note}</small>}
              </div>
            )}
            {section.options.map(option => {
              const id = listId + '-' + nextIndex++
              const checked = option.key === value
              return (
                <div key={option.key} id={id} role="option" aria-selected={checked}
                  data-tone={option.tone} data-active={id === activeId} data-value={option.key}
                  className="choice-row" onMouseDown={e => e.preventDefault()}
                  onClick={() => choose(option.key)}>
                  {option.stat && <Glyph name={option.stat} inventory />}
                  {option.weapon && <img src={weaponIcons[option.weapon] || weaponIcons.Unclassified}
                    width="22" height="22" alt="" />}
                  <span>{option.text}</span>
                  {option.odds && <small>{option.odds}</small>}
                  {option.badge && <small className="choice-rank">{option.badge}</small>}
                  <i>{checked && <Check size={15} aria-hidden="true" />}</i>
                </div>
              )
            })}
          </div>
        ))}
        {!options.length && <div className="choice-none" role="status">No matches</div>}
      </div>
    </div>
  )
}

export function Choice({ label, value = '', items, onChange, placeholder = '-', group, disabled, className = '' }) {
  const anchor = useRef(null)
  const listId = useId()
  const [initial, setInitial] = useState(null)
  const open = initial != null && !disabled
  const groups = useMemo(() => choiceGroups(items, group), [items, group])
  const current = groups.flatMap(g => g.options).find(o => o.key === value)
  const close = useCallback(() => setInitial(null), [])
  useEffect(() => { if (disabled) close() }, [disabled, close])
  function choose(key) {
    close()
    anchor.current.focus({ preventScroll: true })
    if (value !== key) onChange(key)
  }
  function start(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return
    const arrow = ['ArrowDown', 'ArrowUp'].includes(e.key)
    if (!arrow && (e.key.length !== 1 || e.key === ' ')) return
    e.preventDefault()
    setInitial(arrow ? '' : e.key)
  }
  const detail = current?.odds || (group === 'tier' && current?.tone) ||
    (group === 'lineageRarity' && current && !current.tone && 'Unlisted')
  const description = current
    ? [current.text, current.tone, current.odds || (detail === 'Unlisted' && detail)].filter(Boolean).join(' · ')
    : placeholder
  return (
    <span className={'choice ' + className} data-open={open} data-tone={current?.tone}>
      <button className="choice-trigger" ref={anchor} type="button" value={value}
        disabled={disabled} aria-label={label} aria-describedby={listId + '-value'}
        aria-expanded={open} aria-haspopup="listbox" aria-controls={open ? listId : undefined}
        title={current ? description : label}
        onClick={() => setInitial(open ? null : '')} onKeyDown={start}>
        {current?.stat && <Glyph inventory name={current.stat} size={15}/>}
        <span>{current?.text || placeholder}</span>
        {detail && <small>{detail}</small>}
        <span className="choice-description" id={listId + '-value'}>{description}</span>
      </button>
      <ChevronDown size={16} aria-hidden="true" />
      {open && createPortal(
        <ChoiceMenu {...{ anchor, listId, groups, value, label, placeholder, initial, close, choose }} />,
        anchor.current.closest('dialog') || document.body,
      )}
    </span>
  )
}
