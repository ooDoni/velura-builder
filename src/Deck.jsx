import { cardRarity, cardRarityLabel } from './cardRarity.js'
import { RemnantCount } from './RemnantCount'
import { EvidenceNotes } from './EvidenceNotes'
import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { placeTooltip } from './tooltip'
import { ChevronDown, Plus, Minus, SlidersHorizontal, Trash2, X } from 'lucide-react'
import { cards, trees, attributes, canPickCard, requirement, statLabels } from './model'
import { gearUnits } from './gear'
import { Choice, Corners, match, NoResults, Panel, SearchBox } from './ui'
import { Glyph } from './Glyph'
import { CardSymbol, InventoryImage } from './CardSymbol'
import sprites from './data/sprites.json'
import './cards.css'

const statKeys = Object.keys(statLabels).filter((key) =>
  cards.some((card) => Number.isFinite(card[key])),
)
const statOptions = statKeys.map((name) => ({ name, label: statLabels[name], stat: name }))
const attributeOptions = attributes.map(name => ({ name, stat: name }))
const treeNames = [...new Set(cards.map((card) => card.tree))].sort(
  (a, b) => Number(!!trees[b]?.className) - Number(!!trees[a]?.className),
)
const rarities = [...new Set(cards.map(card => cardRarity(card.rarity)))].map(name => ({ name, label: cardRarityLabel(name), rarity: name }))
const initial = { search: '', tree: '', rarity: '', attribute: '', stat: '' }

function bonuses(card) {
  return statKeys
    .filter((key) => card[key] != null)
    .map((key) => ({
      key,
      label: statLabels[key] + (card.inferred === key ? ' (est.)' : ''),
      amount: (card[key] > 0 ? '+' : '') + card[key] + (gearUnits[key] ?? '%'),
    }))
}

function requirementLabel(card) {
  const tree = trees[card.tree]
  if (card.required) return card.required + ' ' + card.attribute
  if (card.attribute) return card.attribute + ' tree'
  if (tree?.observedTogether) return tree.className + ' or ' + tree.observedTogether.join(' + ')
  if (tree?.className) return [tree.className, ...(tree.alsoAvailableTo || [])].join(' or ')
  return ''
}

export function CardThumbnail({ card, size = 52 }) {
  return (
    <span className="card-thumbnail" aria-hidden="true">
      <CardSymbol card={card} size={size} />
    </span>
  )
}

export function WikiCardText({ card, picked }) {
  const required = requirementLabel(card)
  return <>
    <CardThumbnail card={card} size={84} />
    <span className="wiki-card-heading">
      <span className="wiki-card-rarity">{cardRarityLabel(card.rarity)}</span>
      <strong>{card.name}</strong>
      <span className="wiki-card-tags">
        <span>{card.tree}</span>
        {required && required !== card.tree && <span>{required}</span>}
        {card.category && card.category !== card.tree && <span>{card.category}</span>}
        {picked && <span className="in-build">In build</span>}
      </span>
    </span>
    <span className="card-description">{card.description || 'Effect not yet documented.'}</span>
    <span className="card-buffs">{bonuses(card).map(({key,amount,label}) =>
      <span key={key}><Glyph inventory name={key} size={16} /><b>{amount}</b> {label}</span>
    )}</span>
  </>
}

export function CardText({ card, wiki = false, picked = false }) {
  const values = bonuses(card)
  const requirement = requirementLabel(card)
  const info = [
    wiki && card.tree, cardRarityLabel(card.rarity), card.category,
    requirement !== card.tree && requirement,
    !wiki && !values.length && sprites[card.name]?.card && 'Effect only',
    !wiki && card.handOnly && 'Offer only',
    wiki && picked && 'In\u00a0build',
  ].filter(Boolean)
  return (
    <span className="card-text" data-tone={cardRarity(card.rarity)}>
      <span className="card-text-header">
        <strong>{card.name}</strong>
        <span>{info.join(' · ')}</span>
      </span>
      <span className="card-description">{card.description || 'Effect not yet documented.'}</span>
      <span className="card-buffs">
        {values.map(({ key, amount, label }) => (
          <span key={key}>
            <Glyph inventory name={key} size={16} />
            <b>{amount}</b> {label}
          </span>
        ))}
        {!values.length && !sprites[card.name]?.card && 'Stat bonuses unconfirmed'}
      </span>
    </span>
  )
}

