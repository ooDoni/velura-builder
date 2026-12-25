import React from 'react'
import glyphs from './data/glyphs.json'
import native from './data/native.json'
import outlines from './data/outlines.json'

// Five curling brushstrokes and a thin glint behind the red Canto seal.
// Keep the same 23 × 26 canvas as the original so the row still fits at 115px.
const seal =
  'M5.5 5.9C4.9 9 7.8 9.1 9.8 9.6L10 7.8C10.6 3.6 17.1 5.3 13.2 9.8Q16.9 9.4 18.8 13.9L16.8 12.2L13 12.9Q12.9 17 16.8 17Q13.2 17.8 10.5 18.2L11.7 17L10.8 13.5C8.7 14.4 6.9 15.5 8 18C5.6 16.5 6.1 14.6 8.9 12Q2.3 9.9 5.5 5.9ZM11 9.3Q14.3 6.7 12 6.6Q10.8 6.5 11 9.3Z'
export function CantoStar({vector=false,...props}) {
  if (!vector) return (
    <svg aria-hidden="true" viewBox="0 0 23 26" width={23} height={26} {...props}>
      <image width="23" height="26" href={glyphs.star} />
    </svg>
  )
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 23 26"
      width={23}
      height={26}
      fillRule="evenodd"
      {...props}
    >
      <path
        fill="#b02224"
        opacity=".28"
        d="M11.5 0 12 10 22 11.4 12 12.4 11 26 10.5 12.4 1 10 10.5 10Z"
      />
      <path
        d={seal}
        fill="#c11621"
        stroke="#c11621"
        strokeWidth="4"
        opacity=".09"
        strokeLinejoin="round"
      />
      <path
        d={seal}
        fill="#dc1721"
        stroke="#e31f2d"
        strokeWidth="1.7"
        opacity=".26"
        strokeLinejoin="round"
      />
      <path d={seal} fill="#c52b32" />
      <path
        fill="#ff4945"
        d="M5.3 8.5 10.8 10.8 13.7 7.8 12.5 11.1 17.3 11.8 12.2 12.4 13.8 16.8 11.1 13 7.4 15.1 10.1 12Z"
      />
      <path fill="#ff8a6a" d="m8.3 10.8 2.7.8 1.4 1.7-2.2-1.2Z" />
    </svg>
  )
}

// Hand-traced from the Vesper panel at 16 × 16 for stats, 24 × 24 for equipment.
// Preserve the original card footers. Their shield and faceted stone are different
// from the segmented posture disc and crescent-shaped pulse in the inventory.
const { character, slots } = outlines
const inventoryGlyphs = {
  ...outlines.inventory,
  damage: character.Mushin,
  health: character.Vitality,
  speed: character.Breath,
  posture: character.Resolve,
  postureDamage: character.Resolve,
  postureRecovery: character.Resolve,
  postureReduction: character.Resolve,
  pulseGain: outlines.inventory.pulse,
}
const slotGlyphs = {
  ...slots, 'Charm 1': slots['Charm 2'],
  Torso: 'M3 3 8 1Q12 8 16 1L21 3 20 8 18 10 20 20 12 23 4 20 6 10 4 8ZM6 6 12 10 18 6 12 8ZM7 12 12 15 17 12V10L12 13 7 10ZM7 17 12 20 17 17V15L12 18 7 15Z',
}

// Matching silhouettes for stats without their own extracted character glyph.
const otherStats = {
  durability: 'M3 4 12 1 21 4 20 14Q18 20 12 23 6 20 4 14ZM6 8 12 10 18 8V6L12 8 6 6ZM7 13 12 15 17 13V11L12 13 7 11Z',
  critical: 'M11 0H13L14 9 22 3 16 11 24 12 16 14 21 21 14 16 12 24 10 16 3 21 8 14 0 12 8 10 2 3 10 9Z',
  weight: 'M9 7A4 4 0 1 1 15 7H19L23 22H1L5 7ZM10 4.5A2 2 0 1 0 14 4.5 2 2 0 1 0 10 4.5Z',
  restHealing: 'M14 1a11 11 0 1 0 9 13C14 20 5 9 14 1Zm2 1h3v4h4v3h-4v4h-3V9h-4V6h4Z',
  stormAffinity:
    'M12 0 5 12h5l-3 12L20 8h-6L18 0ZM4 4l3 2-3 1.5L1 6Zm14 11 2 3 3 2-3 1-2 3-1-3-3-1 3-2Z',
}
const unknown = 'm12 1 8 11-8 11-8-11Zm0 4-4.5 7L12 19l4.5-7Zm0 3 2.4 4-2.4 4-2.4-4Z'

const aliases = {
  damage:'Mushin', health:'Vitality', speed:'Breath', posture:'Resolve',
  postureDamage:'Resolve', postureRecovery:'Resolve', postureReduction:'Resolve',
  heatAffinity:'heatResistance', pulseGain:'pulse', 'Charm 1':'Charm 2',
}
export function Glyph({ name, size = 16, inventory = false, vector = false, ...props }) {
  const key = Object.hasOwn(aliases, name) ? aliases[name] : name
  const stats = inventory ? inventoryGlyphs : character
  const extras = inventory ? otherStats : slotGlyphs
  const footer = !inventory && Object.hasOwn(glyphs.card, name) && glyphs.card[name]
  if (!footer && !vector && Object.hasOwn(native,key)) {
    return (
      <svg aria-hidden="true" viewBox="0 0 64 64" width={size} height={size} {...props}>
        <image width="64" height="64" href={native[key]} opacity={props.fill === '#948f87' ? .54 : 1} />
      </svg>
    )
  }
  const small = Object.hasOwn(stats, name)
  const path = small ? stats[name] : Object.hasOwn(extras, name) ? extras[name] : unknown
  return (
    <svg
      aria-hidden="true"
      viewBox={small || footer ? '0 0 16 16' : '0 0 24 24'}
      width={size}
      height={size}
      fill="currentColor"
      fillRule="evenodd"
      {...props}
    >
      {footer ? <image width={16} height={16} href={footer} /> : <path d={path} />}
    </svg>
  )
}
