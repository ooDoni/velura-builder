import { RemnantCount } from './RemnantCount'
import { baseLabel, sheetValue, startingValue, vitals } from './vitals.js'
import { WeaponStats } from './WeaponStats'
import { GemArt } from './Gems'
import { classFields, classPlan } from './classPlan.js'
import React, { useState } from 'react'
import { ChevronRight, RotateCcw, Minus, Plus, Pencil, Info } from 'lucide-react'
import { GearStrip } from './Equipment.jsx'
import { CantoStar, Glyph } from './Glyph'
import glyphs from './data/glyphs.json'
import { ItemGlyph } from './ItemGlyph'
import { StatHint, formatBonus } from './StatHint'
import { statGroups } from './data/statInfo'
import { hands } from './weapons.js'
import {
  weapons,
  races,
  attributes,
  usedPoints,
  characterName,
  breakdown,
  deckLimit,
  progression,
  statLabels,
} from './model'
import { Choice, Modal, Panel, SectionTitle, nfmt, External } from './ui'
import { Abilities, byName } from './Catalog'
import { NamePicker } from './NamePicker'

function Canto({ build, onOpen }) {
  const { canto, auto, assigned, next, lessonCount, xpLevel } = progression(build)
  const subtext =
    canto === 20
      ? 'Max Canto'
      : auto
        ? next - assigned + ' pts to next'
        : lessonCount != null
          ? nfmt(lessonCount) + ' lessons'
          : 'XP level ' + xpLevel
  return (
    <button
      type="button"
      className="canto"
      aria-label="Canto progression"
      title="Auto estimates one Canto per 10 points. Click to enter your XP level."
      onClick={onOpen}
    >
      <img className="moons" src={glyphs.moons} width={132} height={61} alt="" />
      <span className="canto-control">
        <output aria-label="Canto" aria-live="polite">
          {assigned || xpLevel != null || lessonCount != null ? canto : '-'}
        </output>
      </span>
      <span className="canto-label">
        {!canto && assigned ? 'Prelude' : 'Canto'} <Info size={12} />
      </span>
      <span className="lesson-progress">{subtext}</span>
      <span className="stars" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <CantoStar key={i} className={i < Math.ceil(canto / 4) ? 'red' : ''} />
        ))}
      </span>
    </button>
  )
}

function ProgressionDialog({ build, change, close }) {
  const [xp, setXp] = useState(build.xpLevel ?? '')
  const [count, setCount] = useState(build.lessonCount ?? '')
  const { canto, auto, studyLimit, xpLevel, lessonCount, next } = progression({
    points: build.points,
    xpLevel: xp,
    lessonCount: count,
  })
  const assigned = usedPoints(build)
  return (
    <Modal title="Canto Progression" onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          change({ xpLevel, lessonCount })
          close()
        }}
      >
        <div className="level-preview" aria-live="polite">
          <strong>{canto ? 'Canto ' + canto : 'Prelude'}</strong>
          <span>
            {assigned} / 200 Codex · {deckLimit(canto)} Remnants · +{canto * 4} HP
          </span>
        </div>
        <p>
          Auto projects one Canto per 10 allocated Codex points. A full 200-point build previews Canto 20
          and a reference count of 40 Remnants. You can select more cards than the reference count.
          In game, progression depends on XP.
        </p>
        <div className="progress-fields">
          <label className="field">
            XP level
            <input
              type="number"
              inputMode="numeric"
              min="0"
              max="20"
              value={xp}
              placeholder="Auto"
              onChange={(e) => setXp(e.target.value)}
            />
          </label>
          <label className="field">
            Codex lessons
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="252"
              step="0.1"
              value={count}
              placeholder="Optional"
              onChange={(e) => setCount(e.target.value)}
            />
          </label>
        </div>
        <p className="explanation">
          Enter your XP level to use it instead of the projection. If you also track lessons, the
          community guide caps Canto at one level per 12 completed lessons. Leave that field blank to
          ignore the lesson cap.
        </p>
        {auto && next && (
          <p className="next-canto">
            Canto {canto + 1} is projected at {next} points.
          </p>
        )}
        {lessonCount > studyLimit && (
          <div className="warning" role="alert">
            The guide lists a study limit of {studyLimit} lessons at XP level {xpLevel}.
          </div>
        )}
        <div className="progress-links">
          <External url="https://trello.com/c/c4J2LqTK">Leveling</External>
          <External url="https://trello.com/c/qHwgxQ8C">Codex</External>
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setXp('')
              setCount('')
            }}
          >
            Use Auto
          </button>
          <button type="submit" className="btn primary">
            Apply
          </button>
        </div>
      </form>
    </Modal>
  )
}

const attributeTicks = Array.from({ length: 14 }, (_, i) => (i + 1) * 5)

