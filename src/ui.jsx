import React, { useLayoutEffect, useRef } from 'react'
import { openDialog } from './dialog.js'
import { X, ArrowUpRight } from 'lucide-react'

export const trello = 'https://trello.com/b/hRZhg8sF/velura'
export const rarityLabel = {
  Unconfirmed: 'Rarity unconfirmed',
  Common: 'Common',
  Uncommon: 'Uncommon',
  Rags: 'Rags',
  Vivid: 'Vivid',
  Indelible: 'Indelible',
  Legendary: 'Legendary',
  Path: 'Path',
  Mythic: 'Mythic',
  Unique: 'Unique',
  Rare: 'Rare',
}
export const nfmt = (n) => (n == null ? '—' : n.toLocaleString('en-US'))
export { match } from './choices.js'
export { Choice } from './Choice'
export function Corners() {
  return (
    <div className="corners" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
export function Panel({ as: Component = 'section', className = '', children, ...props }) {
  return (
    <Component className={'panel ' + className} {...props}>
      <Corners />
      {children}
    </Component>
  )
}
export function SectionTitle({ icon: Icon, children, action }) {
  return (
    <div className="section-title">
      {Icon && <Icon size={21} />}
      <h2>{children}</h2>
      <span className="rule" />
      {action}
    </div>
  )
}
export function Modal({ children, title, onClose, wide = false }) {
  const ref = useRef()
  useLayoutEffect(() => openDialog(ref.current), [])
  return (
    <dialog
      ref={ref}
      className={'panel modal ' + (wide ? 'wide' : '')}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-label={title}
    >
      <div className="modal-inner">
        <Corners />
        <SectionTitle
          action={
            <button type="button" aria-label="Close" className="icon-btn" onClick={onClose}>
              <X />
            </button>
          }
        >
          {title}
        </SectionTitle>
        {children}
      </div>
    </dialog>
  )
}
export function SearchBox({ placeholder, value, onChange }) {
  return (
    <label className="search">
      <span className="search-glyph" aria-hidden="true" />
      <input
        type="search"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => onChange('')}>
          <X size={15} />
        </button>
      )}
    </label>
  )
}
export function External({ url, children = 'View on Trello' }) {
  return (
    <a className="external" href={url} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={15} />
    </a>
  )
}
export function NoResults({ clear, children = 'No results found.' }) {
  return (
    <div className="no-results">
      {children}
      {clear && (
        <button className="text-link" onClick={clear}>
          Clear filters
        </button>
      )}
    </div>
  )
}
