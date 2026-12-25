import { RemnantCount } from './RemnantCount'
import React, { useState } from 'react'
import { WeaponStats } from './WeaponStats'
import { SectionTitle, Panel, Modal, nfmt } from './ui'
import { Binding } from './Gems'
import { classPlan } from './classPlan.js'
import { characterName, enchantments, cards, statLabels, weapons, requirement, progression, racial } from './model'
import { ItemGlyph } from './ItemGlyph'
import { Glyph } from './Glyph'
import { formatBonus, StatHint } from './StatHint'
import { gearItem, gearSlots } from './gear'
import { hands } from './weapons.js'
import { summaryAttributes, summaryStats } from './summary.js'
import { startingStats, vitals } from './vitals.js'

function BaseEditor({ build, change, close }) {
  const [values, setValues] = useState(build.baseStats)
  function apply(event) {
    event.preventDefault()
    const baseStats = {}
    for (const key of vitals) {
      if (values[key] != null && values[key] !== '') baseStats[key] = Number(values[key])
    }
    change({ baseStats })
    close()
  }
  return (
    <Modal title="Base stats" onClose={close}>
      <form onSubmit={apply} autoComplete="off">
        <p>Enter starting values before Canto, race, cards and gear. Leave a field blank to use its default.</p>
        <div className="base-fields">
          {vitals.map(key => (
            <label className="field" key={key}>
              <span><Glyph inventory name={key} /> {statLabels[key]}</span>
              <input type="number" inputMode="decimal" min="0" max="1000000" step="0.001"
                placeholder={String(startingStats[key])} value={values[key] ?? ''}
                onChange={event => setValues({ ...values, [key]: event.target.value })} />
            </label>
          ))}
        </div>
        <p>Three new characters in the Northern Crags had 135 Health, 32.4% Cold Resistance and 10% Fall Resistance.
          Those resistances match Crag Furs. Subtracting its 10 Health gives an estimated base of 125.</p>
        <p>Inventory Posture starts at 0. The combat guard bar has a separate maximum.</p>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={() => setValues({})}>Use defaults</button>
          <button type="submit" className="btn primary">Apply</button>
        </div>
      </form>
    </Modal>
  )
}

