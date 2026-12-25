// The frame and text masks are compiled once by scripts/preview-art.cjs.
// An indexed image keeps a request's mutable raster below 800 KiB.
import art from './preview-art.json' with { type: 'json' }
import { attributes, buildTitle, characterName, cards, sanitize, usedPoints, weapons, breakdown, classes, requirement, deckLimit } from '../src/model.js'
import { gearItem, gearSlots } from '../src/gear.js'

const { width, height, fonts } = art
const stride = width + 1 // one PNG filter byte per row
const frameBytes = stride * height
const palette = Uint8Array.from(art.palette)
const ivory = 0,
  gold = 20,
  muted = 40,
  teal = 60,
  blue = 80
const rarities = new Map(cards.map((c) => [c.name, c.rarity]))
let artwork

async function transform(bytes, stream) {
  const data = new Response(bytes).body.pipeThrough(stream)
  return new Uint8Array(await new Response(data).arrayBuffer())
}

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let c = index
  for (let i = 0; i < 8; i++) c = (c & 1 ? 0xedb88320 : 0) ^ (c >>> 1)
  return c
})

async function encodePng(frame) {
  const data = await transform(frame, new CompressionStream('deflate'))
  const png = new Uint8Array(8 + 4 * 12 + 13 + palette.length + data.length)
  const view = new DataView(png.buffer)
  png.set([137, 80, 78, 71, 13, 10, 26, 10])
  let offset = 8
  const chunk = (name, bytes) => {
    view.setUint32(offset, bytes.length)
    offset += 4
    const start = offset
    for (const c of name) png[offset++] = c.charCodeAt(0)
    png.set(bytes, offset)
    offset += bytes.length
    let crc = 0xffffffff
    for (let i = start; i < offset; i++) crc = crcTable[(crc ^ png[i]) & 255] ^ (crc >>> 8)
    view.setUint32(offset, crc ^ 0xffffffff)
    offset += 4
  }
  chunk('IHDR', [
    width >>> 24,
    width >>> 16,
    width >>> 8,
    width,
    height >>> 24,
    height >>> 16,
    height >>> 8,
    height,
    8,
    3,
    0,
    0,
    0,
  ])
  chunk('PLTE', palette)
  chunk('IDAT', data)
  chunk('IEND', [])
  return png
}

function painter(frame) {
  function text(content, font, color, x, baseline, limit, align = 'left') {
    const glyphs = fonts[font]
    const chars = []
    let length = 0
    for (const ch of String(content).normalize('NFC').replace(/\s+/g, ' ').trim()) {
      const glyph = glyphs[ch] || glyphs[ch.normalize('NFD')[0]] || glyphs['?']
      if (length + glyph[0] > limit) {
        const dots = glyphs['…']
        while (chars.length && length + dots[0] > limit) length -= chars.pop()[0]
        chars.push(dots)
        length += dots[0]
        break
      }
      length += glyph[0]
      chars.push(glyph)
    }
    if (align === 'right') x -= length
    if (align === 'center') x -= Math.round(length / 2)
    for (const [advance, sx, sy, w, h, start] of chars) {
      let mask = start + frameBytes
      for (let j = 0; j < h; j++) {
        const row = (baseline + sy + j) * stride + 1 + x + sx
        for (let i = 0; i < w; i++) {
          const alpha = artwork[mask++]
          if (alpha) frame[row + i] = color + alpha
        }
      }
      x += advance
    }
  }
  function rect(x, y, w, h, color) {
    for (let j = 0; j < h; j++) {
      const start = (j + y) * stride + 1 + x
      frame.fill(color + 19, start, start + w)
    }
  }
  function icon(name,x,y) {
    const item=art.icons[name]
    if (!item) return false
    const [side,start]=item
    let pos=frameBytes+start
    for(let j=0;j<side;j++) for(let i=0;i<side;i++) {
      const px=artwork[pos++]
      if(px!==255) frame[(j+y)*stride+1+x+i]=px
    }
    return true
  }
  return { text, rect, icon }
}

