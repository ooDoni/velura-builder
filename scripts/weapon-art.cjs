// Vector edition of the established Velura weapon silhouettes. No raster artwork is embedded.
const { writeFileSync } = require('node:fs')
const { execFileSync } = require('node:child_process')
const { svgInk, svgUrl } = require('./vector-ink.cjs')
const outlines = require('../src/data/outlines.json')
const icons = {}
let marks
const ctx = { fillRect(x,y,w,h) { ink(`M${x} ${y}h${w}v${h}h${-w}Z`) } }
function ink(path) { marks.push({path}) }
function cut(path) { marks.push({path,erase:true}) }
function line(path,width=1.6,erase=false) { marks.push({path,width,erase,stroke:true}) }
function ring(x,y,r,width) { line(`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0`,width) }
function draw(type,paint,rotation=-45) {
  marks=[]; paint()
  const transform=`translate(112 112) rotate(${rotation})`
  const raw=svgInk(marks,'0 0 224 224',transform)
  const converter=process.env.IMAGEMAGICK_BIN || 'magick'
  const bounds=execFileSync(converter,['-background','none','svg:-','-format','%@','info:'],{input:Buffer.from(raw),encoding:'utf8'}).trim().match(/(\d+)x(\d+)\+(-?\d+)\+(-?\d+)/)
  if(!bounds) throw new Error('Cannot measure '+type)
  const [,w,h,l,t]=bounds.map(Number), side=Math.max(w,h)+10
  icons[type]=svgUrl(svgInk(marks,[(l+w/2-side/2),(t+h/2-side/2),side,side].join(' '),transform))
}
function grip(a,b,w=5.6) {
  let wrap = `M${a} ${-w}H${b}V${w}H${a}Z`
  for(let t=a+2;t<b-4;t+=6.5)
    wrap+=`M${t} 0l3 -4 3 4 -3 4Z`
  ink(wrap)
  ctx.fillRect(a-3,-w-1,3,2*w+2)
  ctx.fillRect(b-2,-w-1,4,2*w+2)
  line('M'+(a+1)+' '+(-w)+'v'+(2*w),1.5,true)
}
function hatch(x1,x2,y,step=4) {
  for(let t=x1;t<=x2;t+=step) line('M'+t+' '+y+'l-4 5',1,true)
}
draw('Odachi',()=>{
  grip(-68,-20)
  ink('M-19 -16Q-11 -13 -14 -5L-14 5Q-11 13 -19 16L-21 12V-12Z')
  ink('M-15 -7Q38 -5 77 -15Q66 0 45 3Q13 9 -15 7Z')
  cut('M-14 -3Q28 -2 68 -12Q36 1 -14 0ZM-12 2Q28 4 48 -1Q22 6 -12 3Z')
  hatch(-8,32,1,5)
},-40,64,65)
draw('Jian',()=>{
  grip(-60,-27,5)
  ink('M-31 0L-20 -18L-15 -16L-20 -7L59 -7L79 0L59 7L-20 7L-15 16L-20 18Z')
  cut('M-19 0L-13 -2L72 0L-13 2ZM-12 -5L41 -5L-11 -4Z')
  hatch(10,56,2,5)
  ink('M-63 -9L-66 0L-63 9L-58 6V-6Z')
  line('M-64 0Q-80 -15 -67 -31Q-62 -38 -66 -46',2.5)
  ink('M-69 -37Q-65 -42 -71 -57L-66 -53L-68 -63Q-57 -53 -62 -39Z')
},-44,62,65)
draw('Tanto',()=>{
  grip(-65,-23,7)
  ink('M-24 -19Q-13 -21 -14 0Q-13 21 -24 19Q-28 1 -24 -19Z')
  ink('M-15 -8H69Q61 8 41 10L-15 9Z')
  cut('M-12 4L43 5L64 -5Q57 4 44 7ZM-11 -7H-9V7H-11Z')
  hatch(-1,42,-5,4)
  line('M-68 0Q-74 -8 -62 -14L-54 -20',2.4)
  ink('M-57 -20L-48 -29L-42 -26L-54 -17Z')
},-43,64,66)
draw('Dagger',()=>{
  grip(-57,-27,6)
  ink('M-34 -22Q-20 -19 -20 -9L8 -14L62 0L8 14L-20 9Q-20 19 -34 22Q-26 0 -34 -22Z')
  cut('M-20 0L9 -4L54 0L9 1ZM-16 5L26 4L8 10Z')
  hatch(-9,19,-10,4)
  ring(-65,0,6,4)
})
draw('Spear',()=>{
  line('M-76 0H41',6)
  ink('M-77 -5L-62 -4V4L-77 5ZM12 -5L24 -6L39 -13L78 0L39 13L24 6L12 5Z')
  cut('M27 0L40 -3L71 0L40 2Z')
  hatch(32,51,2)
  for(let x=0;x<22;x+=5) ctx.fillRect(x,-6,3,12)
  ink('M17 5Q11 24 -6 24L-28 29L-18 21Q-5 21 0 15L-15 18Q6 8 17 5Z')
})
draw('Sickle',()=>{
  line('M-74 0H52',7)
  for(const x of [-74,-24,-17,15,31,46])ctx.fillRect(x,-5,4,10)
  ink('M34 2C26 -31 44 -53 89 -45C52 -43 42 -26 43 2Z')
  cut('M36 -10Q34 -44 77 -45Q40 -42 36 -10Z')
  hatch(35,43,-29,3)
},-43,62,68)
draw('Staff',()=>{
  line('M-78 0H28',7)
  for(const x of [-74,-55,-32,8,19])ctx.fillRect(x,-5,4,10)
  ink('M22 0L32 -8H50L58 0L50 8H32ZM54 0L72 -6L81 0L72 6Z')
  ring(43,0,20,4)
  ring(44,0,13,2)
  for(const s of [-1,1])for(const x of [31,42,53])ring(x,s*22,8,2.7)
  cut('M30 0L41 -3L53 0L41 3Z')
})
draw('Rapier',()=>{
  grip(-59,-30,4.5)
  ring(-65,0,5,4)
  ink('M-28 -18Q-13 -10 -15 -4L83 0L-15 4Q-13 10 -28 18Q-22 0 -28 -18Z')
  line('M-61 1C-60 25 -20 32 -21 11C-23 -2 -44 -17 -32 -23C-19 -29 -9 -11 -16 0',4)
  line('M-49 1Q-40 28 -23 15Q-10 8 -2 -21',2.6)
  cut('M-13 0L58 -1L-13 1Z')
},-43,61,68)
draw('Greatsword',()=>{
  grip(-64,-35,6.5)
  ink('M-39 -23L-25 -21L-21 -14L51 -14L74 0L51 14L-21 14L-25 21L-39 23L-32 10L-32 -10Z')
  cut('M-28 0L-12 -6L58 0L-12 6ZM-13 10L50 7L65 1L52 11ZM-16 -9L50 -11L13 -8Z')
  hatch(-7,48,1,5)
  line('M-28 -17V17',1.5,true)
})
draw('Great Axe',()=>{
  line('M-72 0H57',8)
  grip(-66,-39,6)
  ink('M25 -10Q14 -27 0 -29Q34 -62 71 -30Q48 -24 44 -9L58 0L44 9Q48 24 71 30Q34 62 0 29Q14 27 25 10Z')
  cut('M8 -30Q35 -48 63 -30Q31 -43 8 -30ZM8 30Q35 48 63 30Q31 43 8 30ZM29 0L35 -8L41 0L35 8Z')
  hatch(21,54,-34,5)
  hatch(20,55,28,5)
},-45,57,70)
draw('Bow',()=>{
  line('M-77 14L-69 18H69L77 14',2.5)
  ink('M-79 10Q-77 20 -60 8Q-24 -14 0 -12Q24 -14 60 8Q77 20 79 10Q80 25 56 14Q22 -2 0 -2Q-22 -2 -56 14Q-80 25 -79 10Z')
  cut('M-61 12Q-25 -8 -7 -7Q-35 -3 -61 12ZM61 12Q25 -8 7 -7Q35 -3 61 12Z')
  for(const x of [-35,-13,10,32])ctx.fillRect(x,Math.abs(x)>20?-8:-14,4,13)
  hatch(-5,10,-10)
},-44,62,61)
draw('Gun',()=>{
  ink('M-62 -12H42V-17H51V-12H70V4H5L-7 9Q-24 17 -35 41Q-44 44 -56 34L-41 4L-62 0ZM-38 -10L-45 -24L-39 -30L-28 -22L-24 -11Z')
  line('M-24 8Q-3 31 3 3',4)
  line('M-10 5L-8 11',3)
  cut('M-53 -8H64L-48 -5ZM-4 -3L64 -3V0H-4ZM-38 8L-49 31L-44 31Z')
  ring(-25,-3,6,2)
  hatch(-32,-13,-4)
},-32,65,58)
draw('Unclassified',()=>{
  // Rust Cleaver is listed by name only. Use the cleaver silhouette without assigning a class.
  grip(-66,-24,5)
  ink('M-25 -5L-18 -16H51L65 10Q35 19 -16 16L-21 5Z')
  cut('M-15 9Q21 14 57 8Q30 15 -15 12ZM43 -8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z')
  hatch(-10,25,-11,6)
})
// Katana follows the original Temper blade, guard and wrapped grip.
draw('Katana',()=>{
  grip(-67,-25,6)
  ink('M-29 -15L-18 -18L-13 -7L-16 7L-25 16L-31 11L-24 2Z')
  ink('M-18 -7Q22 -5 57 -17Q71 -23 80 -33Q81 -16 64 -6Q31 9 -17 7Z')
  cut('M-14 3Q33 3 66 -14Q39 6 -14 5ZM-22 -10L-19 -8L-24 9L-27 8Z')
  hatch(-5,41,0,5)
},-39)
icons.Fist=svgUrl(svgInk([{path:outlines.character.Sinew}],'0 0 16 16'))
// Open pages keep the silhouette of Manual; fine page cuts remain vectors.
icons.Grimoire=svgUrl(svgInk([
 {path:'M4 11Q18 5 31 13Q44 5 59 11L61 53Q46 48 32 56Q18 48 3 53ZM6 12L6 49Q19 45 30 52V16Q18 9 6 12ZM34 16V52Q46 45 57 49L56 12Q44 9 34 16Z'},
 {path:'M8 10Q20 6 31 13V49Q20 41 8 45ZM34 13Q45 6 56 10L57 45Q45 41 34 49Z'},
 {path:'M11 16Q21 12 28 17M11 22Q21 18 28 23M11 29Q21 25 28 30M11 36Q21 32 28 37M37 17Q46 12 53 16M37 23Q46 18 53 22M37 30Q46 25 53 29M37 37Q46 32 53 36',stroke:true,width:1.2,erase:true}
],'0 0 64 64'))
writeFileSync('src/data/weapon-icons.json', JSON.stringify(icons)+'\n')
