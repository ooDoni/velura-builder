import React, { memo, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Shuffle } from 'lucide-react'
import { givenNames } from './data/givenNames.js'
import { races } from './model'
import { Choice, Modal, SearchBox, match } from './ui'
import './names.css'

// These tabs filter name suggestions only. They do not set the character's appearance.
function initialList(race, firstName) {
  const lists = givenNames[race]
  if (!lists || lists.Masculine?.includes(firstName) || lists.observed?.includes(firstName))
    return 'Masculine'
  return !lists.Masculine || lists.Feminine.includes(firstName) ? 'Feminine' : 'Masculine'
}

// Keep native radio navigation without rewriting every radio on each keystroke.
const NameOption = memo(function NameOption({ name, checked, choose }) {
  return (
    <label>
      <input type="radio" name="given-name" value={name} checked={checked}
        onChange={() => choose(name)} />
      {name}
    </label>
  )
})

export function NamePicker({ build, change, close }) {
  const [race, setRace] = useState(build.race)
  const [firstName, setFirstName] = useState(build.firstName)
  const [surname, setSurname] = useState(build.surname)
  const [group, setGroup] = useState(() => initialList(build.race, build.firstName))
  const [query, setQuery] = useState('')
  const list = useRef(null)
  const lists = givenNames[race]
  const recorded = lists?.[group]
  const names = recorded ?? lists?.observed ?? []
  const visible = useMemo(() => query ? names.filter(name => match(query, name)) : names, [names, query])
  const selected = firstName.trim()
  const canRoll = visible.some(name => name !== selected)
  const [reveal, setReveal] = useState(0)

  useLayoutEffect(() => {
    const items = list.current
    if (!items) return
    const active = items.querySelector('input:checked')?.parentElement
    items.scrollTop = active ? active.offsetTop - (items.clientHeight - active.offsetHeight) / 2 : 0
  }, [race, group, query, reveal])

  function randomize() {
    const choices = visible.filter(name => name !== selected)
    if (!choices.length) return
    setFirstName(choices[Math.floor(Math.random() * choices.length)])
    setReveal(n => n + 1)
  }
  return (
    <Modal title="Character name" onClose={close}>
      <form className="name-picker" onSubmit={(event) => {
        event.preventDefault()
        change({ race, firstName, surname })
        close()
      }}>
        <div className="name-race">
          Race
          <Choice items={races} group="lineageRarity" label="Character race" placeholder="Select race" value={race}
            onChange={value => {
              setRace(value)
              if (!givenNames[value]?.[group]) setGroup(initialList(value, firstName))
              setQuery('')
            }}
          />
        </div>
        <div className="name-fields">
          <label className="field">First name
            <input value={firstName} autoComplete="off" maxLength={40} placeholder="Enter a name"
              onChange={e => setFirstName(e.target.value)} />
          </label>
          <label className="field">Surname
            <input value={surname} autoComplete="off" maxLength={40} placeholder="Optional"
              onChange={e => setSurname(e.target.value)} />
          </label>
        </div>
        {lists ? (
          <>
            <div className="name-controls">
              <div role="group" aria-label="Name list" className="name-options">
                {['Masculine', 'Feminine'].map(key => (
                  <button type="button" key={key} aria-pressed={group === key}
                    onClick={() => { setGroup(key); setQuery('') }}>{key}</button>
                ))}
              </div>
              <div onKeyDown={e => {
                if (e.key === 'Enter' && e.target.type === 'search') {
                  e.preventDefault()
                  if (visible.length === 1) setFirstName(visible[0])
                }
              }}>
                <SearchBox value={query} onChange={setQuery} placeholder="Filter names" />
              </div>
            </div>
            {!recorded && (
              <p>Rui was seen on a {race} character. The masculine list is unconfirmed.</p>
            )}
            <div ref={list} className="name-grid" role="radiogroup" aria-label={race + ' first names'}>
              {visible.map(name => (
                <NameOption key={name} name={name} checked={name === selected} choose={setFirstName} />
              ))}
              {!visible.length && <p role="status">No matching names.</p>}
            </div>
            <div className="name-roll">
              <button type="button" className="text-link" disabled={!canRoll} onClick={randomize}>
                <Shuffle size={15} />Random name
              </button>
              <span role="status">{visible.length} {visible.length === 1 ? 'name' : 'names'}</span>
            </div>
          </>
        ) : (
          <p>{race ? 'No name list yet for ' + race + '. You can type your own name above.'
            : 'Select a race for name suggestions, or type your own name above.'}</p>
        )}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={close}>Cancel</button>
          <button type="submit" className="btn primary">Apply</button>
        </div>
      </form>
    </Modal>
  )
}
