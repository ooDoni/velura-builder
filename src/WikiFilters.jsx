import React, { useRef, useState } from 'react'
import { Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { Glyph } from './Glyph'
import { SearchBox, SectionTitle } from './ui'

export function WikiFilters({ title, icon, groups, query, search, count, selected, onChange, scrollToTop }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const active = groups.flatMap(({ id, options }) =>
    options.filter(option => selected[id]?.includes(option.value)).map(option => ({ ...option, id })),
  )
  function choose(id, value) {
    const current = selected[id] || []
    const values = current.includes(value) ? current.filter(v => v !== value) : [...current, value]
    onChange({ ...selected, [id]: values })
  }
  function closeOnEscape(event) {
    if (open && event.key === 'Escape') {
      setOpen(false)
      toggle.current.focus()
    }
  }
  const clear = <button type="button" className="text-link wiki-clear" onClick={() => onChange({})}>
    Clear filters
  </button>
  return (
    <>
      <SectionTitle icon={icon} action={
        <div className="wiki-tools">
          <SearchBox value={query} onChange={search} placeholder={'Search ' + title.toLowerCase() + '...'} />
          <button className="btn wiki-toggle" type="button" ref={toggle}
            aria-controls="wiki-filters" aria-expanded={open} onKeyDown={closeOnEscape}
            onClick={() => { scrollToTop(); setOpen(!open) }}>
            <SlidersHorizontal aria-hidden /> Filters
            {active.length > 0 && <b>{active.length}</b>}
            <ChevronDown aria-hidden />
          </button>
        </div>
      }>
        {title}
        <span role="status" className="wiki-count" aria-atomic="true">{count}</span>
      </SectionTitle>
      <div id="wiki-filters" className="wiki-filters" hidden={!open} onKeyDown={closeOnEscape}>
        {groups.map(({ id, label, options }) => (
          <div className="wiki-filter-row" role="group" key={id} aria-label={label}>
            <strong>{label}</strong>
            <div className="wiki-options">
              {options.map(({ value, label, tone, icon }) => (
                <button key={value} type="button" data-tone={tone} value={value}
                  aria-pressed={selected[id]?.includes(value) || false} onClick={() => choose(id, value)}>
                  <span className="wiki-check" aria-hidden><Check size={12} strokeWidth={3} /></span>
                  {icon && <Glyph name={icon} size={15} inventory={id === 'bonus'} />}
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="wiki-filter-footer">
          <span>Choose one or more options per row. Results match all selected rows.</span>
          {active.length > 0 && clear}
        </div>
      </div>
      {!open && active.length > 0 && (
        <div className="wiki-options wiki-active" aria-label="Active filters" role="group">
          {active.map(({ id, value, label, tone, icon }) => (
            <button key={id + value} type="button" data-tone={tone} onClick={() => choose(id, value)}
              aria-label={'Remove ' + label}>
              {icon && <Glyph name={icon} size={15} inventory={id === 'bonus'} />}
              {label} <X size={14} aria-hidden />
            </button>
          ))}
          {clear}
        </div>
      )}
    </>
  )
}
