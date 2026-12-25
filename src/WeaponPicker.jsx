import React, { useState } from 'react'
import { Ban, Check, ChevronDown, ChevronRight, X } from 'lucide-react'
import { weapons } from './model'
import { hands, weaponSearchTerms } from './weapons.js'
import { matchesFilters, wikiGroups } from './wikiFilters.js'
import { Choice, Modal, SearchBox, NoResults, match } from './ui'
import { ItemGlyph } from './ItemGlyph'
import { WeaponStats } from './WeaponStats'
import './weaponPicker.css'

const groups = wikiGroups('weapon', weapons).reverse()

// Each view keeps its own filters, so a comparison survives a trip to the picker.
export function useWeaponFilters() {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({})
  const candidates = weapons.filter(w => matchesFilters(w, groups, filters) &&
    match(query, ...weaponSearchTerms(w), w.type, w.family, w.rarity || 'Unlisted', w.description, w.crafting))
  const items = filters.names?.length ? candidates.filter(w => filters.names.includes(w.name)) : candidates
  function toggle(key, value) {
    const values = filters[key] || []
    setFilters({ ...filters, [key]: !value ? [] : values.includes(value)
      ? values.filter(x => x !== value) : [...values, value] })
  }
  function clear() {
    setFilters({})
    setQuery('')
  }
  return { query, setQuery, filters, toggle, clear, items, candidates }
}

export function WeaponFilters({ state, picker = false }) {
  const [expanded, setExpanded] = useState(picker)
  const { query, setQuery, filters, toggle, clear, items, candidates } = state
  const remaining = candidates.filter(item => !filters.names?.includes(item.name))
  const active = Object.values(filters).flat()
  return (
    <div className="weapon-search">
      <div className="weapon-filters">
        <SearchBox value={query} onChange={setQuery} placeholder="Search weapons..." />
        <button type="button" className="btn wiki-toggle" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          Filters{active.length > 0 && <b>{active.length}</b>} <ChevronDown size={14} />
        </button>
        <small role="status" aria-label="Weapons found">{items.length}</small>
      </div>
      {expanded && (
        <div className="weapon-facets scroll">
          {groups.map(({ id, label, options }) => (
            <div key={id} className="wiki-filter-row" role="group" aria-label={label}>
              <strong>{label}</strong>
              <div className="wiki-options">
                <button type="button" onClick={() => toggle(id)} aria-pressed={!filters[id]?.length}>All</button>
                {options.map(({ value, tone }) => (
                  <button key={value} type="button" value={value} data-tone={tone}
                    aria-pressed={!!filters[id]?.includes(value)} onClick={() => toggle(id, value)}>
                    {id === 'type' && <ItemGlyph weapon={{ type: value }} size={15} />}
                    {value}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!picker && (
            <div className="wiki-filter-row" role="group" aria-label="Compare weapons">
              <strong>Names</strong>
              <div className="weapon-comparison">
                <Choice label="Weapons to compare" group="type" items={remaining}
                  placeholder="Add weapon" disabled={!remaining.length} onChange={name => toggle('names', name)} />
                {filters.names?.map(name => (
                  <button key={name} type="button" onClick={() => toggle('names', name)}
                    aria-label={'Remove ' + name + ' from comparison'}>
                    {name} <X size={13} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {active.length > 0 && (
        <div className="weapon-filter-status">
          <span title={active.join(' · ')}>{active.join(' · ')}</span>
          <button type="button" className="text-link" onClick={clear}>Clear filters</button>
        </div>
      )}
    </div>
  )
}

export function WeaponPicker({ build, hand, choose, close, manage }) {
  const state = useWeaponFilters()
  const current = build[hands[hand].weapon]
  const other = hands[1 - hand]
  return (
    <Modal title={'Pick weapon · ' + hands[hand].label} onClose={close} wide>
      <div className="weapon-picker">
        <WeaponFilters state={state} picker />
        <div className="weapon-results scroll" key={JSON.stringify([state.query, state.filters])}>
          {current && (
            <button className="weapon-option" onClick={() => choose('')}>
              <span className="weapon-stamp"><Ban size={21} /></span>
              <span><strong>None</strong><small>Unequip {current} from this hand</small></span>
            </button>
          )}
          {!state.items.length && <NoResults clear={state.clear} />}
          {state.items.map(item => {
            const selected = current === item.name
            const onOther = build[other.weapon] === item.name
            return (
              <button key={item.name} className="weapon-option" data-tone={item.rarity}
                aria-label={'Choose ' + item.name} aria-pressed={selected}
                onClick={() => choose(item.name)}>
                <span className="weapon-stamp"><ItemGlyph weapon={item} size={33} /></span>
                <span className="weapon-option-copy">
                  <strong>{item.name} <small>{item.type}{item.rarity && ' · ' + item.rarity}</small></strong>
                  <WeaponStats item={item} showSource />
                  {item.description && <small>{item.description.split(/(?<=[.!?])\s+/)[0]}</small>}
                  {item.passive && <em>{item.passive.split(' · ')[0]}</em>}
                  {onOther && <em>Also equipped in {other.label.toLowerCase()}</em>}
                  {item.name === 'Hairui' && <em>Sealed · Removes this hand’s enchantment</em>}
                </span>
                {selected ? <Check size={16}/> : <ChevronRight size={15}/>}
              </button>
            )
          })}
        </div>
        <div className="weapon-picker-actions">
          {manage && <button className="text-link" onClick={manage}>Compare in Weapons <ChevronRight size={14}/></button>}
          <button className="btn" onClick={close}>Cancel</button>
        </div>
      </div>
    </Modal>
  )
}
