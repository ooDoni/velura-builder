// Reference coordinates in the original 1920 × 1057 Kuroe screen.
// The four scroll offsets give each highlighted row a distinct center.
const rows = [
  [364, 'Court General'], [400, 'Rogue Captain'], [436, 'Scorched Elder'],
  [499, 'Black Bone'], [534, 'Edelweiss'], [570, 'Evil Swordsman'], [606, 'Feather Mantle'],
  [642, 'Frost Wanderer'], [677, 'Gun Hunter'], [612, 'Heart Path'], [648, 'Rust Robe'],
  [684, 'Wandering Ronin'], [447, 'Black Bone Recruit'], [483, 'Butcher Recruit'],
  [519, 'Dull Wanderer'], [555, 'Gun Hunter Recruit'], [590, 'Midnight Lamellar'],
  [626, 'Nomad Rogue'], [662, 'Nomad of the Scorched'], [697, 'Rogue Recruit'],
  [733, 'Wind Haori'], [563, 'Crag Furs'], [599, 'Lost Traveler'], [635, 'Red Village Boy'],
  [671, 'Reed Cloth'], [707, 'Sand Rags'], [742, 'Umbral Rags'], [778, 'Village Kimono'],
]
export function outfitCrop({data, width, height}) {
  const scale = Math.min(height / 1057, width / 1024)
  const X = x => Math.round(width / 2 + (x - 960) * scale)
  const Y = y => Math.round(height / 2 + (y - 528.5) * scale)
  const offset = (x,y) => (Y(y)*width + X(x)) * 4
  const delta = (x,y) => data[offset(x,y)] - data[offset(x,y)+2]
  if (width < 600 || height < 420 || delta(796,274) > -11 || delta(795,274) >= delta(912,274)
    || delta(1096,433) > -19 || delta(990,611) > -7) return null
  // The selected entry has a warm background across its right edge.
  const highlighted = []
  for (let y = 319; y < 795; y++) {
    let sum = 0
    for (let x = 659; x <= 719; x += 4) sum += delta(x, y)
    if (sum > -16) highlighted.push(y)
  }
  const mid = highlighted[Math.floor(highlighted.length/2)]
  const nearest = rows.slice().sort((a,b)=>Math.abs(a[0]-mid)-Math.abs(b[0]-mid))[0]
  const name = Math.abs(nearest[0] - mid) <= 3 && highlighted.length >= 16 && highlighted.length <= 50 ? nearest[1] : ''
  const x0=X(1006), y0=Y(455), w=X(1204)-x0, h=Y(653)-y0
  const pixels = new Uint8ClampedArray(w*h*4)
  for(let y=0;y<h;y++) {
    const top = y < Y(554)-y0
    const left=top?0:X(1056)-x0, right=top?w:X(1154)-x0
    for(let x=left;x<right;x++) {
      // Keep the white skin in the preview and clear only the background.
      const edge = Math.min(x-left, right-1-x)
      const vertical = top ? Math.min(y, Y(554)-y0-1-y) : h-1-y
      if (edge+vertical < Math.round(3*scale)) continue
      const i = ((y0+y)*width+x0+x)*4
      pixels.set(data.subarray(i,i+4), (y*w+x)*4)
    }
  }
  return {name,width:w,height:h,data:pixels}
}

// Front faces in Roblox's 585 x 559 classic clothing template. The right
// sleeve is on the viewer's left. No filtering, fills or inferred texture.
export function outfitTexture({data,width,height}) {
  const n = width/585
  if (!Number.isInteger(n) || n<1 || n>4 || height !== 559*n) return null
  const side=256*n
  const pixels = new Uint8ClampedArray(side*side*4)
  function blit(x,y,w,dx,dy) {
    for (let line=0;line<128*n;line++) {
      const start=((y*n+line)*width+x*n)*4
      pixels.set(data.subarray(start,start+w*n*4), ((dy*n+line)*side+dx*n)*4)
    }
  }
  blit(231,74,128,64,0)
  blit(217,355,64,0,0)
  blit(308,355,64,192,0)
  return {name:'',width:side,height:side,data:pixels}
}
export function pairTextures(shirt,pants) {
  if (!shirt || shirt.width!==pants?.width || shirt.height!==pants.height) throw Error('Choose two matching templates.')
  const {width,height}=shirt
  const pixels = shirt.data.slice()
  const half = width*height*2
  // Only leg faces: left sleeve region of the pants, then the right.
  for(let i=0;i<height/2;i++) {
    const row=i*width*4
    pixels.fill(0,half+row,half+row+width)
    pixels.set(pants.data.subarray(row,row+width),half+row+width)
    pixels.set(pants.data.subarray(row+width*3,row+width*4),half+row+width*2)
    pixels.fill(0,half+row+width*3,half+row+width*4)
  }
  return {name:'',width,height,data:pixels}
}