function StatDetails({ stat }) {
  const { key, base, pool, label, maximum, bonus, sources } = stat
  const value = pool ? nfmt(maximum) : formatBonus(key, bonus, true)
  const readout = pool ? (key === 'posture' ? 'Inventory ' : 'Max ') + value : undefined
  return (
    <article className={'stat-detail' + (pool ? ' pool' : '')}>
      <StatHint stat={key} value={bonus} readout={readout}>
        <Glyph inventory name={key} size={pool ? 18 : 16} />
        <span>{statLabels[key]}</span>
        <strong>{value}</strong>
      </StatHint>
      {(pool || sources.length > 0) && (
        <dl>
          {pool && <div><dt>{label}</dt><dd>{nfmt(base)}</dd></div>}
          {sources.map(({ kind, name, value }) => (
            <div key={kind + '/' + name}>
              <dt><span>{kind}</span> {kind !== name && name}</dt>
              <dd className={value < 0 ? 'loss' : 'gain'}>{formatBonus(key, value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  )
}

export function Summary({ build, change, setTab, editHand }) {
  const [editing, setEditing] = useState(false)
  const { groups, bonuses } = summaryStats(build)
  const { canto, assigned, auto } = progression(build)
  const picks = cards.filter((card) => build.cards.includes(card.name))
  const active = picks.filter((card) => !requirement(build, card))
  const innate = racial.filter(r => r.kind === 'Innate' && r.tree === build.race)
  const { names, note } = classPlan(build)
  const info = [build.name && characterName(build), build.race, ...names].filter(Boolean)
  const gear = gearSlots.map((slot) => gearItem(build, slot)).filter((item) => item.name)
  return (
    <Panel className="summary-sheet">
      <div className="summary-heading">
        <div>
          <h1>{build.name || characterName(build) || 'Build summary'}</h1>
          {info.length > 0 && <span>{info.join(' · ')}</span>}
        </div>
        {build.tags.length > 0 && <span>{build.tags.join(' · ')}</span>}
      </div>
      {note && <p className="class-note">{note}</p>}
      <div className="summary-progress">
        <span>{auto && assigned > 0 ? 'Est. Canto' : 'Canto'} <b>{canto}</b> / 20</span>
        <span>Codex <b>{assigned}</b> / 200</span>
        <span>Remnants <RemnantCount build={build} /></span>
      </div>
      <div className="summary-attributes">
        {summaryAttributes(build).map(({ name, assigned, effective, extra }) => (
          <StatHint key={name} stat={name} value={assigned}
            readout={extra ? effective + ' total · ' + assigned + ' / 75 Codex · +' + extra + ' ' + build.race : undefined}>
            <span><Glyph name={name} size={16} />{name}</span>
            <strong>{effective}</strong>
            <small>{assigned} / 75</small>
            {extra > 0 && <small>+{extra} {build.race}</small>}
          </StatHint>
        ))}
      </div>
      <div className="summary-karma">
        <span><Glyph name="grace" />Grace {build.grace}</span>
        <span><Glyph name="malice" />Malice {build.malice}</span>
        <span>Scaled rewards +{canto * 10}%</span>
      </div>
      {groups.map(({ title, stats }) => (
        <section className="summary-group" key={title}>
          <SectionTitle action={stats[0].pool &&
            <button className="btn" onClick={() => setEditing(true)}>Base stats</button>}>
            {title}
          </SectionTitle>
          <div className="summary-totals">
            {stats.map(stat => <StatDetails key={stat.key} stat={stat} />)}
          </div>
          {stats[0].pool && build.race === 'Auren' &&
            <small>Auren lists +10 max Posture as a birth trait. The creation screen shows 0 before you continue.</small>}
        </section>
      ))}
      <small>Totals include fixed bonuses. Temporary combat effects are excluded.</small>
      {active.filter(c => c.inferred).map(c => (
        <small key={c.name}>{c.name}’s {c[c.inferred]}% icon is interpreted as {statLabels[c.inferred]}.</small>
      ))}
      {editing && <BaseEditor build={build} change={change} close={() => setEditing(false)} />}
      <div className="summary-lists">
        <div>
          <SectionTitle
            action={
              <button onClick={() => setTab(1)}>
                {active.length} awake · <RemnantCount build={build} />
              </button>
            }
          >
            Remnants
          </SectionTitle>
          {picks.length ? (
            [...new Set(picks.map((c) => c.tree))].map((tree) => (
              <div className="summary-line" key={tree}>
                <strong>{tree}</strong>
                <div>
                  {picks
                    .filter((c) => c.tree === tree)
                    .map((c) => (
                      <span key={c.name} className={active.includes(c) ? c.rarity : 'asleep'}>
                        {c.name}
                        {active.includes(c) ? '' : ' (dormant)'}
                      </span>
                    ))}
                </div>
              </div>
            ))
          ) : (
            <button onClick={() => setTab(1)}>Choose cards</button>
          )}
          {bonuses.length > 0 && (
            <>
              <SectionTitle>Tree bonuses</SectionTitle>
              {bonuses.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </>
          )}
          {innate.length > 0 && (
            <>
              <SectionTitle>Born with</SectionTitle>
              {innate.map(r => <p key={r.name}>{r.description}</p>)}
            </>
          )}
        </div>
        <div>
          <SectionTitle>Weapons</SectionTitle>
          {hands.map((h, i) => {
            const weapon = weapons.find((w) => w.name === build[h.weapon])
            const unarmed = !i && !build.weapon && !build.secondWeapon
            return (
              <React.Fragment key={h.weapon}>
                <button className="summary-hand" data-tone={weapon?.rarity} aria-haspopup="dialog" onClick={() => editHand(i)}>
                  <ItemGlyph slot="Mushin" weapon={weapon} size={28}/>
                  <span><small>{h.label}</small>{weapon
                    ? <>{weapon.name}<WeaponStats item={weapon} /></>
                    : unarmed ? <>Bare Hands<span className="weapon-values">
                      <span><Glyph inventory name="damage" size={13} />Damage <b>4</b></span>
                      <span><Glyph inventory name="posture" size={13} />Posture <b>20</b></span>
                    </span></>
                    : 'Choose a weapon'}</span>
                </button>
                <Binding gem={enchantments.find((g) => g.name === build[h.gem])} build={build} />
              </React.Fragment>
            )
          })}
          <SectionTitle>Equipment</SectionTitle>
          {gear.length ? (
            gear.map((item) => (
              <button key={item.slot} className="summary-line" data-tone={item.rarity || undefined} onClick={() => setTab(2)}>
                <strong>{item.slot}</strong>
                <ItemGlyph name={item.name} slot={item.slot} size={28}/>
                <span className="summary-gear">{item.name !== item.slot && item.name}
                  {item.weight && <small>Weight · {item.weight}</small>}
                  {item.slot !== 'Outfit' && Object.entries(item.stats).map(([key, value]) => (
                    <small key={key}>{statLabels[key]} {formatBonus(key, value, true)}</small>
                  ))}
                  {item.rarity && item.slot !== 'Outfit' && <small data-tone={item.rarity}>{item.rarity}</small>}
                  {item.durability != null && <small><Glyph inventory name="durability" size={14}/> Durability {item.durability}</small>}
                  {item.binding && <small>Binding · {item.binding.name} · {item.binding.text}</small>}
                  {item.setBonus && <small>Set bonus · {item.setName} · {item.setBonus}</small>}
                  {item.passive && <small>{item.passive}</small>}
                  {item.documented === false && <small>Stats unknown</small>}
                </span>
              </button>
            ))
          ) : (
            <button onClick={() => setTab(2)}>Choose equipment</button>
          )}
          {build.notes && (
            <>
              <SectionTitle>Notes</SectionTitle>
              <p className="summary-notes">{build.notes}</p>
            </>
          )}
        </div>
      </div>
    </Panel>
  )
}
