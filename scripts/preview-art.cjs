// Regenerate worker/preview-art.json only when changing the social image design.
// Optional design-time tool: @napi-rs/canvas 0.1.100. Not needed to build or serve the app.
const { createCanvas, GlobalFonts, Path2D, loadImage } = require('@napi-rs/canvas')
const fs = require('node:fs')
const { deflateSync } = require('node:zlib')
const character = require('../src/data/native.json')
const nativeImages = new Map()
const attrs = ['Sinew', 'Breath', 'Resolve', 'Vitality', 'Mushin']
for (const [name, family, weight] of [
  ['Title', 'source-serif-4', 700],
  ['Label', 'source-sans-3', 700],
  ['Body', 'source-sans-3', 600],
]) {
  GlobalFonts.registerFromPath(
    'node_modules/@fontsource/' + family + '/files/' + family + '-latin-' + weight + '-normal.woff',
    name,
  )
  GlobalFonts.registerFromPath(
    'node_modules/@fontsource/' + family + '/files/' + family + '-latin-ext-' + weight + '-normal.woff',
    name + 'Ext',
  )
}
const width = 1200,
  height = 630
const bg = '#191a21',
  gold = '#e3c58b',
  bright = '#fff1d1',
  muted = '#b7af9d',
  stroke = '#806b48'
