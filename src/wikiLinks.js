// Readable item URLs; names remain the catalog's persistent identity.
export const wikiCategories = {
  cards: 'cards', race: 'races', className: 'classes', weapon: 'weapons',
  outfit: 'outfits', equipment: 'equipment', enchantment: 'enchantments',
  reckoning: 'reckoning', guide: 'field-guide',
}

export function wikiSlug(name) {
  return name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function wikiPath(key = 'cards', item) {
  return '/wiki/' + wikiCategories[key] + (item ? '/' + wikiSlug(item.name) : '')
}

export function wikiHref(key, item, protocol = globalThis.location?.protocol) {
  const path = wikiPath(key, item)
  return protocol === 'file:' ? '#' + path.slice(1) : path
}

export function readWikiLocation(location) {
  const path = location.hash?.startsWith('#wiki') ? '/' + location.hash.slice(1) : location.pathname
  if (!/^\/wiki(?:\/|$)/.test(path || '')) return null
  const parts = path.replace(/\/$/, '').split('/').slice(2)
  const key = parts[0] ? Object.keys(wikiCategories).find(key => wikiCategories[key] === parts[0]) : 'cards'
  return { key: key || 'cards', slug: parts[1] || null, invalid: !key || parts.length > 2 }
}

// Links shared while a name was still cut short in the captures.
const renamed = {
  'golden-straw': 'golden-straw-kasa', crimson: 'crimson-sash',
  'broken-tsuba': 'broken-tsuba-of-the-kensei', 'lantern-of-the': 'lantern-of-the-drowned',
}
export function wikiEntry(items, route) {
  if (route?.invalid || !route?.slug) return null
  const find = slug => items.find(item => wikiSlug(item.name) === slug)
  return find(route.slug) || (Object.hasOwn(renamed, route.slug) && find(renamed[route.slug])) || null
}

export function isPlainClick(event) {
  return !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
}

// Only the documented Wiki path shape receives the app shell on the server.
export function isWikiPath(path) {
  return /^\/wiki(?:\/[a-z0-9-]+(?:\/[a-z0-9-]+)?)?\/?$/.test(path)
}
