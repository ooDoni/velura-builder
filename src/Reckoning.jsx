import React, { useState } from 'react'
import { NoResults } from './ui'
import { reckoning, reckoningCap, reckoningExample, reckoningScores } from './data/fieldNotes'
import './reckoning.css'

const scoreKey = 'velura:reckoning:1'

function readScore() {
  try {
    return reckoningScores(JSON.parse(localStorage.getItem(scoreKey)))
  } catch {
    return reckoningScores()
  }
}

export function Reckoning({ rows, clear, entryLink }) {
  const [personal, setPersonal] = useState(readScore)
  const [preview, setPreview] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const scores = preview ? reckoningExample : personal
  const total = Object.values(scores).reduce((sum, score) => sum + score, 0)

  function update(values) {
    const next = reckoningScores(values)
    setPersonal(next)
    try {
      localStorage.setItem(scoreKey, JSON.stringify(next))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }

  if (!rows.length) return <NoResults clear={clear} />
  return (
    <section className="reckoning" aria-label="Reckoning points">
      <div className="reckoning-top">
        <strong>{preview ? 'Example' : 'My score'}</strong>
        <span className="rule" />
        <output aria-label="Total points">{total} / {reckoningCap}</output>
      </div>
      <div className="reckoning-grid">{rows.map(({ name, cap }) => (
        <div className="reckoning-row" key={name}>
          <em>{entryLink ? <a {...entryLink({ name })}>{name}</a> : name}</em>
          {preview ? (
            <strong>{scores[name]}</strong>
          ) : (
            <input
              type="number"
              inputMode="numeric"
              aria-label={name}
              min={0}
              max={cap}
              placeholder="0"
              value={scores[name] || ''}
              onFocus={(event) => event.target.select()}
              onChange={(event) => update({ ...personal, [name]: event.target.valueAsNumber })}
            />
          )}
          <span>/ {cap}</span>
          <span className="reckoning-bar" data-complete={scores[name] === cap} aria-hidden="true">
            <i style={{ width: (scores[name] / cap) * 100 + '%' }} />
          </span>
        </div>
      ))}</div>
      <div className="reckoning-actions">
        <button type="button" className="text-link" onClick={() => setPreview(!preview)}>
          {preview ? 'Back to my score' : 'Show example'}
        </button>
        {!preview && total > 0 && rows.length === reckoning.length && (
          <button type="button" className="text-link" onClick={() => update({})}>
            Reset score
          </button>
        )}
      </div>
      <p>
        {preview
          ? 'This example comes from a player’s Reckoning screen. Your score stays unchanged.'
          : 'Enter the points shown for each category in game. Your score stays in this browser, separate from your builds.'}
      </p>
      {saveFailed && <p role="alert">This browser couldn’t save your score.</p>}
    </section>
  )
}
