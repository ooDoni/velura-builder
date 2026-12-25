import { ItemDetails, WeaponNotes } from './ItemDetails'
import { WeaponStats } from './WeaponStats'
import React, { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Check, ChevronDown, ChevronRight, CircleHelp } from 'lucide-react'
import { breakdown, enchantments, statLabels, weapons } from './model'
import { Choice, External, Modal, nfmt, NoResults } from './ui'
import { hands, swapWeapons, weaponReading, sortWeapons, weaponColumns } from './weapons.js'
import { WeaponFilters, useWeaponFilters } from './WeaponPicker'
import { formatBonus } from './StatHint'
import './weapons.css'
import { Binding, BindingPicker, EnchantmentIcon, GemArt } from './Gems'

import { Glyph } from './Glyph'
import { ItemGlyph, WeaponPreview } from './ItemGlyph'

const types = [...new Set(weapons.map((weapon) => weapon.type))]

function DamageBreakdown({ build }) {
  const { total, sources } = breakdown(build)
  return (
    <details className="damage-breakdown">
      <summary>Build damage bonuses</summary>
      <p>These bonuses are shown separately from the weapon’s recorded stats.</p>
      <dl>
        {['damage', 'postureDamage'].map(key => (
          <React.Fragment key={key}>
            <div><dt><Glyph inventory name={key} size={14} /> {statLabels[key]}</dt><dd>{formatBonus(key, total[key], true)}</dd></div>
            {sources[key].map(({ kind, name, value }, i) => (
              <div className="damage-source" key={i}><dt>{kind} · {name}</dt><dd>{formatBonus(key, value)}</dd></div>
            ))}
          </React.Fragment>
        ))}
      </dl>
    </details>
  )
}

function WeaponRow({ item, selected, equip, sorted }) {
  const { damage, source } = weaponReading(item)
  return (
    <tr className={selected ? 'equipped' : ''}>
      <th scope="row">
        <button
          className="weapon-name"
          data-tone={item.rarity}
          aria-label={(selected ? 'Unequip ' : 'Equip ') + item.name}
          aria-pressed={selected}
          onClick={() => equip(selected ? '' : item.name)}
        >
          <ItemGlyph weapon={item} size={21}/>{selected && <Check size={14} />}
          <span>
            {item.name}
            {sorted && <span className="row-type">{item.type}</span>}
          </span>
        </button>
      </th>
      <td className="weapon-reading">
        {nfmt(damage)}
        {source && <small>{source}</small>}
      </td>
      <td className="weapon-secondary">{nfmt(item.critical)}</td>
      <td className="weapon-secondary">{nfmt(item.posture)}</td>
    </tr>
  )
}

