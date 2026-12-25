// Preserve the original sequence of ink and transparent cuts as vector paths.
// Each cut masks only earlier marks, so later highlights remain visible.
function svgInk(marks, viewBox, transform = '') {
  let body = '', defs = '', count = 0
  for (const { path, erase, stroke, width = 1.6 } of marks) {
    const shape = `<path d="${path}" ${stroke ? `fill="none" stroke="${erase ? '#000' : '#fff'}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${erase ? '#000' : '#fff'}" fill-rule="evenodd"`}/>`
    if (erase) {
      const id = 'cut' + count++
      defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-512" y="-512" width="1024" height="1024" style="mask-type:luminance"><rect x="-512" y="-512" width="1024" height="1024" fill="#fff"/>${shape}</mask>`
      body = `<g mask="url(#${id})">${body}</g>`
    } else body += shape
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><defs>${defs}</defs><g${transform ? ` transform="${transform}"` : ''}>${body}</g></svg>`
}
function svgUrl(svg) { return 'data:image/svg+xml,' + encodeURIComponent(svg) }
module.exports = { svgInk, svgUrl }
