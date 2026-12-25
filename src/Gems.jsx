import { EvidenceNotes } from './EvidenceNotes'
import React, { useState } from 'react'
import { gemIcons } from './data/gemIcons.js'
import { Check, Pencil, X } from 'lucide-react'
import { bindingEffect, enchantments, maxBindingLength, enchantmentGuide, smithGuide } from './data/enchantments'
import { External, Modal } from './ui'
import './gems.css'

export function GemArt({ gem, name = gem?.name, size = 24 }) {
  const src = gemIcons[name]
  if (!src) return null
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" data-gem={name} aria-hidden="true">
      <image width="64" height="64" href={src} />
    </svg>
  )
}

export function EnchantmentIcon({ size = 18 }) {
  return <GemArt name="Diamond" size={size} />
}

export function Binding({ gem, build, expanded = false, preview = false }) {
  if (!gem) return null
  const note = build.bindings?.[gem.name]
  const effect = bindingEffect(gem, build.race)
  const material = gem.material
  return (
    <section className="binding" aria-label={gem.name + ' binding'}>
      <div className="binding-title">
        <GemArt gem={gem} size={expanded || preview ? 30 : 19} />
        <strong>{gem.name}</strong>
        <span>{gem.material ? 'Ore' : gem.rarity ? gem.rarity + ' gem' : 'Enchantment'}</span>
      </div>
      {effect && <div className="binding-effect">{effect}</div>}
      {(expanded || preview) && gem.sample && <div className="binding-sample">Example · {gem.sample}</div>}
      {!gem.description && !note && (
        <div className="binding-unverified">Effect not yet documented.</div>
      )}
      <EvidenceNotes kind="enchantment" name={gem.name} />
      {note && (
        <div className="binding-note">
          <b>Build note</b> {note}
        </div>
      )}
      {expanded && gem.smith && <div className="binding-source">Smith · {gem.smith}. Replaces the current enchantment.</div>}
      {expanded && !gem.smith && !material && (
        <div className="binding-source">
          {gem.rarity ? (
            <>
              Kanemori can replace or remove a gem at Wayfarer’s Rest. A weapon holds one enchantment at
              a time. <External url={smithGuide}>Kanemori</External>
            </>
          ) : (
            <>
              The community guide lists {gem.name} separately from the gems.{' '}
              <External url={enchantmentGuide}>Enchants</External>
            </>
          )}
        </div>
      )}
    </section>
  )
}

export function GemGrid({ items = enchantments, bindings, selected, choose, entryLink }) {
  const Entry = entryLink ? 'a' : 'button'
  return (
    <div className="gem-groups">
      {['Common', 'Rare', 'Legendary', null].map((tier) => {
        const gems = items.filter((g) => g.rarity === tier)
        if (!gems.length) return null
        return (
          <section key={tier || 'other'} data-compact={gems.every(g => !g.description) || undefined}>
            <div className="gem-tier" data-tone={tier}>
              {tier || 'Ore'}
              <i className="rule" />
            </div>
            <div className="gem-list" data-effects={gems.every(g => g.description) || undefined}>
              {gems.map((g) => {
                const active = Array.isArray(selected) ? selected.includes(g.name) : g.name === selected
                const note = bindings?.[g.name]
                return (
                  <Entry key={g.name} data-tone={g.rarity}
                    {...(entryLink ? entryLink(g) : { type: 'button', 'aria-pressed': active, onClick: () => choose(g) })}>
                    <GemArt gem={g} size={38} />
                    <span className="gem-copy">
                      <b>{g.name}</b>
                      {g.description && (
                        <small className="gem-effect">
                          {g.description.split(/(\d+(?:\.\d+)?%|\d+ seconds?)/g).map((part, i) =>
                            i % 2 ? <strong key={i}>{part}</strong> : part)}
                        </small>
                      )}
                      {note && <small className="gem-note">Build note · {note}</small>}
                    </span>
                    {active && <Check aria-hidden="true" size={14} />}
                  </Entry>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function BindingPicker({ build, change, close }) {
  const [gem, choose] = useState(() => enchantments.find((g) => g.name === build.enchantment) || null)
  const [notes, setNotes] = useState(build.bindings || {})
  const [editing, setEditing] = useState(false)
  const active = gem?.name
  const note = notes[active] || ''
  function apply(enchantment) {
    change({ enchantment, bindings: notes })
    close()
  }
  return (
    <Modal wide title="Enchantment" onClose={close}>
      <div className="binding-picker">
        <GemGrid
          bindings={notes}
          selected={active}
          choose={(g) => {
            choose(g)
            setEditing(false)
          }}
        />
        <div className="binding-review" aria-live="polite">
          {gem ? (
            <>
              <Binding gem={gem} build={{ race: build.race, bindings: editing ? {} : notes }} preview />
              {editing ? (
                <label className="field">
                  Your {gem.name} Binding
                  <textarea
                    autoFocus
                    rows={2}
                    maxLength={maxBindingLength}
                    value={note}
                    onChange={(e) => setNotes({ ...notes, [active]: e.target.value })}
                    placeholder="Copy the Binding text and the weapon name here."
                  />
                </label>
              ) : (
                <button type="button" className="binding-edit" onClick={() => setEditing(true)}>
                  <Pencil size={13} />
                  {note ? 'Edit build note' : 'Record Binding'}
                </button>
              )}
            </>
          ) : (
            <div className="binding-intro">
              Choose an enchantment for this weapon.
            </div>
          )}
        </div>
        <div className="modal-actions">
          {build.enchantment && (
            <button type="button" className="binding-edit" onClick={() => apply('')}>
              <X size={15} />
              Remove
            </button>
          )}
          <button type="button" className="btn" onClick={close}>
            Cancel
          </button>
          <button type="button" className="btn primary" disabled={!active} onClick={() => apply(active)}>
            Apply
          </button>
        </div>
      </div>
    </Modal>
  )
}
