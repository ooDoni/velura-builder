import { gearBonuses } from './itemFacts.js'
import { EvidenceNotes } from './EvidenceNotes'
import React, { useState } from 'react'
import { Ban, Check, X } from 'lucide-react'
import { SearchBox, match, Choice, Modal, SectionTitle } from './ui'
import { Glyph } from './Glyph'
import { StatHint, formatBonus } from './StatHint'
import { ItemGlyph } from './ItemGlyph'
import { GearName } from './GearName'
import { equipmentStats, gearItem, gearItems, gearRarities, gearSlots, gearStats, gearUnits, knownGear, wornChange } from './gear'
import { statInfo } from './data/statInfo'
import './equipment.css'

const labels = Object.entries(gearStats)

function Piece({ slot, name, rarity, size = 33 }) {
  return (
    <span className={'piece-icon ' + (name ? 'filled ' + (rarity || '') : '')} data-tone={name ? rarity || undefined : undefined} aria-hidden="true">
      <span className="corners">
        <i />
        <i />
        <i />
        <i />
      </span>
      <ItemGlyph slot={slot} name={name} size={size} />
    </span>
  )
}

function AccessoryEffect({ item }) {
  if (!item?.binding && !item?.setBonus) return null
  return (
    <div className="accessory-effect">
      {item.requirements && <small>Requires {item.requirements}</small>}
      {item.binding && <p><b>Binding · {item.binding.name}</b> {item.binding.text}</p>}
      <EvidenceNotes kind="equipment" name={item.name} />
      {item.setBonus && <p><b>Set bonus · {item.setName}</b> {item.setBonus}</p>}
    </div>
  )
}

