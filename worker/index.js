import { isWikiPath } from '../src/wikiLinks.js'
import { handleDiscord } from './discord.js'
import { handleBuild } from './builds.js'
import { buildRoute, loadPreview, withPreview } from './preview.js'
import { renderBuild } from './render.js'
import assets from 'velura:assets'
import inventory from 'velura:inventory'

async function previewImage(route, preview, method) {
  const headers = {
    'Content-Type': 'image/png',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
  }
  if (!preview || (route.revision && route.revision !== String(preview.revision)))
    return new Response(null, { status: 404, headers })
  return new Response(method === 'HEAD' ? null : await renderBuild(preview.build), { headers })
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/discord/')) return handleDiscord(request, env)
    if (pathname.startsWith('/api/')) return handleBuild(request, env.DB)
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })

    const route = buildRoute(pathname)
    let preview
    if (route) {
      try {
        preview = await loadPreview(env.DB, route.id)
        if (route.image) return await previewImage(route, preview, request.method)
      } catch {
        if (route.image) return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } })
        // A preview failure must not keep the interactive Builder from trying to open.
      }
    }
    let path = route || isWikiPath(pathname) || /^\/map\/?$/.test(pathname) ? '/' : pathname
    if (path === '/art/atlas-base.webp') path = '/art/atlas-overview.webp'
    if (path.endsWith('/')) path += 'index.html'
    // Resolve individual card and seal URLs from earlier releases too.
    const frame = path.match(/^\/art\/cards\/[a-z0-9-]+-(icon|card)\.(?:svg|png|webp)$/)
    if (frame) {
      const entry = inventory[path.replace(/-(?:icon|card)\.\w+$/, '-card.png')]
      if (entry) {
        const [sheet, y, height, total] = entry
        const icon = frame[1] === 'icon'
        const [x, top, w, h] = icon ? [58, y + 51, 120, 116] : [0, y, 236, height]
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${top} ${w} ${h}">` +
          `<image width="236" height="${total}" href="data:image/webp;base64,${assets[sheet][1]}"/></svg>`
        return new Response(request.method === 'HEAD' ? null : svg, { headers: {
          'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff',
        } })
      }
    }
    // URLs cached by previous releases still work.
    if (/^\/art\/(?:cards\/[a-z0-9-]+-(?:card|hand|wisp)|outfits\/[a-z0-9-]+|atlas-[a-z]+|moon|velura)\.png$/.test(path) && !Object.hasOwn(assets,path)) {
      const mapped = path.replace(/\.png$/, '.webp')
      if (Object.hasOwn(assets,mapped)) return Response.redirect(new URL(mapped,request.url),302)
    }
    if (!Object.hasOwn(assets, path)) return new Response('Page not found.', { status: 404 })
    const [contentType, content, binary] = assets[path]
    const headers = {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable'
        : contentType.includes('html') ? 'no-cache' : 'public, max-age=3600',
    }
    if (path === '/index.html') {
      headers['Content-Security-Policy'] = "default-src 'self'; script-src 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'"
    }
    if (request.method === 'HEAD') return new Response(null, { headers })
    if (preview) {
      headers['Cache-Control'] = 'no-store'
      return new Response(withPreview(content, route.id, preview), { headers })
    }
    const body = binary ? Uint8Array.from(atob(content), ch => ch.charCodeAt(0)) : content
    return new Response(body, { headers })
  },
}
