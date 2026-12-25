import React from 'react'
import sprites from './data/sprites.json'

// Hosted cards share a sheet. The 120 × 116 emblem starts at (58, 51)
// inside each frame, matching the individual icon PNG in the offline build.
export function InventoryImage({ art, alt, className, lazy, emblem = false, size = 236 }) {
  const [src, crop] = art.card.split('#')
  const height = art.height || 336
  const displayHeight = emblem ? Math.round(size * 116 / 120) : height
  if (crop) {
    const [top, total] = crop.split(',').map(Number)
    const viewBox = emblem ? `58 ${top + 51} 120 116` : `0 ${top} 236 ${height}`
    return (
      <svg className={className} width={size} height={displayHeight} viewBox={viewBox}
        preserveAspectRatio={emblem ? 'xMidYMid slice' : undefined}
        overflow="hidden" role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={!alt}>
        <image href={src} width="236" height={total} />
      </svg>
    )
  }
  return <img className={className} src={emblem ? art.icon : src} decoding="async" alt={alt}
    width={size} height={displayHeight} loading={lazy ? 'lazy' : 'eager'} />
}

export function CardSymbol({ card, size = 64 }) {
  const art = sprites[card?.name]
  // Blank paper stands in until someone captures the real card.
  if (!art?.icon) return <span className="card-symbol" data-symbol="unknown" role="img" aria-label="Artwork not captured yet" />
  return <InventoryImage art={art} className="card-symbol" alt="" size={size} emblem lazy />
}
