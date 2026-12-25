import { EvidenceNotes } from './EvidenceNotes'
import React from 'react'
import { Glyph } from './Glyph'
import { Recipe } from './Recipe'
import images from './data/forge-sprites.json'
import { itemFacts } from './itemFacts.js'
import { nfmt } from './ui'
import './itemDetails.css'

export function Passive({ text, named }) {
  if (!text) return null
  const split = named ? text.indexOf(' · ') : -1
  return (
    <section className="item-passive" aria-label="Passive">
      <h4>Passive</h4>
      {split > 0 && <strong>{text.slice(0, split)}</strong>}
      <p>{split > 0 ? text.slice(split + 3) : text}</p>
    </section>
  )
}

function WeaponCopy({ sample, label }) {
  const bonuses = [
    ['damageBonus', 'Damage', 'damage'],
    ['criticalBonus', 'Critical', 'critical'],
    ['postureDamageBonus', 'Posture Damage', 'postureDamage'],
    ['penetrationBonus', 'Penetration'],
  ]
  return (
    <section className="inventory-sample" aria-label={label}>
      <span>{label}</span>
      {sample.mastery && <span>{sample.mastery}</span>}
      {bonuses.map(([key, stat, icon]) => sample[key] != null && (
        <span key={key}>{icon && <Glyph inventory name={icon} size={14} />} +{nfmt(sample[key])}% {stat}</span>
      ))}
      {sample.enchantments && <span>Seen with {sample.enchantments.join(' or ')}</span>}
      {sample.sellPrice != null && <span>Sell {nfmt(sample.sellPrice)} <img src={images.Coin} alt="coins" width="16" height="16" /></span>}
    </section>
  )
}

export function WeaponNotes({ item }) {
  return (
    <>
      {item.inventorySample && <WeaponCopy sample={item.inventorySample} label="Inspected copy" />}
      {item.otherSample && <WeaponCopy sample={item.otherSample} label={'Another copy · ' + nfmt(item.otherSample.damage) + ' damage'} />}
      {item.lootSource && <div className="inventory-sample"><span>Loot observed in</span> {item.lootSource}</div>}
      {item.cantoRequired != null && <p className="item-requirement">Requires Canto {item.cantoRequired}</p>}
      <Passive text={item.passive} named />
      <EvidenceNotes kind="weapon" name={item.name} />
    </>
  )
}

export function ItemDetails({ item, build, weapon = false }) {
  const facts = itemFacts(item, build, weapon)
  const description = item.flavor || item.description
  return (
    <>
      {description ? <p className="item-description">{description}</p> :
        <p>Stats for this item have yet to be documented.</p>}
      {facts.length ? (
        <div className="equipment-stats item-facts">
          {facts.map(({ key, label, value, unit, bonus }) => (
            <div key={label}>
              <Glyph name={key} inventory size={17} />
              <small>{label}</small>
              <b>{bonus && value > 0 && '+'}{nfmt(value)}{unit}</b>
            </div>
          ))}
        </div>
      ) : item.documented && <small>No bonuses</small>}
      {weapon ? <WeaponNotes item={item} /> : <><Passive text={item.passive} named={item.documented} /><EvidenceNotes kind="outfit" name={item.name} /><EvidenceNotes kind="race" name={item.name} /></>}
      <Recipe item={item}/>
    </>
  )
}