export function Weapons({ build: full, pick, change, hand, editHand }) {
  const target = hands[hand]
  const build = { ...full, weapon: full[target.weapon], enchantment: full[target.gem] }
  function bind({ enchantment, bindings }) {
    change({ [target.gem]: enchantment, bindings })
  }
  const filters = useWeaponFilters()
  const [sort, setSort] = useState(null)
  const [help, setHelp] = useState(false)
  const [choosingGem, setChoosingGem] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const table = useRef(null)
  const active = weapons.find((item) => item.name === build.weapon)
  const gem = enchantments.find((item) => item.name === build.enchantment)
  const sealed = build.weapon === 'Hairui'
  const visible = sortWeapons(filters.items, sort)
  const equip = (name) => pick(target.weapon, name)

  useLayoutEffect(() => {
    table.current.scrollTop = 0
  }, [filters.query, filters.filters, sort])

  return (
    <div className="weapon-editor">
      <div className="weapon-hands" role="group" aria-label="Dual wielding">
        {hands.map((h, i) => {
          const item = weapons.find((w) => w.name === full[h.weapon])
          return (
            <button key={h.weapon} className="hand-slot" data-tone={item?.rarity} aria-pressed={hand === i}
              aria-haspopup="dialog" onClick={() => editHand(i)} title={'Choose a weapon for ' + h.label.toLowerCase()}>
              <ItemGlyph slot="Mushin" weapon={item} size={31}/>
              <span>
                <small>{h.label}{hand === i && <Check size={13}/>}</small>
                <strong data-tone={item?.rarity}>{item?.name || 'Choose weapon'}</strong>
                {full[h.gem] ? <span className="hand-gem">
                  <GemArt name={full[h.gem]} size={16} />{full[h.gem]}
                </span> : !item && 'Empty'}
                {item && <WeaponStats item={item} compact />}
              </span>
              <ChevronRight className="hand-open" size={17} />
            </button>
          )
        })}
        <button className="swap-weapons" title="Swap weapons and enchantments" aria-label="Swap hands"
          disabled={full.weapon === full.secondWeapon && full.enchantment === full.secondEnchantment}
          onClick={() => change(swapWeapons(full))}><ArrowLeftRight size={19}/></button>
      </div>
      <div className="weapon-pickers" key={target.weapon}>
        <div>
          <span>
            <Glyph name="Temper" size={16} /> {target.label} weapon
          </span>
          <Choice label="Weapon" items={weapons} group="type" value={build.weapon} onChange={equip} />
        </div>
        <div>
          <span>
            <EnchantmentIcon size={17} /> Enchantment
          </span>
          <button
            type="button"
            className="choice gem-choice"
            data-tone={gem?.rarity}
            aria-label="Choose enchantment"
            aria-haspopup="dialog"
            disabled={sealed}
            onClick={() => setChoosingGem(true)}
          >
            <span>
              {gem && <GemArt gem={gem} size={18} />}
              {sealed ? 'Sealed' : gem?.name || 'None'}
            </span>
            <ChevronDown size={16} />
          </button>
        </div>
      </div>
      {(active || gem) && (
        <div className="weapon-detail" key={hand + ':' + build.weapon}>
          <div>
            {active && <ItemGlyph weapon={active} size={26} />}
            <b>{active?.type ?? 'Binding'}</b>
            {active && <WeaponStats item={active} showSource />}
            <button onClick={() => setShowDetails(true)}>
              <Glyph name="Manual" size={16} /> Details
            </button>
          </div>
          {sealed && <strong>Hairui cannot be enchanted.</strong>}
          <Binding gem={gem} build={build} />
          {active && <p>{active.rarity && <b>{active.rarity} · </b>}{active.description}</p>}
          {active && <WeaponNotes item={active} />}
          {active && <DamageBreakdown build={full} />}
        </div>
      )}
      <WeaponFilters state={filters} />
      <div className="weapon-legend">
        <span>
          <b>{visible.length}</b> {visible.length === 1 ? 'weapon' : 'weapons'}
        </span>
        <span className="rule" />
        {sort && <button onClick={() => setSort(null)}>Group by type</button>}
        <button onClick={() => setHelp(true)}>
          Stat sources <CircleHelp size={15} />
        </button>
      </div>
      <div className="weapon-list scroll" ref={table}>
        {visible.length ? (
          <table aria-label="Weapons">
            <thead>
              <tr>
                {weaponColumns.map(({ key, label, icon, hint }) => {
                  const direction = sort?.key === key ? sort.direction : 'none'
                  const next = direction === 'ascending' ? 'descending' : 'ascending'
                  return (
                    <th key={key} scope="col" aria-sort={direction}>
                      <button className="weapon-sort" onClick={() => setSort({ key, direction: next })}
                        title={(hint || label) + ' · Sort ' + next}>
                        {icon && <Glyph inventory name={icon} size={14} />}
                        {label}<i aria-hidden="true">{direction === 'none' ? '↕' : next === 'descending' ? '↑' : '↓'}</i>
                      </button>
                    </th>
                  )
                })}
              </tr>
            </thead>
            {(sort ? [null] : types).map((name) => {
              const group = name ? visible.filter((item) => item.type === name) : visible
              if (!group.length) return null
              return (
                <tbody key={name || 'sorted'}>
                  {name && <tr className="weapon-group">
                    <th scope="rowgroup" colSpan={weaponColumns.length}>
                      {name}
                    </th>
                  </tr>}
                  {group.map((item) => (
                    <WeaponRow
                      key={item.name}
                      item={item}
                      selected={item.name === build.weapon}
                      equip={equip}
                      sorted={!!sort}
                    />
                  ))}
                </tbody>
              )
            })}
          </table>
        ) : (
          <NoResults clear={filters.clear} />
        )}
      </div>
      {choosingGem && (
        <BindingPicker build={build} change={bind} close={() => setChoosingGem(false)} />
      )}
      {help && (
        <Modal title="Weapon stat sources" onClose={() => setHelp(false)}>
          <p>Damage is recorded in game: the crafting preview where available, otherwise an inspected inventory copy. No assumed scaling is applied. A dash means no in-game reading is documented. Critical and Posture show known values from the game or the community guide.</p>
          <p>Open Details to compare inventory and Trello readings. Rolls belong to individual copies. Attributes, bonuses and enchantments leave the listed base damage unchanged.</p>
          <External url="https://trello.com/c/Xc2slFAQ">Weapon guide on Trello</External>
        </Modal>
      )}
      {showDetails && (active || gem) && (
        <Modal title={active?.name ?? gem.name} onClose={() => setShowDetails(false)}>
          {active && (
            <>
              <WeaponPreview weapon={active} />
              <div className="pretitle">{active.type} · {active.rarity || active.name}</div>
              <ItemDetails item={active} build={build} weapon />
              <DamageBreakdown build={full} />
              {active.url && <External url={active.url} />}
            </>
          )}
          <Binding gem={gem} build={build} expanded />
        </Modal>
      )}
    </div>
  )
}