function Attribute({ name, points, onChange, remaining }) {
  const max = Math.min(75, points + remaining)
  const change = (n) => onChange(Math.min(max, Math.max(0, Math.round(Number(n) || 0))))
  return (
    <div className="attribute">
      <StatHint stat={name} value={points} className="att-top">
        <Glyph name={name} className="att-icon" size={18} />
        <span>{name}</span>
      </StatHint>
      <div className="attribute-scale" style={{ '--fill': (100 * points) / 75 + '%' }}>
        <div className="attribute-rail" aria-hidden="true">
          {attributeTicks.map(tick => (
            <span key={tick} data-tick={tick} style={{ left: (100 * tick) / 75 + '%' }} />
          ))}
        </div>
        <input
          aria-label={'Assign points to ' + name}
          aria-valuetext={points + ' of 75 · ' + remaining + ' Codex points left'}
          className="slider"
          type="range"
          min="0"
          max="75"
          step="1"
          value={points}
          onChange={(e) => change(e.target.value)}
        />
      </div>
      <div className="stepper">
        <button
          className="icon-btn"
          aria-label={'Decrease ' + name}
          disabled={!points}
          onClick={(e) => change(points - (e.shiftKey ? 5 : 1))}
        >
          <Minus size={17} strokeWidth={2.5} />
        </button>
        <input
          id={'points-' + name}
          aria-label={name}
          type="number"
          inputMode="numeric"
          enterKeyHint="done"
          min="0"
          max={max}
          autoComplete="off"
          placeholder="0"
          value={points || ''}
          onFocus={(e) => e.target.select()}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.target.blur()
            if (['e', 'E', '+', '-', '.', ','].includes(e.key)) e.preventDefault()
          }}
        />
        <span>/ 75</span>
        <button
          className="icon-btn"
          disabled={points >= max}
          aria-label={'Increase ' + name}
          onClick={(e) => change(points + (e.shiftKey ? 5 : 1))}
        >
          <Plus size={17} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}

function sources(key, { base, equipment, remnants }) {
  return [['Race & Canto', base], ['Remnants', remnants], ['Equipment', equipment]]
    .filter(([, group]) => group[key])
    .map(([label, group]) => label + ' ' + formatBonus(key, group[key]))
    .join(' · ')
}

