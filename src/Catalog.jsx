import { cardRarity } from './cardRarity.js'
import { WikiEntry } from './WikiEntry.jsx'
import { isPlainClick, readWikiLocation, wikiEntry, wikiHref } from './wikiLinks.js'
import { ItemDetails } from './ItemDetails'
import { EvidenceNotes } from './EvidenceNotes'
import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { races, classes, weapons, outfits, enchantments, racial, cards } from './model'
import { classLevel, lineageTotals } from './choices.js'
import { classFields, classPlan } from './classPlan.js'
import {
  Choice,
  Panel,
  SectionTitle,
  Modal,
  External,
  match,
  nfmt,
  NoResults,
  rarityLabel,
} from './ui'
import { ItemGlyph, WeaponPreview } from './ItemGlyph'
import { Glyph } from './Glyph'
import { hands } from './weapons.js'
import { CardFact, WikiCardText } from './Deck'
import { Binding, EnchantmentIcon } from './Gems'
import { enchantmentGuide } from './data/enchantments.js'
import { fieldGuide, reckoning } from './data/fieldNotes.js'
import { Reckoning } from './Reckoning'
import { WikiFilters } from './WikiFilters.jsx'
import { equipmentGuide, matchesFilters, wikiGroups, wikiSearchTerms } from './wikiFilters.js'

export const byName = (arr, x) => arr.find((v) => v.name === x)

const lineageOdds = lineageTotals(races)

