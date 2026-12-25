import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Check, Crosshair, Hand, Swords, Users, Maximize, Minimize, Link2, Minus, Plus, X } from 'lucide-react'
import { Glyph } from './Glyph'
import { Panel, External, SearchBox, match, Modal } from './ui'
import { areas, layers, localAreas, pendingShrines, places, regions } from './data/atlas'
import { uncharted } from './data/fieldNotes.js'
import { bounds, overview, zoomLimit, fit, constrain, moveCamera, overlappingPins, pinSize, visibleTiles, terrain, regionLabels } from './atlas'
import tiles from './data/terrain.json'

const layerIds = Object.keys(layers)
const areaSections = [['Regions', regions], ['Local areas', localAreas]]
const pinStyle = ({ x, y }) => ({
  left: (x - bounds.x) / bounds.w * 100 + '%',
  top: (y - bounds.y) / bounds.h * 100 + '%',
})
function Symbol({ layer, id, portrait }) {
  if (layer === 'region') return <Glyph name="Pin" size={16} />
  const Icon = id === 'kaede' ? Hand : layer === 'trainer' ? Swords : Users
  return (
    <i aria-hidden="true" className="map-symbol">
      {layer === 'shrine' ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="square">
          <path d="M6 2v3M2.5 6h7L7 10l-5 5M6 12v10M7 11l3 3M16.5 2v18M12 9h9M10 21h12" />
        </svg>
      ) : portrait ? <img src={portrait} alt="" draggable={false} /> : <Icon />}
    </i>
  )
}

