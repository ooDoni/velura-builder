import { sanitize } from './model.js'

export const validId = (id) => typeof id === 'string' && /^[0-9a-f]{32}$/.test(id)
export function linkPath(id) {
  const raw = String.fromCharCode(...id.match(/../g).map((byte) => parseInt(byte, 16)))
  return '/b/' + btoa(raw).slice(0, 22).replaceAll('+', '-').replaceAll('/', '_')
}
export const liveLink = (id) => location.origin + linkPath(id)
export const isLinked = (entry) => validId(entry?.id) && Number.isSafeInteger(entry.revision) && entry.revision > 0
export function linkId(input) {
  try {
    const url = new URL(input)
    const slug = /^\/b\/([A-Za-z0-9_-]{22})\/?$/.exec(url.pathname)?.[1]
    if (!slug || !/^https?:$/.test(url.protocol)) return null
    const bytes = atob(slug.replaceAll('-', '+').replaceAll('_', '/') + '==')
    const id = Array.from(bytes, (byte) => byte.charCodeAt(0).toString(16).padStart(2, '0')).join('')
    return linkPath(id) === '/b/' + slug ? id : null
  } catch {
    return null
  }
}

export function randomHex(bytes) {
  const data = crypto.getRandomValues(new Uint8Array(bytes))
  return Array.from(data, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

// The public ID and the editing credential are independent. Never include the latter
// in the build, URL, imports, exported backups, or the public response.
const editorKey = (id) => 'velura:edit:' + id
export function hasEditor(id) {
  try {
    return validId(id) && /^[0-9a-f]{64}$/.test(localStorage.getItem(editorKey(id)))
  } catch {
    return false
  }
}

async function request(id, method, revision, build) {
  if (!validId(id)) throw new Error('Invalid build link.')
  const headers = {}
  if (method !== 'GET') {
    if (!hasEditor(id)) throw new Error('This browser cannot update that link. Save a copy to get a new link.')
    headers['X-Build-Key'] = localStorage.getItem(editorKey(id))
  }
  const body = method === 'PUT' ? JSON.stringify({ revision, build: sanitize(build) }) : undefined
  if (body) headers['Content-Type'] = 'application/json'
  const url = '/api/builds/' + id + (method === 'DELETE' ? '?revision=' + revision : '')
  let result, info
  try {
    result = await fetch(url, {
      method, headers, body, cache: 'no-store', redirect: 'error',
      signal: AbortSignal.timeout(18000),
    })
    info = await result.json()
  } catch {
    throw new Error('The build service is unavailable. Check your connection and try again.')
  }
  if (!result.ok) {
    const messages = {
      403: 'This browser cannot edit the original. Save a copy to get your own link.',
      404: 'This build link no longer exists.',
      409: 'The link changed in another tab. Reopen it to see the latest version, or save a copy.',
      413: 'This build is too large. Shorten your notes and try again.',
    }
    throw new Error(messages[result.status] || 'Could not process this build. Check the details and try again.')
  }
  return info
}

export async function openLink(id) {
  const { build, revision } = await request(id, 'GET')
  return { id, build: sanitize(build), revision }
}

export async function publishBuild(build, previous) {
  const id = previous?.id ?? randomHex(16)
  if (!previous) {
    try {
      localStorage.setItem(editorKey(id), randomHex(32))
    } catch {
      throw new Error('Enable browser storage to keep editing access, or use Share to export.')
    }
  }
  const { revision } = await request(id, 'PUT', previous?.revision ?? 0, build)
  return { id, revision, build, date: Date.now() }
}

export async function unpublish(entry) {
  await request(entry.id, 'DELETE', entry.revision)
  localStorage.removeItem(editorKey(entry.id))
}