function matches(card, search) {
  if (!search) return true
  return match(
    search,
    card.name,
    card.tree,
    card.category,
    ['Virtuous', 'Wicked'].includes(card.category) ? 'Karma' : '',
    card.rarity,
    card.handRarity,
    card.handText,
    card.quote,
    card.description,
    card.attribute,
    card.health != null ? 'HP' : '',
    ...bonuses(card).map((s) => s.amount + ' ' + s.label),
  )
}

function TreeBonuses({ name, active }) {
  const tree = trees[name]
  const bonuses = Object.entries(tree?.bonuses ?? {})
  if (!bonuses.length && !tree?.sealedBy) return null
  return (
    <div className="remnant-bonuses">
      {bonuses.map(([need, text]) => (
        <div className={active >= Number(need) ? 'earned' : ''} key={need}>
          <span>{need} cards</span> · {text}
        </div>
      ))}
      {tree.sealedBy && <div>An oath to {tree.sealedBy} seals this tree.</div>}
    </div>
  )
}

function CardFace({ card }) {
  const original = sprites[card.name]
  const category = card.category || card.tree
  const values = bonuses(card)
  const readout = [
    card.name,
    category,
    card.description,
    ...values.map((s) => s.amount + ' ' + s.label),
  ].join(' · ')
  const face = original?.card ? (
    <InventoryImage key={original.card} art={original} className={'native-remnant ' + card.rarity}
      alt={readout} />
  ) : (
    <article className={'remnant-card ' + card.rarity}>
      <Corners />
      <div className="remnant-paper remnant-name">{card.name}</div>
      <div className="remnant-emblem">
        <div className="remnant-paper">
          <CardSymbol card={card} size={92} />
        </div>
      </div>
      <div className="remnant-category">{category}</div>
      <div className="remnant-paper remnant-effect">
        {card.quote && <em>“{card.quote}”</em>}
        <div>{card.description || 'Effect and icon not yet documented.'}</div>
        <small>
          {card.handOnly ? 'Offer only' : card.tree === 'Unconfirmed' ? 'Tree unconfirmed' : card.tree + ' tree'} · {card.rarity}
        </small>
        {values.length > 0 && (
          <div className="remnant-values">
            {values.map(({ key, amount, label }) => (
              <span key={key}>
                <Glyph name={key === 'postureRecovery' ? 'posture' : key} size={14} />
                <b>{amount}</b> {label}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  )
  // The parent casts the shadow of the already clipped frame.
  return <div className={'remnant-glow ' + card.rarity}>{face}</div>
}

export function CardFact({ card, build, toggle, extended = false }) {
  const chosen = build.cards.includes(card.name)
  const reason = requirement(build, card)
  const values = bonuses(card)
  const active = extended && cards.filter(
    (c) => c.tree === card.tree && build.cards.includes(c.name) && !requirement(build, c),
  ).length
  const category = card.category || card.tree
  const original = sprites[card.name]
  const karma = ['Virtuous', 'Wicked'].includes(card.category)
  const needs = requirementLabel(card)
  return (
    <div className="remnant-fact">
      <CardFace card={card} />
      {extended && (original?.card || card.handText) && (
        <div className="capture-text">
          <strong>{card.name}</strong> · {category} · {cardRarityLabel(card.rarity)}
          <p>{card.description}</p>
          {card.handOnly && (
            <small>Known from its offer. The real card, its art and any bonus stats have not been captured yet.</small>
          )}
        </div>
      )}
      <div className="card-facts">
        <div className="remnant-stats">
          {values.map(({ key, amount, label }) => (
            <b key={key}>
              <Glyph inventory name={key} size={14} /> {amount} {label}
            </b>
          ))}
          {needs && <span>{card.attribute && <Glyph inventory name={card.attribute} size={14} />} {needs}</span>}
          {!values.length && <span>{original?.card ? 'Effect only · No stat bonus shown' : 'Stat bonuses unconfirmed'}</span>}
        </div>
        {karma && (
          <div className="karma-requirement">
            <b>{card.category}</b> · Karma requirement unconfirmed
          </div>
        )}
      </div>
      {reason && chosen && <div className="remnant-alert">{reason}</div>}
      {extended && <TreeBonuses name={card.tree} active={active} />}
      {extended && <EvidenceNotes kind="cards" name={card.name} />}
      {extended && toggle && (
        <button className="btn" disabled={!chosen && !canPickCard(build, card)} onClick={() => toggle(card)}>
          {chosen ? <Minus /> : <Plus />}
          {chosen ? 'Remove from build' : 'Add to build'}
        </button>
      )}
    </div>
  )
}

// Keep the preview outside the scrolling lists and next to the inspected row.
function Preview({ target, build, dismiss }) {
  const ref = useRef()
  useLayoutEffect(() => {
    return placeTooltip(target.anchor, target.anchor.closest('.remnant-pane'), ref.current, 'left')
  }, [target, build])
  useEffect(() => {
    const close = () => dismiss(null)
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('blur', close)
    window.addEventListener('pointerdown', close, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('blur', close)
      window.removeEventListener('pointerdown', close, true)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [dismiss])
  return createPortal(
    <div className="remnant-preview" ref={ref} role="tooltip" id="remnant-preview">
      <CardFact card={target.card} build={build} />
    </div>,
    document.body,
  )
}

const Row = memo(function Row({ card, build, picked, inspecting, setPreview, toggle, onSleep }) {
  const reason = requirement(build, card)
  const sleeping = build.dormant?.includes(card.name)
  const automatic = !!reason && !sleeping
  const label = (picked ? 'Remove ' : 'Add ') + card.name
  const stateLabel = automatic ? reason : sleeping ? 'Wake card' : 'Mark as dormant'
  const described = inspecting ? 'remnant-preview' : undefined
  function inspect(event) {
    if (!described) setPreview({ card, anchor: event.currentTarget })
  }
  function previewWithMouse(event) {
    if (event.pointerType === 'mouse') inspect(event)
  }
  function activate() {
    setPreview(null)
    toggle(card)
  }
  return (
    <div
      className={'remnant-row ' + card.rarity + (reason ? ' unavailable' : '')}
      data-tone={cardRarity(card.rarity)}
      data-inspecting={inspecting || undefined}
      onPointerEnter={previewWithMouse}
      onPointerMove={previewWithMouse}
      onPointerLeave={() => setPreview(null)}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) inspect(e)
      }}
      onBlur={() => setPreview(null)}
    >
      <button
        className="remnant-inspect"
        onClick={activate}
        aria-label={picked ? 'Remove selected card ' + card.name : 'Select ' + card.name}
        aria-describedby={described}
      >
        <CardThumbnail card={card} />
        <CardText card={card} />
      </button>
      {picked && (
        <button
          className="remnant-state"
          aria-label={(automatic ? 'Dormant ' : sleeping ? 'Wake ' : 'Mark dormant ') + card.name}
          aria-describedby={described}
          disabled={automatic}
          title={inspecting ? undefined : stateLabel}
          onClick={() => {
            setPreview(null)
            onSleep(card)
          }}
        >
          {reason ? 'Dormant' : 'Awake'}
        </button>
      )}
      <button
        className="remnant-pick"
        aria-label={label}
        aria-describedby={described}
        onClick={() => {
          setPreview(null)
          toggle(card)
        }}
      >
        {picked ? <Minus size={15} /> : <Plus size={15} />}
      </button>
    </div>
  )
})

function Groups({ visible, picked = false, resetKey, preview, build, ...props }) {
  const [folded, setFolded] = useState([])
  const ref = useRef()
  // Hover changes only the inspected rows. Tree counts include hidden search results.
  const groups = useMemo(() => treeNames.flatMap((name) => {
    const group = visible.filter((c) => c.tree === name)
    if (!group.length) return []
    const active = picked && cards.filter(
      (c) => c.tree === name && build.cards.includes(c.name) && !requirement(build, c),
    ).length
    return [{ name, group, active }]
  }), [visible, picked, build])
  useEffect(() => {
    setFolded([])
    ref.current.scrollTop = 0
  }, [resetKey])
  return (
    <div className="remnant-list scroll" ref={ref}>
      {groups.map(({ name, group, active }) => {
        const tree = trees[name]
        const closed = folded.includes(name)
        return (
          <section className="remnant-tree" key={name}>
            <button
              className="remnant-heading"
              aria-expanded={!closed}
              onClick={() => setFolded(closed ? folded.filter((n) => n !== name) : [...folded, name])}
            >
              {tree?.className && 'Class · '}
              {name}
              {name === 'Unbound' && group.every(c => c.category && c.category === group[0].category) && ' · ' + group[0].category}
              <i className="rule" />
              {picked ? <b>{active}</b> : <span>{tree?.attribute}</span>}
              <ChevronDown size={13} />
            </button>
            {!closed && (
              <>
                {group.map((card) => (
                  <Row key={card.name} card={card} picked={picked} build={build}
                    inspecting={preview?.card === card} {...props} />
                ))}
                {picked && <TreeBonuses name={name} active={active} />}
              </>
            )}
          </section>
        )
      })}
    </div>
  )
}

export function Cards({ build, toggle, onClear, onSleep, goToStats, goToWiki }) {
  const [filters, setFilters] = useState(initial)
  const [more, setMore] = useState(false)
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState(null)
  const available = useMemo(() => cards.filter(card => canPickCard(build, card)), [build])
  const availableTrees = treeNames.filter(name => available.some(card => card.tree === name))
  const update = (key) => (value) => setFilters({ ...filters, [key]: value })
  const choices = useMemo(() => available.filter(
    (card) =>
      (!filters.tree || filters.tree === card.tree) &&
      (!filters.rarity || filters.rarity === cardRarity(card.rarity) || filters.rarity === cardRarity(card.handRarity)) &&
      (!filters.attribute || filters.attribute === card.attribute) &&
      (!filters.stat || card[filters.stat] != null) &&
      matches(card, filters.search),
  ), [available, filters])
  const selected = useMemo(
    () => cards.filter((c) => build.cards.includes(c.name) && matches(c, query)),
    [build.cards, query],
  )
  function addCard(card) {
    if (query && !matches(card, query)) setQuery('')
    toggle(card)
  }
  const shared = { build, toggle, preview, setPreview, onSleep }
  const filterCount = [filters.rarity, filters.attribute, filters.stat].filter(Boolean).length
  return (
    <div className="remnant-browser">
      <Panel className="remnant-pane" aria-label="Available cards">
        <div className="remnant-title">
          <h2>Available</h2>
          <span>{choices.length}</span>
          <i className="rule" />
        </div>
        {!!available.length && <div className="remnant-tools">
          <SearchBox placeholder="Search cards..." value={filters.search} onChange={update('search')} />
          <Choice
            label="Filter by tree"
            items={availableTrees}
            value={filters.tree}
            onChange={update('tree')}
            placeholder="All trees"
          />
          <button
            className={'filter-btn ' + (more || filterCount ? 'filled' : '')}
            aria-expanded={more}
            aria-label="More filters"
            title="More filters"
            onClick={() => setMore(!more)}
          >
            <SlidersHorizontal size={15} />
            {filterCount > 0 && <small>{filterCount}</small>}
          </button>
        </div>}
        {!!available.length && more && (
          <div className="remnant-tools">
            <Choice
              label="Rarity"
              items={rarities}
              value={filters.rarity}
              onChange={update('rarity')}
              placeholder="Rarity"
            />
            <Choice
              label="Attribute"
              items={attributeOptions}
              value={filters.attribute}
              onChange={update('attribute')}
              placeholder="Attribute"
            />
            <Choice
              label="Bonus"
              items={statOptions}
              value={filters.stat}
              onChange={update('stat')}
              placeholder="Bonus"
            />
            <button
              className="icon-btn"
              aria-label="Reset filters"
              title="Reset filters"
              onClick={() => setFilters(initial)}
            >
              <X size={16} />
            </button>
          </div>
        )}
        {choices.length ? (
          <Groups visible={choices} resetKey={filters} {...shared} toggle={addCard} />
        ) : !available.length ? (
          <div className="card-empty-state">
            <strong>{!build.canto ? 'First card at Canto 1' : 'No more cards available'}</strong>
            <p>{!build.canto ? 'Set your attributes or Canto in Stats to unlock cards.' :
              'Adjust your attributes or class to unlock more cards.'}</p>
            <button className="btn" onClick={goToStats}>Go to Stats</button>
            <button className="text-link" onClick={goToWiki}>Browse all cards in Wiki</button>
          </div>
        ) : (
          <NoResults clear={() => setFilters(initial)}>No available cards match.</NoResults>
        )}
      </Panel>
      <Panel className="remnant-pane" aria-label="Selected cards">
        <div className="remnant-title">
          <h2>Selected</h2>
          <RemnantCount build={build} live />
          <i className="rule" />
          <button disabled={!build.cards.length} onClick={onClear} aria-label="Clear selection">
            <Trash2 size={13} />
            Clear
          </button>
        </div>
        {!!build.cards.length && <div className="remnant-tools">
          <SearchBox placeholder="Search selected cards..." value={query} onChange={setQuery} />
        </div>}
        {selected.length ? (
          <Groups picked visible={selected} resetKey={query} {...shared} />
        ) : query && build.cards.length ? (
          <NoResults clear={() => setQuery('')} />
        ) : (
          <div className="card-empty-state"><strong>No cards selected</strong><p>Click an available card to add it here.</p></div>
        )}
      </Panel>
      {preview && <Preview target={preview} build={build} dismiss={setPreview} />}
    </div>
  )
}