function useCamera(stage, selected) {
  const [size, setSize] = useState({ w: bounds.w, h: bounds.h })
  const [view, setView] = useState(overview)
  const pointers = useRef(new Map())
  const drag = useRef(false)
  const frame = useRef(null)
  const pending = useRef(overview)

  useLayoutEffect(() => {
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = stage.current
      if (w && h) setSize({ w, h })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [stage])

  function position(next) {
    pending.current = constrain(next, size)
    // Wheel and touch events may arrive faster than the display refreshes.
    if (frame.current != null) return
    frame.current = requestAnimationFrame(() => {
      frame.current = null
      setView(pending.current)
    })
  }
  function zoom(factor, from, to) {
    position(moveCamera(pending.current, size, factor, from, to))
  }
  function point(event) {
    const rect = stage.current.getBoundingClientRect()
    return { x: event.clientX - rect.left - size.w / 2, y: event.clientY - rect.top - size.h / 2 }
  }

  useLayoutEffect(() => {
    if (selected) {
      const zoom = selected.layer === 'region' && !selected.local ? Math.max(2.5, 2.1 / fit(size)) : Math.max(pending.current.zoom, 3.2 / fit(size))
      position({ x: selected.x, y: selected.y, zoom })
    } else position(pending.current)
  }, [size, selected])

  useEffect(() => {
    const el = stage.current
    const wheel = e => {
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? size.h : 1
      const delta = e.deltaY * unit * (e.ctrlKey ? .009 : .002)
      zoom(Math.exp(Math.max(-.7, Math.min(.7, -delta))), point(e))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [size, stage])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function gesture() {
    const [a, b] = pointers.current.values()
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x-b.x, a.y-b.y) } : a
  }
  function release(e) {
    pointers.current.delete(e.pointerId)
  }
  const events = {
    onPointerDown(e) {
      if (e.button !== 0 || pointers.current.size >= 2) return
      drag.current = pointers.current.size > 0
      const target = e.target.closest('button') || stage.current
      target.setPointerCapture?.(e.pointerId)
      pointers.current.set(e.pointerId, point(e))
    },
    onPointerMove(e) {
      if (!pointers.current.has(e.pointerId)) return
      const before = gesture()
      const next = point(e)
      if (!drag.current && Math.hypot(next.x - before.x, next.y - before.y) < 4) return
      drag.current = true
      pointers.current.set(e.pointerId, next)
      const after = gesture()
      zoom(before.span && after.span ? after.span / before.span : 1, before, after)
    },
    onPointerUp: release, onPointerCancel: release, onLostPointerCapture: release,
    onClickCapture(e) {
      if (drag.current && e.detail) e.stopPropagation()
    },
    onKeyDown(e) {
      if (e.target !== stage.current) return
      const dirs = { ArrowLeft: [80,0], ArrowRight: [-80,0], ArrowUp: [0,80], ArrowDown: [0,-80] }
      if (Object.hasOwn(dirs, e.key)) {
        const [x, y] = dirs[e.key]
        zoom(1, undefined, { x, y })
      } else if (e.key === '+' || e.key === '=') zoom(1.5)
      else if (e.key === '-') zoom(1/1.5)
      else if (e.key === 'Home') position(overview)
      else return
      e.preventDefault()
    },
  }
  return { size, view, scale: fit(size) * view.zoom, position, zoom, events }
}

function Terrain({ pins, selected, select, visited, expanded, expand, children, showLabels }) {
  const stage = useRef(null)
  const caption = useRef(null)
  const { size, view, scale, position, zoom, events } = useCamera(stage, selected)
  const nearby = overlappingPins(pins, selected, scale)
  const focus = selected?.layer === 'region' ? selected : null
  const labels = useMemo(() => showLabels ? regionLabels(areas, pins, scale, focus) : [],
    [showLabels, pins, scale, focus])
  const visible = visibleTiles(view,size)
  const left = size.w / 2 - (view.x - bounds.x) * scale
  const top = size.h / 2 - (view.y - bounds.y) * scale
  return (
    <div className="map-field">
      <div className="map-viewport" ref={stage} tabIndex={0} role="group"
        aria-label="Velura map. Use arrow keys to pan, plus and minus to zoom, Home to fit." {...events}>
        <div className="map-surface" data-compact={scale < 1} style={{
          '--native': pinSize(scale) + 'px',
          width: bounds.w * scale, height: bounds.h * scale,
          transform: 'translate3d(' + left + 'px,' + top + 'px,0)',
        }}>
          <div className="map-terrain" style={{ ...pinStyle(terrain), width:terrain.w*scale, height:terrain.h*scale }}>
            <img className="map-base" src="/art/atlas-overview.webp" alt="Velura · in-game terrain" draggable={false} />
            {visible.map(({i,...style}) => <img alt="" draggable={false} key={i} src={tiles[i]} style={style} />)}
          </div>
          {labels.map(p => (
            <span key={p.id} className="map-label" data-local={p.local} data-italic={p.italic}
              data-focused={p.id === focus?.id} style={pinStyle(p)}>{p.name}</span>
          ))}
          {pins.map(p => (
            <button key={p.id} type="button" tabIndex={-1} className="map-pin"
              style={pinStyle(p)} data-kind={p.layer} data-visited={visited.includes(p.id)}
              onPointerEnter={e => {
                if (e.pointerType === 'mouse') caption.current.textContent = p.name + ' · ' + (p.skill || p.area)
              }}
              onPointerLeave={() => { caption.current.textContent = '' }}
              onClick={() => { caption.current.textContent = ''; select(p) }}
              aria-label={p.name} aria-pressed={p === selected}>
              <Symbol {...p} />
              <span className="map-label">{p.name}</span>
            </button>
          ))}
        </div>
      </div>
      {children(nearby)}
      <div className="map-controls">
        <button aria-label={expanded ? 'Exit full screen' : 'Full screen'} onClick={expand}>{expanded ? <Minimize /> : <Maximize />}</button>
        <button aria-label="Zoom in" disabled={view.zoom >= zoomLimit(size)} onClick={() => zoom(1.55)}><Plus /></button>
        <button aria-label="Zoom out" disabled={view.zoom <= 1} onClick={() => zoom(1/1.55)}><Minus /></button>
        <button aria-label="Fit map" onClick={() => { select(null); position(overview) }}><Crosshair /></button>
      </div>
      <div className="map-instructions"><span ref={caption} /><span>Drag to pan · Scroll or pinch to zoom</span></div>
    </div>
  )
}

function Details({ place, close, hosted, done, visit, nearby, select }) {
  const [copy, setCopy] = useState('Copy link')
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopy('Link copied')
    } catch {
      setCopy('Copy the URL from your browser')
    }
  }
  return (
    <div className="map-detail" aria-live="polite">
      <button className="icon-btn" aria-label="Close location" onClick={close}><X size={16} /></button>
      <h2><Symbol {...place} />{place.name}</h2>
      <p>{[place.skill,place.area].filter(Boolean).join(' · ')}</p>
      {place.note && <p>{place.note}</p>}
      <div>
        {place.url && <External url={place.url}>Trello</External>}
        {place.layer !== 'region' && <button className="text-link" onClick={visit} aria-pressed={done}>
          {done && <Check size={14}/>}{done ? 'Visited' : 'Mark visited'}
        </button>}
        {hosted && <button className="text-link" onClick={share}><Link2 size={14} />{copy}</button>}
      </div>
      {nearby.length > 0 && <div className="map-nearby">
        <strong>Also here</strong>
        {nearby.map(p => (
          <button type="button" key={p.id} onClick={() => select(p)}><Symbol {...p} /> {p.name}</button>
        ))}
      </div>}
    </div>
  )
}

