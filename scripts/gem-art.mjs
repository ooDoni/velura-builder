// Original white ink facets, now exported as true SVG with transparent vector cuts.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
const { svgInk, svgUrl } = createRequire(import.meta.url)('./vector-ink.cjs')
const drawings = {}
let marks
function stone(name, draw) {
  marks = []
  draw()
  drawings[name] = marks
}
function ink(path) { marks.push({path, erase: false}) }
function cut(path) { marks.push({path, erase: true}) }
function glint(x, y, r) {
  ink(`M${x} ${y-r}q0 ${r} ${r} ${r}q${-r} 0 ${-r} ${r}q0 ${-r} ${-r} ${-r}q${r} 0 ${r} ${-r}Z`)
}
function hatch(x, y, count, dx, dy, length) {
  for (let i=0; i<count; i++) {
    cut(`M${x+i*dx} ${y+i*dy}l${-length} ${length+1}l${length+1.4} ${-length}Z`)
  }
}

stone('Ruby', () => {
  // A tilted cushion with a table cut into the stone.
  ink('M4 22L17 7L29 5L42 16L43 26L29 42L18 44L5 33Z')
  cut('M6 24L17 12L29 9L13 22L14 31L25 38L16 35L10 30Z')
  cut('M21 14L29 9L39 17L38 25L27 37L33 23L34 18L29 13Z')
  cut('M8 32L15 34L19 42ZM36 23L42 26L35 27ZM15 13L17 7L19 12Z')
  hatch(28,30,3,-3,-1,4)
  cut('M28 7L32 2L43 3L46 14L38 16L33 11Z')
  glint(37,9,9)
})
stone('Sapphire', () => {
  // Pear cut, pointed crown and one broad curved reflection.
  ink('M24 1C23 7 6 18 6 29C6 39 14 46 24 46C35 46 42 38 42 29C42 18 26 8 24 1Z')
  cut('M24 7L21 16Q5 32 22 41Q8 38 9 28Q10 22 24 7Z')
  cut('M26 11Q46 31 32 39L35 29L24 20L17 28L22 17L25 22L34 26Z')
  cut('M16 33Q24 40 32 31Q29 38 23 39Z')
  hatch(39,29,3,-1.3,3.1,3)
})
stone('Amethyst', () => {
  ink('M3 23L9 13L16 18L20 6L31 1L36 11L33 23L41 16L46 24L40 39L25 46L8 40Z')
  cut('M17 12L24 15L31 3L27 16L21 40L23 17L17 15Z')
  cut('M34 12L30 16L28 29L30 37L31 25L37 13Z')
  cut('M5 23L11 25L9 15L15 23L13 29L16 39L10 32L10 27Z')
  cut('M17 14L12 32L18 39L17 28L22 8Z')
  cut('M34 22L39 26L42 20L40 29L32 39L36 28L32 25Z')
  hatch(28,35,3,1,2,4)
})
stone('Malachite', () => {
  // Polished stone with concentric mineral veins.
  ink('M5 31C4 19 16 4 29 3Q44 3 43 18Q42 32 30 41Q22 47 13 44Q5 41 5 31Z')
  cut('M8 31C9 12 30 1 38 11Q33 9 25 16Q18 20 17 33Q19 46 33 34Q23 47 15 40Q10 32 17 20Q23 10 32 8Q18 9 8 31Z')
  cut('M39 14C45 23 27 43 22 35Q17 29 28 20C22 28 23 35 28 32Q37 27 39 14Z')
  cut('M28 28Q29 16 36 16Q32 18 28 28Z')
})
stone('Topaz', () => {
  ink('M4 31L15 10L33 2L45 16L33 38L16 46Z')
  cut('M6 30L13 28L20 15L16 10L25 15L30 14L34 5L34 15L41 16L33 19L23 18L16 31L16 41L12 32Z')
  cut('M32 19L26 34L17 42L31 36L41 18L31 31Z')
  cut('M19 11L31 5L23 12Z')
  hatch(26,23,3,-1,3,4)
})
stone('Emerald', () => {
  ink('M6 10L13 3H35L42 10V38L35 45H13L6 38Z')
  cut('M8 11L14 6H34L30 10H17L13 14V32L8 37L10 13Z')
  cut('M35 8L39 12V36L33 42H16L19 38H30L35 33Z')
  cut('M14 15L18 11H31L20 15L16 27Z')
  cut('M33 16V33L29 37H17L28 32Z')
  cut('M15 33L18 38L13 42L9 39Z')
  hatch(31,21,3,-1,3,5)
})
stone('Onyx', () => {
  // The dark interior and chipped ridge distinguish obsidian from clear cuts.
  ink('M4 30L14 13L25 10L39 1L38 14L43 20L40 32L29 44L16 46L7 41Z')
  cut('M8 31L17 16L25 14L35 6L26 24L24 37L34 25L38 17L40 21L36 32L28 39L16 43L18 31L29 13L19 23L12 39Z')
  cut('M16 13L23 12L19 15ZM34 33L40 27L37 33L30 39Z')
  hatch(14,28,3,-1.4,3.1,3)
})
stone('Moonstone', () => {
  ink('M44 24A20 21 18 1 1 4 24A20 21 18 1 1 44 24Z')
  cut('M8 24A16 17 18 1 1 40 24A16 17 18 1 1 8 24Z')
  ink('M23 7C10 21 23 37 39 29C31 45 5 36 11 18Q13 10 23 7Z')
  cut('M13 20Q14 34 28 36Q11 36 13 20Z')
  glint(30,19,10)
  hatch(42,30,3,-2,3,3)
})
stone('Citrine', () => {
  ink('M3 32L19 5L27 3L45 30L43 39L10 44L3 39Z')
  cut('M7 31L20 9L23 16L14 31L33 33L13 36L9 41L10 32Z')
  cut('M24 7L27 17L34 27L36 34L42 38L40 30Z')
  cut('M10 41L21 37L36 36L41 38Z')
  cut('M19 28L24 19L30 29L24 25Z')
})
stone('Garnet', () => {
  ink('M3 19L10 8L25 3L39 10L45 25L37 38L24 45L10 39L3 30Z')
  cut('M5 19L14 18L19 10L25 5L24 11L16 21L15 31L11 25Z')
  cut('M26 10L37 12L41 22L34 18L23 15L18 21L21 14Z')
  cut('M33 19L37 25L42 25L34 35L25 42L27 34L33 29Z')
  cut('M9 29L16 31L25 34L23 41L18 36L11 36Z')
  hatch(30,23,3,-3,-1,4)
})
stone('Diamond', () => {
  ink('M2 19L12 6H32L46 19L24 45Z')
  cut('M4 20L13 17L13 9L18 17H29L34 10L33 17L44 20L33 21L24 42L28 21H19L24 42L14 21Z')
  cut('M16 8H31L24 14ZM7 21L15 25L20 36Z')
  cut('M22 19H29L22 28Z')
  cut('M30 5L39 17L43 14L43 4Z')
  glint(37,8,9)
})
stone('Tourmaline', () => {
  ink('M3 38L9 19L29 4L44 3L45 14L38 26L18 42L6 45Z')
  cut('M7 37L12 21L26 10L20 20L15 23ZM15 32L33 14L37 16L20 33L16 39Z')
  cut('M26 6L33 8L41 5L35 11L37 16L42 16L37 21L31 12Z')
  cut('M7 42L12 32L13 37L20 39L12 39Z')
  cut('M10 24L19 26L24 35L24 29L19 23L15 21Z')
  hatch(40,18,3,-4,4,3)
})