function ItemEditor({ slot, equipped, current, onApply, onCancel }) {
  // A default label keeps unnamed pieces compatible with older build links.
  const [name, setName] = useState(current.name === current.slot ? '' : current.name)
  const [rarity, setRarity] = useState(current.rarity)
  const [stats, setStats] = useState(current.stats)
  const [weight, setWeight] = useState(current.weight ?? '')
  const [passive, setPassive] = useState(current.passive)
  const known = knownGear(slot, name)
  const pieces = gearItems(slot).map(item => ({
    name: item.name,
    label: [item.name, item.binding?.name || item.setName].filter(Boolean).join(' · '),
    rarity: item.rarity,
  }))
  function choosePiece(next) {
    setName(next)
    setRarity(knownGear(slot, next)?.rarity || '')
    setStats({})
    setWeight('')
    setPassive('')
  }
  const options = labels.filter(([key]) => !Object.hasOwn(stats, key))
    .map(([key, label]) => ({ name: key, label }))
  const filled = name.trim() || rarity || weight.trim() || passive.trim() || Object.keys(stats).length
  const valid = Object.values(stats).every(value => {
    const text = String(value).trim().replace(',', '.')
    return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && Number.isFinite(Number(text))
  })
  function submit(event) {
    event.preventDefault()
    if (filled && valid) onApply(name.trim() || slot, rarity, stats, passive.trim(), weight.trim())
  }
  return (
    <form className="roll-editor" onSubmit={submit}>
      {pieces.length > 0 && (
        <Choice label="Accessory" placeholder="Choose accessory or enter a custom item" value={known?.name || ''}
          items={pieces} onChange={choosePiece} />
      )}
      <AccessoryEffect item={known} />
      <div className="roll-rarities" role="group" aria-label="Item rarity">
        {gearRarities.map(tier => (
          <button type="button" data-tone={tier} key={tier} aria-pressed={tier === rarity}
            onClick={() => setRarity(tier === rarity ? '' : tier)}>
            {tier}
          </button>
        ))}
      </div>
      <SectionTitle action={Object.keys(stats).length > 0 &&
        <button type="button" className="text-link" onClick={() => setStats({})}>Clear stats</button>}>
        Attributes
      </SectionTitle>
      <p className="roll-help">Enter the bonus shown on your item. Skip the roll percentage in parentheses.</p>
      <div className="roll-rows">
        {Object.entries(stats).map(([key, value]) => (
          <div key={key}>
            <label className="roll-field">
              <span>{gearStats[key]}<small>{statInfo[key]}</small></span>
              <input inputMode="decimal" autoFocus={value === ''} aria-label={gearStats[key]}
                required value={value} placeholder="0" onFocus={event => event.target.select()}
                onChange={event => setStats({ ...stats, [key]: event.target.value })} />
              <b>{gearUnits[key]}</b>
            </label>
            <button type="button" className="icon-btn" aria-label={'Remove ' + gearStats[key]}
              onClick={() => {
                const next = { ...stats }
                delete next[key]
                setStats(next)
              }}>
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
      {!valid && Object.values(stats).every(v => v !== '') && (
        <p role="alert" className="roll-help">Enter a number for each bonus. A comma or period works for decimals.</p>
      )}
      {options.length > 0 && (
        <Choice label="Add stat" placeholder="+ Add stat" value="" items={options}
          onChange={key => { if (key) setStats({ ...stats, [key]: '' }) }} />
      )}
      <div className="roll-notes">
        <label className="field">
          Item name
          <input value={name} maxLength={48} placeholder="Optional" onChange={event => setName(event.target.value)} />
        </label>
        <label className="field">
          Weight
          <input value={weight} maxLength={24} placeholder="Optional" onChange={event => setWeight(event.target.value)} />
        </label>
      </div>
      <label className="field passive-note">
        Seams &amp; notes
        <textarea maxLength={300} rows={2} placeholder="Optional notes. Add fixed bonuses under Attributes."
          value={passive} onChange={event => setPassive(event.target.value)} />
      </label>
      <div className="modal-actions">
        {equipped.name && <button type="button" className="text-link remove-piece" onClick={() => onApply('')}>Unequip</button>}
        <button className="btn" type="button" onClick={onCancel}>Cancel</button>
        <button className="btn primary" disabled={!filled || !valid} type="submit">
          {equipped.name ? 'Apply' : 'Equip'}
        </button>
      </div>
    </form>
  )
}

function OutfitBonuses({ item }) {
  const bonuses = gearBonuses(item)
  if (!bonuses.length) return <small>{item.documented ? 'No bonuses' : 'Stats not recorded'}</small>
  return (
    <small className="outfit-bonuses">
      {bonuses.map(({ key, label, value }) => (
        <span key={key}><Glyph name={key} inventory size={14} />{label} {formatBonus(key, value)}</span>
      ))}
    </small>
  )
}

function OutfitPicker({ build, change, close }) {
  const [query, search] = useState('')
  const options = gearItems('Outfit').filter(item => match(
    query, item.name, item.rarity, item.flavor, item.passive,
    ...gearBonuses(item).map(({ key, label, value }) => label + ' ' + formatBonus(key, value)),
  ))
  function choose(outfit) {
    change({ outfit })
    close()
  }
  return (
    <Modal title="Pick outfit" onClose={close}>
      <div className="outfit-picker">
        <SearchBox placeholder="Search outfits…" value={query} onChange={search} />
        <div className="outfit-options scroll" role="group" aria-label="Outfits">
          <button onClick={() => choose('')} aria-pressed={!build.outfit}>
            <span className="piece-icon"><Ban size={18}/></span>
            <span><em>None</em><small>Remove current outfit</small></span>
            {!build.outfit && <Check aria-label="Selected" size={15}/>}
          </button>
          {options.map(item => (
            <button key={item.name} data-tone={item.rarity} onClick={() => choose(item.name)} aria-pressed={build.outfit === item.name}>
              <Piece slot="Outfit" {...item} size={42}/>
              <span><strong>{item.name}</strong>
                <OutfitBonuses item={item} />
              </span>
              <span className={'outfit-rarity ' + item.rarity}>{item.rarity}</span>
              {build.outfit === item.name && <Check aria-label="Equipped" size={15}/>}
            </button>
          ))}
          {!options.length && <p>No matching outfits.</p>}
        </div>
        <div className="modal-actions"><button className="btn" onClick={close}>Cancel</button></div>
      </div>
    </Modal>
  )
}

function GearPicker(props) {
  return props.slot === 'Outfit' ? <OutfitPicker {...props}/> : <RollPicker {...props}/>
}

function RollPicker({ build, change, slot, close, saved = [] }) {
  const equipped = gearItem(build, slot)
  const [template, setTemplate] = useState('')
  const compatible = slot.startsWith('Charm ') ? gearSlots.filter(key => key.startsWith('Charm ')) : [slot]
  const templates = saved
    .flatMap(({ build: other }, i) =>
      compatible.map((key) => {
        const item = gearItem(other, key)
        const label = [item.name !== key && item.name, item.rarity, other.name || 'Build ' + (i + 1), key].filter(Boolean).join(' · ')
        return { name: i + '-' + key, label, item }
      }),
    )
    .filter((t) => t.item.name)
  const current = templates.find(t => t.name === template)?.item ?? equipped
  function apply(...values) {
    change(wornChange(build, slot, ...values))
    close()
  }
  return (
    <Modal title={slot} onClose={close}>
      <div className="piece-picker">
        {templates.length > 0 && (
          <Choice label="Copy item from My Builds" className="from-build" value={template}
            placeholder="From My Builds…" items={templates} onChange={setTemplate} />
        )}
        <ItemEditor key={template} slot={slot} equipped={equipped} current={current}
          onApply={apply} onCancel={close} />
      </div>
    </Modal>
  )
}

const slotOrder = [
  'Neck', 'Head', 'Face', 'Charm 1',
  'Arms', 'Outfit', 'Shoulders', 'Charm 2',
  'Pants', 'Legs', 'Torso', 'Charm 3',
]

function SlotButton({ item, onEdit, onSelect, selected, compact = false }) {
  const { slot, name, rarity, stats } = item
  const outfit = slot === 'Outfit'
  const textTile = Boolean(name) && !outfit
  const inspect = Boolean(name) && !compact
  const values = Object.entries(stats).map(([key, value]) => gearStats[key] + ' ' + formatBonus(key, value, true))
  const details = [slot, name === slot ? '' : name || 'Empty', rarity, ...values, item.weight,
    item.binding?.name, item.binding?.text, item.setBonus, item.passive]
    .filter(Boolean).join(' · ')
  return (
    <button type="button" className={'piece-icon ' + (compact ? 'piece-button' : 'piece-detail')}
      data-slot={slot} data-tone={rarity || undefined} data-equipped={!!name || undefined}
      data-text={textTile || undefined}
      title={details} aria-label={(inspect ? 'View ' : 'Edit ') + details}
      aria-pressed={inspect ? selected : undefined} aria-haspopup={inspect ? undefined : 'dialog'}
      onClick={() => inspect ? onSelect(slot) : onEdit(slot)}>
      <span className="corners" aria-hidden="true" />
      {textTile ? <GearName {...{ name, slot, rarity }} /> : <>
        <ItemGlyph slot={slot} name={name} size={compact ? 48 : outfit && name ? 74 : 39} />
        <span className="slot-label">{name || slot}</span>
      </>}
    </button>
  )
}

export function GearStrip({ build, change, saved }) {
  const [slot, setSlot] = useState('')
  function renderSlot(key) {
    return <SlotButton key={key} item={gearItem(build, key)} onEdit={setSlot} compact />
  }
  return (
    <>
      <div className="worn-gear">
        <b>Worn</b>
        {gearSlots.slice(0, 9).map(renderSlot)}
        <b>Charms</b>
        {gearSlots.slice(9).map(renderSlot)}
      </div>
      {slot && <GearPicker {...{ build, change, slot, saved }} close={() => setSlot('')} />}
    </>
  )
}

function BonusList({ stats, source, className, showZero = false }) {
  return (
    <dl className={className}>
      {Object.entries(stats).map(([key, value]) => (
        <div key={key}>
          <dt><StatHint stat={key} value={value} source={source}>{gearStats[key]}</StatHint></dt>
          <dd>{formatBonus(key, value, showZero)}</dd>
        </div>
      ))}
    </dl>
  )
}

function EquippedPiece({ item, edit, remove }) {
  const { slot, name, rarity, stats, weight, passive, durability } = item
  const outfit = slot === 'Outfit'
  return (
    <section className="selected-piece" data-tone={rarity || undefined} aria-label="Selected equipment">
      <header>
        <div>
          {(slot !== name || rarity) && <small>{[slot !== name && slot, rarity].filter(Boolean).join(' · ')}</small>}
          <h3>{name}</h3>
        </div>
        <div className="piece-actions">
          <button className="btn" aria-haspopup="dialog" onClick={edit}>{outfit ? 'Swap' : 'Edit'}</button>
          <button className="btn" onClick={remove}>Unequip</button>
        </div>
      </header>
      {Object.keys(stats).length > 0
        ? <BonusList stats={stats} className="piece-attributes" source={name} showZero />
        : <p>{outfit ? item.documented ? 'No bonuses' : 'Stats not recorded' : 'No stats added'}</p>}
      {weight && <p><b>Weight</b> {weight}</p>}
      {durability != null && <p><b>Durability</b> {durability}</p>}
      <AccessoryEffect item={item} />
      {passive && <p><b>{outfit ? 'Passive' : 'Seams & notes'}</b> {passive}</p>}
    </section>
  )
}

export function Equipment({ build, change, saved }) {
  const [slot, setSlot] = useState('')
  const [selected, select] = useState('Outfit')
  const items = slotOrder.map(key => gearItem(build, key))
  const equipped = items.filter(item => item.name)
  const active = equipped.find(item => item.slot === selected) ?? equipped[0]
  function apply(patch) {
    change(patch)
    select(slot)
  }
  function remove() {
    change(active.slot === 'Outfit' ? { outfit: '' } : wornChange(build, active.slot, ''))
  }
  return (
    <div className="equipment-sheet">
      <SectionTitle action={<small>{equipped.length} / {items.length}</small>}>Worn</SectionTitle>
      <div className="loadout-grid">
        {items.map(item => <SlotButton key={item.slot} item={item} onEdit={setSlot}
          selected={active?.slot === item.slot} onSelect={select} />)}
      </div>
      {active
        ? <EquippedPiece item={active} edit={() => setSlot(active.slot)} remove={remove} />
        : <p className="equip-prompt">Select a slot to add gear or choose an outfit.</p>}
      <SectionTitle>Equipment Bonuses</SectionTitle>
      <BonusList className="piece-totals" stats={equipmentStats(build)} source="From equipment." />
      {slot && <GearPicker build={build} change={apply} slot={slot} saved={saved} close={() => setSlot('')} />}
    </div>
  )
}
