import React from 'react'
import { Check, Hammer } from 'lucide-react'
import { ItemGlyph } from './ItemGlyph'
import { GearName } from './GearName'
import { Glyph } from './Glyph'
import { GemArt } from './Gems'
import { nfmt } from './ui'
import { wikiSummary } from './wikiSummary.js'

const categoryNames = { weapon: 'Weapon', outfit: 'Outfit', race: 'Lineage', className: 'Class', equipment: 'Equipment', enchantment: 'Enchantment', guide: 'Field guide' }
const symbols = { race: 'Mask', className: 'Classes', guide: 'Manual', equipment: 'Neck' }

export function WikiEntry({ item, category, picked, link }) {
  const { facts, tags, source, recipe } = wikiSummary(item, category)
  const rarity = item.lineageRarity || item.rarity || item.tier
  const subtitle = item.type || item.slot || item.topic || categoryNames[category]
  const effect = item.passive || item.trait?.description
  const description = item.flavor || item.description
  if (category === 'equipment' && item.slot) return (
    <a className="wiki-tile wiki-gear-tile" data-kind={category} data-tone={rarity} {...link}>
      <GearName name={item.name} slot={item.slot} rarity={rarity} />
      {picked && <span className="wiki-in-build"><Check size={13} /> In build</span>}
    </a>
  )
  return <a className="wiki-tile" data-kind={category} data-tone={rarity} {...link}>
    <span className="wiki-tile-head">
      <span className="wiki-tile-art" aria-hidden="true">
        {category === 'weapon' ? <ItemGlyph weapon={item} size={76} />
          : category === 'outfit' ? <ItemGlyph slot="Outfit" name={item.name} size={96} />
          : category === 'enchantment' ? <GemArt gem={item} size={70} />
          : category === 'equipment' && item.slot ? <ItemGlyph slot={item.slot} name={item.name} size={66} />
          : <Glyph name={item.statKey || symbols[category]} inventory={!!item.statKey} size={46} />}
      </span>
      <span className="wiki-tile-heading">
        <span className="wiki-tile-rank">{rarity || (['weapon', 'outfit', 'race'].includes(category) ? 'Unconfirmed rarity' : categoryNames[category])}</span>
        <strong>{item.name}</strong>
        <span className="wiki-tile-type">{subtitle}{item.unit && ' · ' + item.unit}</span>
        {picked && <span className="wiki-in-build"><Check size={13} /> In build</span>}
      </span>
    </span>
    {!!tags.length && <span className="wiki-tile-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</span>}
    {!!facts.length && <span className="wiki-tile-stats">{facts.map(fact => <span key={fact.label}>
      <span title={fact.label}><Glyph name={fact.key} inventory size={14} />{fact.label.replace('Damage Reduction', 'Reduction').replace(' Resistance', ' res.')}</span>
      <b>{fact.value == null ? '—' : (fact.bonus && fact.value > 0 ? '+' : '') + nfmt(fact.value) + (fact.unit || '')}</b>
    </span>)}</span>}
    {source && <span className="wiki-tile-source">{source}</span>}
    {effect ? <span className="wiki-tile-effect"><span>{item.trait?.name || effect.split(' · ')[0]}</span><span>{item.trait ? effect : effect.includes(' · ') ? effect.split(' · ').slice(1).join(' · ') : ''}</span></span>
      : <span className="wiki-tile-description">{item.effect && <b>{item.effect} · </b>}{description || 'Details not yet documented.'}</span>}
    {recipe && <span className="wiki-tile-recipe"><Hammer size={15} /><b>Crafting</b><span>{recipe.priced ? recipe.cost + ' sen' : recipe.cost}</span><small>{recipe.materials.length} materials{item.craftSmith && ' · ' + item.craftSmith}</small></span>}
  </a>
}
