import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildRoute, withPreview } from '../worker/preview.js'
import { linkPath } from '../src/links.js'
import { sanitize, showcase } from '../src/model.js'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const id = '07'.repeat(16)
const path = linkPath(id)

test('only canonical shared builds and their PNG previews are routed to D1', () => {
  assert.equal(buildRoute(path).id, id)
  assert.equal(buildRoute(path + '/').image, false)
  assert.equal(buildRoute(path + '/preview.png').image, true)
  assert.deepEqual(buildRoute(path + '/preview-19.png'), { id, image: true, revision: '19' })
  for (const bad of ['/', '/map', path + '/preview-0.png', path + '/img', path + 'a', '/b/' + 'A'.repeat(21) + 'B']) {
    assert.equal(buildRoute(bad), null)
  }
})

test('public build metadata escapes user text, excludes notes and uses a versioned PNG', () => {
  const build = sanitize({ ...showcase, name: '"<script>$&</script> onload="', notes: 'private-test', bindings: { Moonstone: 'hidden-test' } })
  const result = withPreview(html, id, { build, revision: 12 })
  assert.ok(result.includes('&quot;&lt;script&gt;$&amp;&lt;/script&gt; onload=&quot;'))
  assert.ok(result.includes('property="og:image" content="https://velurabuilder.cc' + path + '/preview-12.png"'))
  assert.ok(result.includes('property="og:url" content="https://velurabuilder.cc' + path + '"'))
  assert.ok(result.includes('summary_large_image'))
  assert.doesNotMatch(result, /<script>\$|private-test|hidden-test|X-Build-Key/)
  assert.equal(result.match(/<title>/g).length, 1)
})

test('Open Graph describes both weapons, including two of the same name', () => {
  for (const secondWeapon of ['Night Tanto','Recurve Bow']) {
    const build = sanitize({ ...showcase, weapon:'Night Tanto', secondWeapon })
    assert.ok(withPreview(html,id,{build, revision:1}).includes('Night Tanto · '+secondWeapon))
  }
})
