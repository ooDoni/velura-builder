import { RemnantCount } from './RemnantCount'
import DiscordLibrary from './DiscordLibrary'
import React, { useState } from 'react'
import {
  FolderOpen,
  Link2,
  Trash2,
  ClipboardCheck,
  Copy,
  Bookmark,
  Download,
  Upload,
  ArrowRight,
  Pencil,
  Plus,
  Check,
  X,
} from 'lucide-react'
import { Glyph } from './Glyph'
import { ItemGlyph } from './ItemGlyph'
import { hands } from './weapons.js'
import { weapons } from './model'
import { Choice, Modal, Panel, SectionTitle } from './ui'
import { sanitize, serialize, deserialize, usedPoints, characterName, buildTitle } from './model'
import { tagGroups, tagOptions, maxTags, sanitizeTags } from './data/tags'
import { isLinked, linkId, liveLink, openLink } from './links'
import './tags.css'

function TagPicker({ tags, onChange }) {
  const [group, setGroup] = useState('Playstyle')
  const full = tags.length >= maxTags
  function toggle(tag) {
    if (tags.includes(tag)) onChange(tags.filter((item) => item !== tag))
    else if (!full) onChange([...tags, tag])
  }
  return (
    <div className="tag-editor" role="group" aria-label="Build tags">
      <div className="tag-heading">
        Tags
        <small aria-live="polite">
          {tags.length} / {maxTags}
        </small>
        <i className="rule" />
        {full && <small>Remove a tag to pick another.</small>}
      </div>
      <div className="tag-list" aria-label="Selected tags" role="group">
        {!tags.length && <span>Choose up to {maxTags} tags.</span>}
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className="tag-button"
            aria-label={'Remove tag ' + tag}
            onClick={() => toggle(tag)}
          >
            {tag} <X size={13} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="tag-browser">
        <div className="tag-groups" role="group" aria-label="Tag categories">
          {Object.keys(tagGroups).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === group}
              onClick={() => setGroup(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="tag-presets" role="group" aria-label={group + ' tags'}>
          {tagGroups[group].map((tag) => {
            const selected = tags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                className="tag-button"
                aria-pressed={selected}
                disabled={!selected && full}
                onClick={() => toggle(tag)}
              >
                {selected && <Check size={13} aria-hidden="true" />}
                {tag}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function BuildMeta({build, change, status}) {
  const [typed, type] = useState(null)
  return <div className="build-meta">
    <div>
      <input aria-label="Build name" autoComplete="off" maxLength={60} placeholder="Untitled build"
        value={typed ?? build.name}
        onChange={e=>{type(e.target.value); change('name',e.target.value)}}
        onBlur={()=>type(null)} onKeyDown={e=>{if(e.key==='Enter') e.currentTarget.blur()}}/>
      <small>{status}</small>
    </div>
    <details>
      <summary>Notes &amp; tags {build.tags.length > 0 && <span> · {build.tags.join(' · ')}</span>}</summary>
      <textarea aria-label="Build notes" autoComplete="off" rows={3} maxLength={2000} placeholder="Strategy, items, skills…"
        value={build.notes} onChange={e=>change('notes', e.target.value)}/>
      <TagPicker tags={build.tags} onChange={tags=>change({tags})}/>
    </details>
  </div>
}

export function BuildForm({ build, onClose, onApply, save, current, linked, hosted, publish }) {
  const [name, setName] = useState(build.name ?? '')
  const [notes, setNotes] = useState(build.notes)
  const [tags, setTags] = useState(() => sanitizeTags(build.tags))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [visibility, setVisibility] = useState(hosted && (linked || publish) ? 'link' : 'local')
  const retiring = linked && visibility === 'local'
  const action = retiring ? 'Save & disable link' : visibility === 'local' ? 'Save privately'
    : linked ? 'Update Build' : 'Save & create link'
  async function apply(mode = visibility) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onApply({ name: name.trim(), notes, tags }, mode)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }
  return (
    <Modal title={save ? 'Save Build' : 'Edit Build'} onClose={() => { if (!busy) onClose() }} wide>
      <form
        className="build-form"
        onSubmit={(e) => {
          e.preventDefault()
          apply()
        }}
      >
        <fieldset disabled={busy} className="build-fields">
          <label className="field">
            Build Name
            <input
              autoFocus
              maxLength={60}
              placeholder={characterName(build) || 'Untitled build'}
              value={name}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {save && <div role="radiogroup" className="build-privacy" aria-label="Visibility">
            <label><input type="radio" name="visibility" value="local" checked={visibility==='local'}
              onChange={()=>setVisibility('local')}/><span><strong>Private</strong>
              <small>Only in My Builds on this browser</small></span></label>
            {hosted && <label><input type="radio" name="visibility" value="link" checked={visibility==='link'}
              onChange={()=>setVisibility('link')}/><span><strong>Anyone with the link</strong>
              <small>{linked ? 'Keep the same address' : 'Share via a live link'}</small></span></label>}
          </div>}
          {save && retiring && <p className="warning">Saving privately disables the existing link permanently. Previously downloaded copies and cached previews may remain visible.</p>}
          {save && visibility==='link' && <p>Anyone with the link can view your character, notes, gear and Bindings. Keep this browser’s data to edit the original.</p>}
          <details open={!save} className="save-notes">
          <summary>Notes &amp; tags {tags.length > 0 && ' · '+tags.join(' · ')}</summary>
          <TagPicker tags={tags} onChange={setTags} />
          <label className="field">
            Notes
            <textarea
              maxLength={2000}
              rows={2}
              placeholder="Strategy, items, skills…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          </details>
          {error && <p className="warning" role="alert">{error}</p>}
          <div className="modal-actions save-actions">
            {save && current ? (
              <button type="button" className="btn" onClick={() => apply('copy')}>
                Save a private copy
              </button>
            ) : (
              <button type="button" className="btn" onClick={onClose}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn primary">
              {save ? <Bookmark /> : <Pencil />}
              {busy ? 'Saving…' : save ? action : 'Apply'}
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}
export function Share({ build, onClose, publicId, dirty, owner, onSave, hosted }) {
  const [status, setStatus] = useState('')
  const local = location.protocol === 'file:'
  const [live, setLive] = useState(Boolean(publicId))
  const url = live ? liveLink(publicId) : (local ? '' : location.origin + '/#b=') + serialize(build)
  const copied = local ? 'Code copied' : 'Link copied'
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setStatus(copied)
    } catch {
      const input = document.getElementById('share-link')
      input.select()
      setStatus(document.execCommand('copy') ? copied : 'Select and copy the text above.')
    }
  }
  const download = () => {
    const a = document.createElement('a')
    const file = new Blob([JSON.stringify(build, null, 2)], { type: 'application/json' })
    a.href = URL.createObjectURL(file)
    a.download = buildTitle(build).replace(/[^\p{L}\p{N}_-]+/gu, '-') + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  return (
    <Modal title="Share Build" onClose={onClose}>
      {publicId && (
        <div className="share-choice">
          <button aria-pressed={live} onClick={() => { setLive(true); setStatus('') }}>Live link</button>
          <button aria-pressed={!live} onClick={() => { setLive(false); setStatus('') }}>Snapshot</button>
        </div>
      )}
      {live ? (
        <p>
          Anyone with this link can open the latest saved version, including notes and Bindings.
          {dirty && (owner ? ' Use Update Build to include your changes.' : ' Your changes are only in your copy.')}
        </p>
      ) : local ? (
        <p>
          Copy the code or download the JSON file. On another device, open My Builds and select Import.
          Both formats include your notes and recorded Bindings.
        </p>
      ) : (
        <p>
          This snapshot includes your current edits, notes and Bindings. The link stays frozen at this version.
        </p>
      )}
      <input
        className="link-input"
        id="share-link"
        aria-label={local ? 'Build code' : 'Build link'}
        readOnly
        value={url}
        onClick={(e) => e.target.select()}
      />
      {hosted && live && (
        <p>
          <a className="text-link" target="_blank" rel="noreferrer" href={url + '/preview.png'}>
            <img className="share-preview" src={url + '/preview.png'} alt="Discord preview of the last saved version" />
            View Discord preview image
          </a>
        </p>
      )}
      {hosted && (!publicId || (live && dirty)) && (
        <p>
          <button className="text-link" onClick={onSave}>
            {owner ? 'Update Build' : 'Create a link that you can update'}
          </button>
        </p>
      )}
      <div className="modal-actions share-actions">
        <button className="btn" onClick={download}>
          <Download />
          Download JSON
        </button>
        <button className="btn primary" onClick={copy}>
          {status === copied ? <ClipboardCheck /> : <Copy />}
          {status === copied ? status : local ? 'Copy Code' : 'Copy Link'}
        </button>
      </div>
      {status && status !== copied && <p role="status">{status}</p>}
    </Modal>
  )
}
export function ImportBuild({ onClose, onLoad, hosted }) {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function load() {
    const id = linkId(content.trim())
    if (id && !content.includes('#b=')) {
      if (!hosted) return setError('Open this link on the Velura site, then download the JSON for offline use.')
      setBusy(true)
      try {
        const remote = await openLink(id)
        onLoad(remote.build)
      } catch (e) {
        setError(e.message)
        setBusy(false)
      }
      return
    }
    let candidate
    try {
      const str = content.trim()
      if (str.startsWith('{')) {
        const parsed = JSON.parse(str)
        if (typeof parsed.name === 'string' && parsed.points && Array.isArray(parsed.cards))
          candidate = sanitize(parsed)
      } else candidate = deserialize(str.split('#b=').at(-1))
    } catch {
      candidate = null
    }
    if (candidate) onLoad(candidate)
    else setError('Invalid build. Check the Velura Builder link, code, or file.')
  }
  return (
    <Modal title="Import Build" onClose={onClose}>
      <label className="field">
        Link, code, or JSON
        <textarea
          value={content}
          rows={4}
          placeholder="Paste your build link, code, or JSON here"
          onChange={(e) => {
            setError('')
            setContent(e.target.value)
          }}
        />
      </label>
      <label className="field">
        Or choose a JSON file
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files[0]
            if (!file) return
            if (file.size > 100000) {
              setContent('')
              setError('Choose a file no larger than 100 KB.')
              return
            }
            try {
              setContent(await file.text())
              setError('')
            } catch {
              setError('Could not read the file.')
            }
          }}
        />
      </label>
      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      <div className="modal-actions">
        <button className="btn primary" disabled={busy || !content.trim()} onClick={load}>
          Open in Builder
          <ArrowRight />
        </button>
      </div>
    </Modal>
  )
}
export function MyBuilds({ hosted, build, discordResult, needsCopy, saved, onLoad, onDelete, onNew, onImport, goToBuilder }) {
  const [filter, setFilter] = useState('')
  const present = new Set(saved.flatMap(({ build }) => build.tags))
  const available = tagOptions.filter(({ name }) => present.has(name))
  const selected = present.has(filter) ? filter : ''
  const visible = selected ? saved.filter(({ build }) => build.tags.includes(selected)) : saved
  return (
    <>
      <div className="page-heading">
        <h1>My Builds</h1>
        <div className="actions">
          <button className="btn" onClick={onImport}>
            <Upload />
            Import
          </button>
          <button className="btn primary" onClick={onNew}>
            <Plus />
            New Build
          </button>
        </div>
      </div>
      {hosted && <DiscordLibrary build={build} onLoad={onLoad} result={discordResult} needsCopy={needsCopy} />}
      <Panel className="saved">
        <SectionTitle icon={FolderOpen}>Saved in This Browser</SectionTitle>
        {!!available.length && (
          <div className="tag-filter">
            <Choice
              label="Filter builds by tag"
              items={available}
              group="group"
              value={selected}
              placeholder="All tags"
              onChange={setFilter}
            />
            <small aria-live="polite">
              {visible.length} {visible.length === 1 ? 'build' : 'builds'}
            </small>
          </div>
        )}
        {!saved.length && (
          <div className="empty-state">
            <FolderOpen size={38} />
            <h2>No saved builds yet</h2>
            <p>Set your stats in the Builder and choose Save Build.</p>
            <button className="btn" onClick={goToBuilder}>
              Go to Builder
              <ArrowRight />
            </button>
          </div>
        )}
        <div className="saved-grid">
          {visible.map(({ id, build: b, date, revision }) => (
            <section key={id}>
              <div className="pretitle">
                <Glyph name="Classes" size={17} />
                {b.race || '-'} · {b.className || '-'} · {isLinked({id, revision}) ? 'Anyone with link' : 'Private'}
              </div>
              <h2>{buildTitle(b)}</h2>
              {b.name && characterName(b) && <p className="saved-character">{characterName(b)}</p>}
              {hands.map((h) => b[h.weapon] && (
                <div className="saved-weapon" key={h.weapon}>
                  <ItemGlyph size={18} weapon={weapons.find((w) => w.name === b[h.weapon])} />
                  <small>{h.label}</small> {b[h.weapon]}
                </div>
              ))}
              {!!b.tags?.length && (
                <div className="tag-list">
                  {b.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="tag-button"
                      aria-pressed={tag === selected}
                      aria-label={'Filter by ' + tag}
                      onClick={() => setFilter(tag === selected ? '' : tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
              <p>
                Canto {b.canto} · Codex {usedPoints(b)}/200 · Remnants <RemnantCount build={b} />
              </p>
              {b.notes && <p className="build-notes">{b.notes}</p>}
              <div className="saved-actions">
                <small>{new Date(date).toLocaleDateString('en-US')}</small>
                {hosted && isLinked({ id, revision }) && (
                  <a href={liveLink(id)} aria-label={'Link to ' + buildTitle(b)} title="Open public link" target="_blank" rel="noreferrer">
                    <Link2 size={17} /> Link
                  </a>
                )}
                <button
                  className="icon-btn"
                  aria-label={'Delete ' + buildTitle(b)}
                  title="Delete Build"
                  onClick={() => onDelete(id, buildTitle(b))}
                >
                  <Trash2 size={17} />
                </button>
                <button className="btn" onClick={() => onLoad(b, id)}>
                  Open
                  <ArrowRight />
                </button>
              </div>
            </section>
          ))}
        </div>
      </Panel>
    </>
  )
}
