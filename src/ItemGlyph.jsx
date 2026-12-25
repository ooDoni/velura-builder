import React from 'react'
import { Glyph } from './Glyph'

import weaponPreviews from './data/weapon-previews.json'
import weaponIcons from './data/weapon-icons.json'
import outfitSprites from './data/outfit-sprites.json'
import itemSprites from './data/item-sprites.json'
import { knownGear } from './gear'

// These pieces match the corresponding slots in the photographed inventory.
const inferredSlots = {
  'Blackglass Visor': 'Face',
  'Stormwake Gauntlets': 'Arms',
  'Pelt Waistwrap': 'Pants',
  'Suneate of Still Water': 'Legs',
  "Shinobi's Kunai Ring": 'Charm 1',
}

export function WeaponPreview({ weapon }) {
  if (!Object.hasOwn(weaponPreviews, weapon.name)) return <ItemGlyph weapon={weapon} size={56} />
  return <div className="forge-portrait" role="img" aria-label={weapon.name + ' · ' + weapon.craftSmith + '’s crafting preview'}
    style={{ backgroundPositionX: (weaponPreviews[weapon.name] * 100 / (Object.keys(weaponPreviews).length - 1)) + '%' }} />
}

export function ItemGlyph({ slot, name, weapon, size = 29 }) {
  const image = slot === 'Outfit' && Object.hasOwn(outfitSprites, name) && outfitSprites[name]
  if (weapon) return (
    <svg className="weapon-glyph" aria-hidden="true" data-weapon-type={weapon.type}
      viewBox="0 0 128 128" width={size} height={size}>
      <image width="128" height="128" href={weaponIcons[weapon.type] || weaponIcons.Unclassified} />
    </svg>
  )
  if (image) return (
    <img alt="" className="outfit-portrait" data-source="crop" src={image}
      width={size} height={size} style={{ maxWidth: '91%', objectFit: 'contain' }} />
  )
  const item = slot && name && knownGear(slot, name)
  if (item) {
    const inferred = inferredSlots[item.name]
    const src = inferred ? itemSprites.slots[inferred] : itemSprites.items[item.name]
    const side = Math.min(size, 31)
    if (src) return <img alt="" data-source={inferred ? 'slot' : 'item'} src={src} width={side} height={side} />
  }
  const empty = !name && slot !== 'Mushin'
  return <Glyph name={slot} size={empty ? Math.min(24, size) : size} fill={empty ? '#948f87' : undefined} />
}
