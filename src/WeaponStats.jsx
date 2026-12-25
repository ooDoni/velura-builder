import React from 'react'
import { Glyph } from './Glyph'
import { nfmt } from './ui'
import { weaponReading } from './weapons.js'

export function WeaponStats({ item, compact = false, showSource = false }) {
  const { damage, source } = weaponReading(item)
  return (
    <span className="weapon-values">
      <span title={source === 'Inventory' ? 'Inspected inventory copy' : source ? 'Crafting · ' + source : 'No confirmed in-game damage'}>
        <Glyph inventory name="damage" size={13} />
        Damage <b>{nfmt(damage)}</b>{showSource && source && ' · ' + source}
      </span>
      {!compact && item.critical != null && (
        <span><Glyph inventory name="critical" size={13} />Crit <b>{nfmt(item.critical)}</b></span>
      )}
      {item.posture != null && (
        <span><Glyph inventory name="posture" size={13} />Posture <b>{nfmt(item.posture)}</b></span>
      )}
    </span>
  )
}