stone('Drowned', () => {
  // A chipped piece of ore. The open drop and forked seams read at 24px.
  ink('M3 26L8 15L18 7L28 4L35 8L36 12L42 15L46 28L40 39L28 45L14 43L4 36Z')
  cut('M24 9C23 16 14 21 14 29A10 10 0 0 0 34 29C34 22 27 17 24 9Z')
  ink('M17 28Q20 31 24 29T31 28Q31 36 24 36Q17 36 17 28Z')
  cut('M18 6L16 13L20 15L17 24L17 17L12 15L9 21L10 14ZM2 24L10 27L16 24L10 31L4 28L8 35L3 34Z')
  cut('M43 14L35 18L34 23L29 22L32 20L33 15ZM46 26L39 29L38 34L32 32L36 31L37 26Z')
  cut('M7 39L13 33L18 34L14 36L13 42ZM28 46L26 38L30 37L31 41L38 39L33 44Z')
  hatch(43,21,2,-1,3,3)
  ink('M43 8a3 3 0 1 1 -6 0a3 3 0 1 1 6 0ZM35 2a1.7 1.7 0 1 1 -3.4 0a1.7 1.7 0 1 1 3.4 0Z')
})

export function render() {
  return Object.fromEntries(Object.entries(drawings).map(([name,layers])=>[name,svgUrl(svgInk(layers,'0 0 48 48'))]))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('../src/data/gem-icons.json', import.meta.url), JSON.stringify(render())+'\n')
}
