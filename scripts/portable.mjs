// Bundle the built static site as a single offline HTML document.
import { readFileSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'

const read = (path) => readFileSync('dist' + path, 'utf8')
const types = {
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
}
const data = (path) =>
  'data:' + types[extname(path)] + ';base64,' + readFileSync('dist' + path).toString('base64')
const notices =
  [
    'react',
    'react-dom',
    'scheduler',
    'lucide-react',
    'lz-string',
    'react-icons',
    '@fontsource/source-serif-4',
    '@fontsource/source-sans-3',
  ]
    .map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
    .join('\n\n')
const credits = notices + '\n\n' + read('/NOTO-LICENSE.txt')
writeFileSync('dist/LICENSES.txt', credits)
let html = read('/index.html')
const cssPath = html.match(/href="([^"]+\.css)"/)[1]
const scriptPath = html.match(/src="([^"]+\.js)"/)[1]
const css = read(cssPath).replace(/url\((\/[^)]+)\)/g, (_, path) => 'url(' + data(path) + ')')
const js = read(scriptPath)
  .replaceAll(/\/art\/(?:cards|outfits)\/[a-z0-9-]+\.png/g, data)
  .replaceAll('/art/velura.png', data('/art/velura.png'))
  .replaceAll(/\/art\/atlas-[a-z0-9]+\.(?:svg|png|webp)/g, data)
  .replaceAll('/art/moon.png', data('/art/moon.png'))
  .replaceAll(/<\/script/gi, '<\\/script')
html = html
  .replace('/art/moon.png', data('/art/moon.png'))
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]*><\/script>/, () => '<script type="module">' + js + '</script>')
  .replace('</body>', () => '<!--\n' + credits.replaceAll('-->', '-- >') + '\n-->\n</body>')
writeFileSync('Velura-Builder.html', html)
