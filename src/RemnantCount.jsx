import React from 'react'
import { deckLimit } from './model'

export function RemnantCount({ build, live = false }) {
  const count = build.cards.length
  const reference = deckLimit(build.canto)
  const over = count > reference
  return (
    <span className="remnant-count" data-over={over || undefined} aria-live={live ? 'polite' : undefined}
      title={over ? 'Above the Canto reference. Extra cards stay selected.' : 'Selected cards / Canto reference'}>
      {count} / {reference}
    </span>
  )
}
