import React from 'react'

export function GearName({ name, slot, rarity }) {
  return <span className="gear-name">
    {slot && <small className="gear-name-slot">{slot}</small>}
    <strong>{name}</strong>
    {rarity && <small className="gear-name-rarity">{rarity}</small>}
  </span>
}
