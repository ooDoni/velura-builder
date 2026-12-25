import React from 'react'
import { evidenceNotes } from './researchNotes.js'
import './evidenceNotes.css'
export function EvidenceNotes({ kind, name }) {
  const notes = evidenceNotes(kind, name)
  if (!notes.length) return null
  return <section className="evidence-notes" aria-label="Evidence notes">{notes.map(note =>
    <div key={note.label}><strong>{note.label}</strong><p>{note.text}</p></div>
  )}</section>
}