function Islands({ close }) {
  const [marked,mark] = useState(true)
  const [zoomed,zoom] = useState(false)
  return (
    <Modal title="Island chart" onClose={close} wide>
      <div className="chart-scroll">
        <div className={'island-chart' + (zoomed?' enlarged':'')}>
          <img alt="The islands of Velura" src="/art/atlas-islands.webp" width="1920" height="1080" />
          {marked && <>
            <img className="chart-zone" alt="" src="/art/atlas-oruha.png" />
            <strong>Oruha</strong>
          </>}
        </div>
      </div>
      <div className="chart-tools">
        <label><input type="checkbox" checked={marked} onChange={()=>mark(!marked)} /> Highlight Oruha</label>
        <button className="text-link" onClick={()=>zoom(!zoomed)}>{zoomed?'Fit chart':'Enlarge'}</button>
        <button className="btn" onClick={close}>Back to terrain</button>
      </div>
    </Modal>
  )
}

export function WorldMap({ hosted }) {
  const [chart,showChart] = useState(()=>new URLSearchParams(location.search).has('islands'))
  const [selected, select] = useState(() => {
    const id = new URLSearchParams(location.search).get('pin')
    return [...places, ...areas].find(p => p.id === id) || null
  })
  const [expanded, expand] = useState(false)
  const [hideVisited, hide] = useState(false)
  const [showLabels,setShowLabels] = useState(true)
  const [visited, setVisited] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('velura:visited') || '[]')
      return places.map(p=>p.id).filter(id=>Array.isArray(ids) && ids.includes(id))
    } catch { return [] }
  })
  function visit() {
    const ids = visited.includes(selected.id) ? visited.filter(id => id !== selected.id) : [...visited, selected.id]
    setVisited(ids)
    try { localStorage.setItem('velura:visited', JSON.stringify(ids)) } catch { /* session only */ }
    if (hideVisited) select(null)
  }
  const [enabled, setEnabled] = useState(layerIds)
  const [query, setQuery] = useState('')
  const found = useMemo(() => places.filter(p => (!hideVisited || !visited.includes(p.id)) &&
    match(query, p.name, layers[p.layer].name, p.area, p.skill, p.layer === 'trainer' ? 'Trainer' : '', p.alias, p.note)), [query, hideVisited, visited])
  const pins = useMemo(() => found.filter(p => enabled.includes(p.layer)), [found, enabled])
  const matches = query.trim() ? [...areas.filter(p => match(query, p.name, p.alias)), ...pins] : pins
  const pending = enabled.includes('shrine') ? pendingShrines.filter(name => match(query, name, layers.shrine.name)) : []
  const directory = [...matches]
  const firstCharacter = directory.findIndex(p => p.layer === 'trainer' || p.layer === 'person')
  directory.splice(firstCharacter < 0 ? directory.length : firstCharacter, 0, ...pending.map(name => ({ name, pending: true })))
  const notes = uncharted.filter(p => match(query, p.name, p.description, ...p.tips))
  const sheet = useRef(null)

  useEffect(() => {
    if (!hosted) return
    const params = new URLSearchParams()
    if (selected) params.set('pin',selected.id)
    if (chart) params.set('islands','1')
    history.replaceState(null,'','/map'+(params.size ? '?'+params : ''))
  }, [selected, hosted, chart])
  function choose(place) {
    if (place?.layer === 'region') setShowLabels(true)
    select(place)
    if (place && window.innerWidth <= 740) sheet.current.scrollIntoView({ block: 'start' })
  }
  function filter(next) {
    setEnabled(next)
    if (selected && selected.layer !== 'region' && !next.includes(selected.layer)) select(null)
  }
  function reset() {
    setQuery('')
    filter(layerIds)
    hide(false)
  }
  const all = enabled.length === layerIds.length
  return (
    <Panel className={'atlas'+(expanded?' expanded':'')} aria-label="World map" onKeyDown={e => {
      if (e.key === 'Escape' && !e.target.closest('dialog')) selected ? select(null) : expand(false)
    }}>
      <div className="map-filters">
        <h1><Glyph name="Map" size={24} /> World map
          <button className="text-link" onClick={()=>showChart(true)}>Islands</button>
        </h1>
        {chart && <Islands close={()=>showChart(false)} />}
        <SearchBox placeholder="Search regions, places, NPCs…" value={query}
          onChange={value => { setQuery(value); select(null) }} />
        <div className="map-heading">Layers <span className="rule" />
          <button className="text-link" onClick={() => filter(all ? [] : layerIds)}>{all ? 'Hide all' : 'Show all'}</button>
        </div>
        <div className="map-layers">
          {layerIds.map(id => {
            const on = enabled.includes(id)
            return (
              <button key={id} aria-pressed={on}
                onClick={() => filter(on ? enabled.filter(k => k !== id) : [...enabled, id])}>
                <Symbol layer={id} /> {layers[id].name}
                <small>
                  {found.filter(p => p.layer === id).length}
                  {id === 'shrine' && !query.trim() && !hideVisited && <span> / {places.filter(p => p.layer === id).length + pendingShrines.length}</span>}
                </small>
                <i className="map-check">{on && <Check size={12} strokeWidth={3} />}</i>
              </button>
            )
          })}
        </div>
        <label className="map-progress">
          <input type="checkbox" checked={hideVisited} onChange={e=>{hide(e.target.checked); select(null)}} />
          Hide visited <small>{visited.length} / {places.length}</small>
        </label>
        <label className="map-progress">
          <input type="checkbox" checked={showLabels} onChange={e=>setShowLabels(e.target.checked)} />
          Region and area names
        </label>
      </div>
      <div ref={sheet} className="map-stage">
        <Terrain {...{ pins, selected, visited, expanded, showLabels }} select={choose} expand={() => expand(!expanded)}>
          {nearby => selected && <Details key={selected.id} place={selected} hosted={hosted} close={() => select(null)}
            nearby={nearby} select={choose} done={visited.includes(selected.id)} visit={visit} />}
        </Terrain>
      </div>
      <div className="map-index">
        <div className="map-heading">Mapped <span className="rule" />
          <span>{query.trim() ? matches.length : pins.length + ' / ' + places.length}</span>
        </div>
        <div className="map-results scroll">
          {!query.trim() && areaSections.map(([title, entries]) => (
            <details className="map-uncharted map-regions" key={title}>
              <summary>{title} · {entries.length}</summary>
              {entries.map(area => (
                <button key={area.id} aria-pressed={area === selected} onClick={() => choose(area)}>
                  <Symbol {...area} /> {area.name}
                </button>
              ))}
            </details>
          ))}
          {!directory.length && !notes.length && <p>No visible locations. <button className="text-link" onClick={reset}>Clear filters</button></p>}
          {directory.map(p => p.pending ? (
            <div key={p.name} className="map-pending">
              <Symbol layer="shrine" /><span>{p.name}<small>Shrine · Location unconfirmed</small></span>
            </div>
          ) : (
            <button key={p.id} aria-pressed={p === selected} onClick={() => choose(p)}>
              <Symbol {...p} /> <span>{p.name}<small>{p.skill || p.area}</small></span>{visited.includes(p.id) && <Check size={14} />}
            </button>
          ))}
          {notes.length > 0 && (
            <details className="map-uncharted" key={query} open={!!query.trim()}>
              <summary>Unmapped areas · {notes.length}</summary>
              {notes.map(p => <p key={p.name}><strong>{p.name}</strong> {p.description}</p>)}
            </details>
          )}
        </div>
        <p className="map-note">Zoom in for local names. Desert terrain may be outdated. Visits stay on this device.</p>
      </div>
    </Panel>
  )
}