export async function renderBuild(input) {
  // Cache immutable bytes only. A pending stream belongs to its own request.
  if (!artwork) {
    const raw = atob(art.data)
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i)
    artwork = await transform(bytes, new DecompressionStream('deflate'))
  }
  const b = sanitize(input)
  const frame = artwork.slice(0, frameBytes)
  const { text, rect, icon } = painter(frame)
  const ink=100, sand=120
  const {total}=breakdown(b)
  const gear = gearSlots.map(slot=>gearItem(b,slot)).filter(piece=>piece.name)
  const weapon = weapons.find(w=>w.name===b.weapon)
  const outfit = gear.find(p=>p.slot==='Outfit')
  const center = (s,font,y,color=ivory) => text(s,font,color,162,y,255,'center')
  center(buildTitle(b),'title',147)
  center([b.name && characterName(b),b.race].filter(Boolean).join(' · ') || 'Wanderer','small',177,gold)
  const selectedClasses = [b.className, b.secondClass, b.extraClass].filter(Boolean)
  center(selectedClasses.join(' · ') || 'Class unassigned','body',205)
  if (!outfit) icon('moon',103,258)
  else if (!icon('outfit/'+outfit.name,85,241)) icon('outfit',115,269)
  center(outfit?.name || 'Velura Builder','body',434,gold)
  center(outfit?.passive.split(' · ')[0] || outfit?.rarity || 'Character sheet','tiny',454,muted)
  center('Canto '+b.canto,'title',510)
  text('Grace '+b.grace,'small',ivory,76,550,86)
  text('Malice '+b.malice,'small',ivory,191,550,94)
  text(usedPoints(b)+' / 200','label',sand,687,54,135,'right')
  attributes.forEach((key,i)=>{
    const y=91+36*i
    rect(474,y-9,Math.round(156*b.points[key]/75),6,sand)
    text(b.points[key],'label',ink,687,y+1,52,'right')
  })
  ;['health','damage','posture','postureDamage','blood','reduction','pulse','speed'].forEach((k,i)=>{
    const percent=i%2===1?'%':''
    const value=Number(total[k].toFixed(2))
    text((value>0?'+':'')+value+percent,'body',ink,939+222*(i%2),92+31*Math.floor(i/2),82,'right')
  })
  text(gear.length+' / '+gearSlots.length,'body',gold,687,325,105,'right')
  if (b.secondWeapon || b.secondEnchantment) {
    const secondary = weapons.find(w=>w.name===b.secondWeapon)
    ;[[weapon,b.enchantment],[secondary,b.secondEnchantment]].forEach(([item,gem],i)=>{
      const y=344+i*32
      if(item) icon('hand/'+item.type,338,y)
      text(i ? 'Off' : 'Main','tiny',gold,371,y+19,43)
      text(item?.name || 'Empty','small',ivory,414,y+19,157)
      text(gem || (item?.posture != null ? item.posture+' posture' : ''),'tiny',muted,689,y+19,112,'right')
    })
  } else {
    if(weapon) icon('weapon/'+weapon.type,339,349)
    else icon('slot/Arms',351,360)
    text(weapon?.name || 'No weapon equipped','label',ivory,401,369,280)
    text([weapon?.type,b.enchantment,weapon?.posture && weapon.posture+' posture'].filter(Boolean).join(' · ') ||
      'Weapon & Binding','small',muted,401,397,282)
  }
  const shown = gear.filter(p=>p!==outfit)
  if(shown.length) {
    const two=shown.length>5
    const gearTone = { Common: ivory, Uncommon: teal, Rare: blue, Legendary: gold, Mythic: gold }
    const perColumn=two ? Math.ceil(shown.length/2) : shown.length
    const widthOf=s=>Array.from(s).reduce((sum,c)=>sum+(fonts.tiny[c]?.[0]??8),0)
    shown.forEach((p,i)=>{
      const x=342+174*Math.floor(i/perColumn), y=438+Math.floor(178/Math.max(perColumn,4))*(i%perColumn)
      rect(x, y-12, 4, 18, gearTone[p.rarity] ?? muted)
      const label = p.name === p.slot ? [p.slot, p.rarity].filter(Boolean).join(' · ') : p.name
      const split = two && widthOf(label)>150
        ? [...label.matchAll(/ /g)].filter(m=>widthOf(label.slice(0,m.index))<=150).at(-1)?.index : 0
      if (split) {
        text(label.slice(0,split),'tiny',ivory,x+13,y-4,150)
        text(label.slice(split+1),'tiny',ivory,x+13,y+12,150)
      } else text(label,two?'tiny':'body',ivory,x+13,y+4,two?150:328)
    })
  } else {
    text('Armor & charms','body',gold,343,453,340)
    text(outfit?.name || 'No gear equipped','body',ivory,343,486,340)
    if(outfit?.durability) text(outfit.durability+' durability','small',muted,343,515,338)
    if(outfit?.passive) text(outfit.passive.split(' · ')[0],'small',teal,343,546,338)
    text(b.tags.join(' · ') || 'Equipment slots available','small',muted,343,581,340)
  }
  const paletteByRarity={Path:gold,Indelible:gold,Legendary:gold,Vivid:teal,Rare:blue,Common:ivory}
  const rank = Object.keys(paletteByRarity)
  const picks=b.cards.map(name=>cards.find(c=>c.name===name)).filter(Boolean)
  const awake=picks.filter(card=>!requirement(b,card))
  const sorted=awake.slice().sort((a,b)=>rank.indexOf(a.rarity)-rank.indexOf(b.rarity))
  text(awake.length+' awake · '+picks.length+' / '+deckLimit(b.canto),'small',gold,1159,262,222,'right')
  const visible = rank.filter(rarity => awake.some(c => c.rarity === rarity))
  visible.forEach((rarity, i) => {
    const count=awake.filter(c=>c.rarity===rarity).length
    const y = visible.length > 3 ? 288 + 20 * Math.floor(i / 3) : 306
    text(rarity+' '+count,'tiny',paletteByRarity[rarity],746+(i%3)*139,y,132)
  })
  if(awake.length) {
    sorted.slice(0,16).forEach((card,i)=>{
      const x=745+214*Math.floor(i/8),y=337+30*(i%8)
      const color=paletteByRarity[rarities.get(card.name)]??ivory
      if (!icon('card/'+card.name,x,y-17)) rect(x+7,y-9,7,7,color)
      text(card.name,'small',color,x+27,y,178)
    })
  } else {
    const skills=selectedClasses.flatMap(name => classes.find(c => c.name === name)?.skills || [])
    text(skills.length?'Class skills':'No active Remnants','label',ivory,745,362,412)
    skills.slice(0,5).forEach((s,i)=>text(s,'body',gold,746,398+i*32,412))
    if(!skills.length) {
      text('Remnant reference','body',muted,745,406,250)
      text(deckLimit(b.canto),'body',gold,1157,406,90,'right')
      text('Unspent Codex points','body',muted,745,448,250)
      text(200-usedPoints(b),'body',gold,1157,448,90,'right')
    }
  }
  const extra = [awake.length>16 && '+'+(awake.length-16)+' more',picks.length>awake.length && (picks.length-awake.length)+' dormant'].filter(Boolean)
  text(extra.join(' · ') || 'Canto '+b.canto,'tiny',gold,745,596,208)
  text(b.tags.join(' · '),'tiny',ivory,1159,596,205,'right')
  return encodePng(frame)
}
