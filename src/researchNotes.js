import notes from './data/researchNotes.json' with { type: 'json' }
export function evidenceNotes(kind, name) { return notes[kind]?.[name] ?? [] }
export function evidenceSearchTerms(kind, name) { return evidenceNotes(kind, name).flatMap(n => [n.label, n.text]) }