const canvas = createCanvas(width, height)
const ctx = canvas.getContext('2d')
function text(str, x, y, font, color, align = 'left', tracking = 0) {
  ctx.fillStyle = color
  ctx.font = font
  ctx.textAlign = align
  ctx.letterSpacing = tracking + 'px'
  ctx.fillText(str, x, y)
}
function line(coords, color = stroke, size = 1) {
  ctx.lineWidth = size
  ctx.strokeStyle = color
  ctx.stroke(new Path2D(coords))
}
function rect(x, y, w, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}
function diamond(x, y, r, color) {
  ctx.fillStyle = color
  ctx.fill(
    new Path2D(
      'M' + x + ' ' + (y - r) + 'l' + r + ' ' + r + '-' + r + ' ' + r + '-' + r + '-' + r + 'Z',
    ),
  )
}
const outlines = require('../src/data/outlines.json')
const outfitSprites = require('../src/data/outfit-sprites.json')
const weaponIcons = require('../src/data/weapon-icons.json')
const pieces = require('../src/data/item-sprites.json')
const symbols = require('../src/data/sprites.json')
const ink = '#30281c', paper = '#d4c5a7', sand = '#6a5233'
function glyph(path,x,y,w,n=16,color=ink) {
  const cell=createCanvas(w,w).getContext('2d')
  cell.drawImage(nativeImages.get(path),0,0,w,w)
  cell.globalCompositeOperation='source-in'
  cell.fillStyle=color
  cell.fillRect(0,0,w,w)
  ctx.drawImage(cell.canvas,x,y)
}
async function backdrop() {
  for (const data of Object.values(character)) nativeImages.set(data,await loadImage(data))
  const [logo,weave,rails,divider,tile] = await Promise.all(
    ['velura.png','card-weave.svg','frames-panel.png','frames-divider.png','frames-piece.png'].map(f=>loadImage('public/art/'+f)))
  function frame(img,s,x,y,w,h) {
    const xs=[0,s,img.width-s,img.width], ys=[0,s,img.height-s,img.height]
    const X=[x,x+s,x+w-s,x+w], Y=[y,y+s,y+h-s,y+h]
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) if(i!==1||j!==1)
      ctx.drawImage(img,xs[i],ys[j],xs[i+1]-xs[i],ys[j+1]-ys[j],X[i],Y[j],X[i+1]-X[i],Y[j+1]-Y[j])
  }
  function panel(x,y,w,h,light=false) {
    rect(x+3,y+4,w-6,h-8,light ? paper : bg)
    if (!light) {
      ctx.globalAlpha=.45
      rect(x+3,y+4,w-6,h-8,ctx.createPattern(weave,'repeat'))
      ctx.globalAlpha=1
    }
    frame(rails,27,x,y,w,h)
  }
  rect(0,0,width,height,'#0e0f13')
  panel(12,12,299,606)
  panel(316,12,399,265,true)
  panel(316,281,399,337)
  panel(720,12,468,203,true)
  panel(720,219,468,399)
  ctx.drawImage(logo,74,37,176,53)
  ctx.drawImage(divider,61,100,201,16)
  frame(tile,17,66,227,191,183)
  ctx.drawImage(divider,61,461,201,16)
  text('VELURABUILDER.CC',162,590,'16px Label',muted,'center',2)
  glyph(character.grace,49,532,21,16,gold)
  glyph(character.malice,164,532,21,16,'#d47970')
  text('Codex',342,54,'25px Title',ink)
  line('M342 65H688',sand)
  attrs.forEach((key,i)=>{
    const y=91+i*36
    glyph(character[key],342,y-16,21)
    text(key,372,y+1,'21px Body',ink)
    rect(474,y-9,156,6,'#b4a483')
    diamond(474,y-6,4,sand)
  })
  text('Equipment',342,326,'24px Title',bright)
  line('M342 337H689')
  line('M342 412H689')
  text('Stat bonuses',745,54,'25px Title',ink)
  line('M746 65H1160M955 78V188',sand)
  const stats=[
    ['Health',character.Vitality],['Damage',character.Mushin],
    ['Posture',character.Resolve],['P. damage',character.Resolve],
    ['Blood',character.blood],['Reduction',character.reduction],
    ['Pulse',character.pulse],['Speed',character.Breath],
  ]
  stats.forEach(([key,path],i)=>{
    const x=746+222*(i%2), y=92+31*Math.floor(i/2)
    glyph(path,x,y-14,17)
    text(key,x+24,y,'19px Body',ink)
  })
  glyph(character.Remnants,745,243,23,16,gold)
  text('Remnants',778,264,'25px Title',bright)
  line('M746 278H1160M746 570H1160')
}
const palette = []
function rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}
for (const color of [bright, gold, muted, '#87dac8', '#94c8f2']) {
  for (let i = 0; i < 20; i++)
    palette.push(rgb(color).map((v, k) => Math.round((v * i) / 19 + rgb(bg)[k] * (1 - i / 19))))
}
for (const color of [ink,sand]) {
  for (let i = 0; i < 20; i++) palette.push(rgb(color).map((v,k)=>Math.round(v*i/19+rgb(paper)[k]*(1-i/19))))
}
for(const pair of [['#0c0d11','#30303a'],['#190f09','#c2a566'],['#2f1515','#c14235'],['#824f30','#fed06d'],['#5e5e61','#ffffff'],['#392042','#ce98cc'],['#283052','#8a9cb4'],['#263730','#86abab'],['#594944','#deccae'],['#41374a','#a290aa']]){
  const a=rgb(pair[0]),b=rgb(pair[1])
  for(let i=0;i<11;i++) palette.push(a.map((v,k)=>Math.round(v+(b[k]-v)*i/10)))
}
palette.push(rgb('#b4a483'),rgb('#d47970'))
const mapped = new Map()
function nearestColor(pixels,i) {
    if(pixels[i+3]<90) return 255
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
    const key = r * 65536 + g * 256 + b
    if (!mapped.has(key)) {
      let nearest = 0, diff = Infinity
      palette.forEach(([u,v,w],j)=>{
        const d=(r-u)**2+(g-v)**2+(b-w)**2
        if(d<diff){ nearest=j; diff=d }
      })
      mapped.set(key,nearest)
    }
    return mapped.get(key)
}
async function makeIcons(blobs) {
  const icons={}
  async function store(name,size,src) {
    const cell=createCanvas(size,size).getContext('2d')
    const image=await loadImage(src)
    const s=Math.min(size/image.width,size/image.height)
    cell.drawImage(image,(size-s*image.width)/2,(size-s*image.height)/2,s*image.width,s*image.height)
    icons[name]=[size,blobs.length]
    const pixels=cell.getImageData(0,0,size,size).data
    for(let i=0;i<pixels.length;i+=4) blobs.push(nearestColor(pixels,i))
  }
  for(const [name,src] of Object.entries(weaponIcons)) {
    await store('weapon/'+name,49,src)
    await store('hand/'+name,27,src)
  }
  for(const name of Object.keys(outlines.slots)) await store('slot/'+name,23,character[name])
  for(const [name,path] of Object.entries(pieces.items)) await store('item/'+name,26,path)
  for(const [name,path] of Object.entries(outfitSprites)) await store('outfit/'+name,154,'public'+path)
  for(const [name,path] of Object.entries(pieces.slots)) await store('worn/'+name,27,path)
  for(const [name,record] of Object.entries(symbols)) if(record.icon) await store('card/'+name,22,'public'+record.icon)
  await store('moon',118,'public/art/moon.png')
  await store('outfit',94,character.Outfit)
  return icons
}
function template() {
  const pixels = ctx.getImageData(0, 0, width, height).data
  const frame = Buffer.alloc((width + 1) * height)
  for(let i=0;i<pixels.length;i+=4) frame[i/4+1+Math.floor(i/4/width)]=nearestColor(pixels,i)
  return frame
}
function fontData(blobs) {
  const fonts = {}
  const alphabet =
    Array.from({ length: 224 }, (_, i) => String.fromCharCode(32 + i)).join('') + '…—–•’“”īǔō'
  const atlas = createCanvas(96, 78).getContext('2d')
  for (const [id, style] of Object.entries({
    title: '27px Title',
    body: '21px Body',
    label: '24px Label',
    small: '18px Body',
    tiny: '16px Body',
  })) {
    const glyphs = {}
    fonts[id] = glyphs
    atlas.font = style
    atlas.fillStyle = '#fff'
    for (const ch of alphabet) {
      if (ch.charCodeAt(0) >= 127 && ch.charCodeAt(0) <= 160) continue
      atlas.font = /[īǔō]/.test(ch) ? style + 'Ext' : style
      atlas.clearRect(0, 0, 96, 78)
      atlas.fillText(ch, 10, 57)
      const data = atlas.getImageData(0, 0, 96, 78).data
      let x1 = 95,
        y1 = 77,
        x2 = 0,
        y2 = 0
      for (let i = 0; i < 96 * 78; i++)
        if (data[i * 4 + 3]) {
          const x = i % 96,
            y = Math.floor(i / 96)
          x1 = Math.min(x, x1)
          y1 = Math.min(y, y1)
          x2 = Math.max(x, x2)
          y2 = Math.max(y, y2)
        }
      const w = Math.max(0, x2 - x1 + 1),
        h = Math.max(0, y2 - y1 + 1)
      glyphs[ch] = [Math.round(atlas.measureText(ch).width), x1 - 10, y1 - 57, w, h, blobs.length]
      for (let y = y1; y <= y2; y++)
        for (let x = x1; x <= x2; x++) blobs.push(Math.round((data[(y * 96 + x) * 4 + 3] * 19) / 255))
    }
  }
  return fonts
}
async function build() {
  await backdrop()
  const glyphs = []
  const fonts = fontData(glyphs)
  const icons=await makeIcons(glyphs)
  const background = template()
  const data = deflateSync(Buffer.concat([background, Buffer.from(glyphs)]), { level: 9 })
  fs.writeFileSync(
    'worker/preview-art.json',
    JSON.stringify({ width, height, palette: palette.flat(), fonts, icons, data: data.toString('base64') }) +
      '\n',
  )
}
build().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