function StatStrip({ build, result, onSummary }) {
  return (
    <>
      <div className="stat-strip">
        {Object.entries(statGroups).map(([label, keys]) => (
          <section key={label}>
            <SectionTitle>{label}</SectionTitle>
            <div className="stat-cells">
              {keys.map((key) => {
                const bonus = result.total[key]
                const pool = vitals.includes(key)
                const value = pool ? nfmt(sheetValue(build, key, bonus)) : formatBonus(key, bonus, true)
                const source = [
                  pool && baseLabel(build, key) + ' ' + nfmt(startingValue(build, key)),
                  sources(key, result),
                ].filter(Boolean).join(' · ')
                return (
                  <StatHint key={key} stat={key} value={bonus} source={source}
                    readout={pool ? (key === 'posture' ? 'Inventory ' : 'Max ') + value : undefined}>
                    <Glyph inventory name={key} size={16} />
                    <b>{value}</b>
                  </StatHint>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      <button className="stat-note text-link" onClick={onSummary}>View totals and sources in Summary</button>
    </>
  )
}

function BonusGrid({ result, full = false }) {
  return (
    <div className="bonus-grid">
      {Object.entries(statLabels)
        .filter(([key], index) => full || index < 8 || result.total[key])
        .map(([key, name]) => (
          <StatHint className="stat" key={key} stat={key} value={result.total[key]} source={sources(key, result)}>
            <Glyph inventory name={key} size={16} />
            <span>{name}</span>
            <b>{formatBonus(key, result.total[key])}</b>
          </StatHint>
        ))}
    </div>
  )
}
function Count({ name, field, build, change }) {
  return (
    <input
      type="number"
      min="0"
      inputMode="numeric"
      placeholder="-"
      max="9999"
      aria-label={name}
      value={build[field] || ''}
      onFocus={(e) => e.target.select()}
      onChange={(e) => change({ [field]: e.target.value })}
    />
  )
}

export function Character({ build, change, pick, setTab, editHand, edit, saved }) {
  const [show, setShow] = useState('')
  const close = () => setShow('')
  const result = breakdown(build)
  const hero = characterName(build)
  const { note } = classPlan(build)
  return (
    <Panel className="character">
      <div className="identity">
        <div className="sheet-info">
          <div className="identity-row">
            <span>Race</span>
            <Choice items={races} group="lineageRarity" value={build.race} label="Race" onChange={(v) => pick('race', v)} />
          </div>
          <button
            type="button"
            className="identity-row tag-row character-name"
            aria-label={hero ? 'Edit character name, ' + hero : 'Choose character name'}
            aria-haspopup="dialog"
            onClick={() => setShow('name')}
          >
            <span>Name</span>
            <span className="tag-values" title={hero || undefined}>{hero || 'Choose name'}</span>
            <Pencil size={12} />
          </button>
          {classFields(build).map(({ key, short, label, items }) => (
            <div className="identity-row" key={key}>
              <span>{short}</span>
              <Choice items={items} group="tier" value={build[key]} label={label} onChange={v => pick(key, v)} />
            </div>
          ))}
          <button
            type="button"
            className="identity-row tag-row"
            aria-label="Edit build tags"
            onClick={edit}
          >
            <span>Tags</span>
            <span className="tag-values" title={build.tags.join(' · ')}>
              {build.tags.length ? build.tags.join(' · ') : '-'}
            </span>
            <Pencil size={12} />
          </button>
        </div>
        <Canto build={build} onOpen={() => setShow('progress')} />
      </div>
      {show === 'progress' && <ProgressionDialog {...{ build, change, close }} />}
      {show === 'name' && <NamePicker {...{ build, change, close }} />}
      <div className="karma">
        <div>
          <SectionTitle>Karma</SectionTitle>
          <div>
            <Glyph name="grace" /> Grace <Count name="Grace" field="grace" {...{ build, change }} />
          </div>
          <div>
            <Glyph name="malice" /> Malice <Count name="Malice" field="malice" {...{ build, change }} />
          </div>
          <button title="View cards" onClick={() => setTab(1)}>
            <Glyph name="Remnants" /> Remnants <RemnantCount build={build} />
          </button>
        </div>
        <button className="ability-link" onClick={() => setShow('abilities')}>
          <Glyph name="Scroll" size={19} /> Skills &amp; Traits <ChevronRight size={13} />
        </button>
      </div>
      {note && <p className="class-note" role="status">{note}</p>}
      <div className="att-section">
        <SectionTitle
          action={
            <div className="codex">
              <span className="points-assigned">Codex {usedPoints(build)} / 200</span>
              <span className="points-remaining">{200 - usedPoints(build)} points left</span>
              <button
                className="icon-btn"
                aria-label="Reset attributes"
                title="Reset attributes"
                disabled={!usedPoints(build)}
                onClick={() => change({ points: Object.fromEntries(attributes.map((k) => [k, 0])) })}
              >
                <RotateCcw size={13} />
              </button>
            </div>
          }
        >
          Attributes
        </SectionTitle>
        {attributes.map((name) => (
          <Attribute
            name={name}
            key={name}
            remaining={200 - usedPoints(build)}
            points={build.points[name]}
            onChange={(v) => change({ points: { ...build.points, [name]: v } })}
          />
        ))}
      </div>
      <SectionTitle
        action={
          <button className="section-link" onClick={() => setTab(2)}>
            Edit gear <ChevronRight size={13} />
          </button>
        }
      >
        Equipment
      </SectionTitle>
      <div className="loadout-glance">
        <GearStrip {...{ build, change, saved }} />
        <div className="weapon-glance">
          {hands.map((h, i) => {
            const item = byName(weapons, build[h.weapon])
            return (
              <button key={h.weapon} data-tone={item?.rarity} aria-haspopup="dialog" onClick={() => editHand(i)}
                aria-label={i ? 'Choose off-hand weapon' : 'Choose weapon'}
                title={item?.description || 'Choose weapon'}>
                <small>{h.label}{build[h.gem] && <span className="hand-gem">
                  <GemArt name={build[h.gem]} size={14} />{build[h.gem]}
                </span>}</small>
                <strong data-tone={item?.rarity}><ItemGlyph slot="Mushin" weapon={item} size={21} />{item?.name || 'Select weapon'}</strong>
                {item && <WeaponStats item={item} />}
              </button>
            )
          })}
        </div>
      </div>
      <StatStrip build={build} result={result} onSummary={() => setTab(4)} />
      <SectionTitle
        action={
          <button
            className="icon-btn"
            aria-label="Bonus details"
            title="Bonus details"
            onClick={() => setShow('bonuses')}
          >
            <Info size={14} />
          </button>
        }
      >
        Bonuses
      </SectionTitle>
      <BonusGrid result={result} />
      {show === 'abilities' && (
        <Modal title="Skills & Traits" onClose={close} wide>
          <Abilities {...{ build, pick }} />
        </Modal>
      )}
      {show === 'bonuses' && (
        <Modal title="Bonuses" onClose={close}>
          <BonusGrid result={result} full />
          <p>
            {build.canto
              ? 'Canto ' +
                build.canto +
                ' gives +' +
                build.canto * 4 +
                ' max health and +' +
                build.canto * 10 +
                '% to scaled rewards.'
              : 'Canto bonuses begin at Canto 1.'}
          </p>
          <p>Only active Remnants, unlocked tree bonuses and equipped items add to your race and Canto bonuses. Temporary effects depend on combat conditions.</p>
        </Modal>
      )}
    </Panel>
  )
}