function EntryInfo({ item, source, build }) {
  if (!item) return null
  const isWeapon = weapons.includes(item)
  return (
    <>
      {item.type && isWeapon && <WeaponPreview weapon={item} />}
      {outfits.includes(item) && <ItemGlyph slot="Outfit" name={item.name} size={124} />}
      <ItemDetails item={item} build={build} weapon={isWeapon} />
      {item.skills?.length > 0 && (
        <div className="skill-tags">
          {item.skills.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      )}
      {item.trait && (
        <div className="traits">
          <div>
            <h4>{item.trait.name} <small>Class passive</small></h4>
            <p>{item.trait.description}</p>
          </div>
        </div>
      )}
      {source && item.url && <External url={item.url} />}
    </>
  )
}
function Traits({ name }) {
  return (
    <div className="traits">
      {racial
        .filter((j) => j.tree === name)
        .map((t) => (
          <div key={t.name}>
            <h4>
              {t.name.startsWith('Born with') ? 'Birth trait' : t.name}{' '}
              <small>{t.kind}{t.trelloOnly && ' · Trello only'}</small>
            </h4>
            <p>{t.description}</p>
          </div>
        ))}
    </div>
  )
}
export function Abilities({ build, pick }) {
  const { note } = classPlan(build)
  const race = byName(races, build.race)
  return (
    <div className="loadout scroll">
      {note && <p className="class-note">{note}</p>}
      {classFields(build).map(({ key, label, items }) => {
        const cl = byName(classes, build[key])
        return (
          <section key={key} className="loadout-entry">
            <SectionTitle
              icon={Swords}
              action={
                <Choice
                  label={label}
                  items={items}
                  group="tier"
                  value={build[key]}
                  onChange={(v) => pick(key, v)}
                />
              }
            >
              {label}
            </SectionTitle>
            {cl && (
              <>
                <span className="pretitle">
                  {cl.tier} · Canto {classLevel(cl)}
                </span>
                {build.canto < classLevel(cl) && (
                  <div className="warning">This class requires Canto {classLevel(cl)} or higher.</div>
                )}
                <EntryInfo item={cl} build={build} source />
              </>
            )}
          </section>
        )
      })}
      <section className="loadout-entry">
        <SectionTitle
          icon={VenetianMask}
          action={
            <Choice
              label="Race"
              items={races}
              group="lineageRarity"
              value={build.race}
              onChange={(v) => pick('race', v)}
            />
          }
        >
          Race
        </SectionTitle>
        {race && (
          <>
            <span className="pretitle">{metadata(race)}</span>
            <EntryInfo item={race} build={build} />
            <Traits name={race.name} />
            {race.url && <External url={race.url} />}
          </>
        )}
      </section>
    </div>
  )
}

const symbol = (name) => function Symbol({ size }) {
  return <Glyph name={name} size={size} />
}
const Swords = symbol('Classes')
const VenetianMask = symbol('Mask')

const chapters = [
  ['Cards', symbol('Remnants'), cards, 'cards'],
  ['Races', VenetianMask, races, 'race'],
  ['Classes', Swords, classes, 'className'],
  ['Weapons', symbol('Temper'), weapons, 'weapon'],
  ['Outfits', symbol('Outfit'), outfits, 'outfit'],
  ['Equipment', symbol('Neck'), equipmentGuide, 'equipment'],
  ['Enchantments', EnchantmentIcon, enchantments, 'enchantment'],
  ['The Reckoning', symbol('Hourglass'), reckoning, 'reckoning'],
  ['Field Guide', symbol('Manual'), fieldGuide, 'guide'],
]
const chapterGroups = chapters.map(([, , items, key]) => wikiGroups(key, items))
function metadata(item) {
  if (item.topic) return [item.topic, item.danger && 'Danger Level ' + item.danger].filter(Boolean).join(' · ')
  if (item.lineageRarity) return item.lineageRarity + ' · ' + (item.chance == null ? 'Roll chance unconfirmed' : nfmt(item.chance) + '% recorded roll chance')
  if (item.chance === null) return 'Absent from the Lineages list'
  if (item.tier) return item.tier + ' · Canto ' + classLevel(item)
  const alternate = item.handRarity && item.handRarity !== item.rarity && item.handRarity + ' in hand'
  return [item.tree, item.slot, item.type, rarityLabel[item.rarity], alternate, item.attribute]
    .filter(Boolean)
    .join(' · ')
}
export function Compendium({ build, goToBuilder }) {
  const initial = readWikiLocation(location)
  const [tab, setTab] = useState(() => Math.max(0, chapters.findIndex(ch => ch[3] === initial?.key)))
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({})
  const [entry, setEntry] = useState(() => wikiEntry(chapters[tab][2], initial))
  const [missing, setMissing] = useState(() => Boolean(initial?.invalid || (initial?.slug && !wikiEntry(chapters[tab][2], initial))))
  useEffect(() => {
    // The dialog restores its own background; browser restoration runs later
    // and can otherwise jump to the top on Forward.
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = previous }
  }, [])
  useEffect(() => {
    function receive() {
      const route = readWikiLocation(location)
      if (!route) return
      const nextTab = Math.max(0, chapters.findIndex(ch => ch[3] === route.key))
      const nextEntry = wikiEntry(chapters[nextTab][2], route)
      if (nextTab !== tab) { setQuery(''); setFilters({}) }
      setTab(nextTab)
      setEntry(nextEntry)
      setMissing(Boolean(route.invalid || (route.slug && !nextEntry)))
    }
    window.addEventListener('popstate', receive)
    window.addEventListener('hashchange', receive)
    return () => {
      window.removeEventListener('popstate', receive)
      window.removeEventListener('hashchange', receive)
    }
  }, [tab])
  function openEntry(item, event) {
    if (event && !isPlainClick(event)) return
    event?.preventDefault()
    history.pushState({ wikiModal: true }, '', wikiHref(chapters[tab][3], item))
    setEntry(item)
    setMissing(false)
  }
  function closeEntry() {
    if (history.state?.wikiModal) history.back()
    else {
      history.replaceState(null, '', wikiHref(chapters[tab][3]))
      setEntry(null)
      setMissing(false)
    }
  }
  function entryLink(item) {
    return { href: wikiHref(chapters[tab][3], item), onClick: event => openEntry(item, event) }
  }
  const catalog = useRef(null)
  function scrollToTop() {
    if (catalog.current?.getBoundingClientRect().top < 0)
      catalog.current.scrollIntoView({ block: 'start' })
  }
  function search(text) {
    setQuery(text)
    scrollToTop()
  }
  function resetSearch() {
    setFilters({})
    search('')
  }
  const [title, Icon, items, key] = chapters[tab]
  const groups = chapterGroups[tab]
  const filtering = Object.values(filters).some(values => values.length)
  const entries = items.filter((c) =>
    matchesFilters(c, groups, filters) && match(
      query,
      c.name,
      c.description,
      c.sample,
      ...(c.tips || []),
      key === 'reckoning' ? title : '',
      key === 'enchantment' ? build.bindings?.[c.name] : '',
      metadata(c),
      ...wikiSearchTerms(c, key),
      ...(c.skills || []),
      c.trait?.name,
      c.trait?.description,
      ...(key === 'race'
        ? racial.filter((t) => t.tree === c.name).flatMap((t) => [t.name, t.description])
        : []),
    ),
  )
  const card = key === 'cards'
  const guide = key === 'guide'
  const { names } = classPlan(build)
  const perHand = key === 'weapon' || key === 'enchantment'
  const handSlot = (hand) => key === 'weapon' ? hand.weapon : hand.gem
  const isPicked = (item) =>
    key === 'className' ? names.includes(item?.name) : card
      ? build.cards.includes(item?.name)
      : perHand ? hands.some((h) => build[handSlot(h)] === item?.name) : build[key] === item?.name
  return (
    <>
      <div className="page-heading">
        <h1>Wiki</h1>
        <button className="btn" onClick={goToBuilder}>
          Back to Builder <ArrowRight />
        </button>
      </div>
      <Panel className="reference wiki-reference">
        <div className="chapters">
          {chapters.map(([name, I, list], i) => (
            <a
              className={tab === i ? 'active' : ''}
              href={wikiHref(chapters[i][3])}
              onClick={(event) => {
                if (!isPlainClick(event)) return
                event.preventDefault()
                history.pushState(null, '', wikiHref(chapters[i][3]))
                setTab(i)
                setEntry(null)
                setMissing(false)
                resetSearch()
              }}
              key={name}
            >
              <I size={18} />
              {name}
              <small>{list.length}</small>
            </a>
          ))}
        </div>
        <div className="catalog" ref={catalog}>
          <WikiFilters key={key} title={title} icon={Icon} groups={groups}
            query={query} search={search} count={entries.length}
            selected={filters} onChange={setFilters} scrollToTop={scrollToTop} />
          {key === 'race' && !query && !filtering && (
            <div><p className="class-note">Roll odds follow the community board revision of 22 Dec 2026, when Enkari became Wukari and moved to Legendary with Onari.</p><div className="equipment-stats" role="group" aria-label="Recorded lineage odds by rarity">
              {Object.entries(lineageOdds).map(([rarity, chance]) => (
                <div key={rarity} data-tone={rarity}>
                  <small data-tone={rarity}>{rarity} · recorded</small>
                  <b>{nfmt(chance)}%</b>
                </div>
              ))}
            </div></div>
          )}
          {key === 'className' && !query && !filtering && (
            <p className="class-note">Double Super counts as Ultra for bloodline goals. Heart Path shares one slot with Martial Pinnacle.</p>
          )}
          {key === 'reckoning' ? (
            <Reckoning rows={entries} clear={resetSearch} entryLink={entryLink} />
          ) : card ? (
            <div className="wiki-card-list">
              {!entries.length && <NoResults clear={resetSearch} />}
              {entries.map(c => (
                <a key={c.name} data-tone={cardRarity(c.rarity)} {...entryLink(c)}>
                  <WikiCardText card={c} picked={isPicked(c)} />
                </a>
              ))}
            </div>
          ) : (
            <>
              {key === 'enchantment' && <div className="binding-intro">Gem enchanting · <strong>400 sen per application</strong> in the recorded smith dialogues. Replaces the current enchantment. <External url={enchantmentGuide}>Enchantment guide</External></div>}
              <div className="wiki-item-grid">
                {!entries.length && <NoResults clear={resetSearch} />}
                {entries.map(item => <WikiEntry key={item.name} item={item} category={key} picked={isPicked(item)} link={entryLink(item)} />)}
              </div>
            </>
          )}
        </div>
      </Panel>
      {missing && <Modal title="Item not found" onClose={closeEntry}>
        <p>This Wiki link does not match a documented item. Close it to browse the catalog.</p>
      </Modal>}
      {entry && (
        <Modal title={card ? 'Card Details' : entry.name} onClose={closeEntry}>
          {guide ? (
            <>
              <div className="pretitle">{metadata(entry)}</div>
              <p className="item-description">{entry.description}</p>
              <ul className="guide-tips">{entry.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>
            </>
          ) : key === 'equipment' ? (
            <><div className="pretitle">{entry.type} · {entry.effect || entry.unit || entry.slot}</div>
              <p>{entry.description}</p>
              {entry.requirements && <p>Requires {entry.requirements}</p>}
              <EvidenceNotes kind="equipment" name={entry.name} /></>
          ) : key === 'reckoning' ? (
            <p>Earn up to {entry.cap} points in {entry.name}. Track your score in The Reckoning.</p>
          ) : card ? (
            <CardFact card={entry} build={build} extended />
          ) : (
            <>
              {key === 'enchantment' ? (
                <Binding gem={entry} build={build} expanded />
              ) : (
                <>
                  <div className="pretitle">{metadata(entry)}</div>
                  <EntryInfo item={entry} build={build} source />
                </>
              )}
              {key === 'race' && <Traits name={entry.name} />}
            </>
          )}
        </Modal>
      )}
    </>
  )
}
