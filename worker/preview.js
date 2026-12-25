import { linkId, linkPath } from '../src/links.js'
import { buildTitle, sanitize } from '../src/model.js'

// Use the public origin even when the hosting proxy rewrites the request host.
const origin = 'https://velurabuilder.cc'
const imagePath = /^(\/b\/[A-Za-z0-9_-]{22})\/preview(?:-([1-9]\d{0,15}))?\.png$/

export function buildRoute(pathname) {
  const image = imagePath.exec(pathname)
  const path = image ? image[1] : pathname
  if (!/^\/b\/[A-Za-z0-9_-]{22}\/?$/.test(path)) return null
  const id = linkId(origin + path)
  if (!id) return null
  return { id, image: Boolean(image), revision: image?.[2] }
}

export async function loadPreview(db, id) {
  const row = await db
    .prepare('SELECT payload, revision FROM builds WHERE id = ? AND payload IS NOT NULL')
    .bind(id)
    .first()
  return row && { revision: row.revision, build: sanitize(JSON.parse(row.payload)) }
}

function escape(value) {
  return value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

// Provide metadata on the first HTML response. Discord doesn't run the app.
export function withPreview(html, id, { build, revision }) {
  const url = origin + linkPath(id)
  const image = url + '/preview-' + revision + '.png'
  const title = escape(buildTitle(build)) + ' · Velura Builder'
  const summary = escape([build.race, build.className, build.secondClass, build.extraClass, build.weapon, build.secondWeapon,
    'Canto ' + build.canto, build.cards.length + (build.cards.length === 1 ? ' card' : ' cards'),
    ...build.tags].filter(Boolean).join(' · '))
  const head = [
    '<title>' + title + '</title>',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Velura Builder">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + summary + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="' + title + ' · ' + summary + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:image" content="' + image + '">',
    '<meta name="robots" content="noindex">',
  ].join('\n')
  return html.replace('<title>Velura Builder</title>', () => head)
}
