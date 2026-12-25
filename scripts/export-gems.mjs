// Export the actual resolution-independent SVGs used by the site.
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gemIcons } from '../src/data/gemIcons.js'
import weapons from '../src/data/weapon-icons.json' with {type:'json'}
const folder=resolve(process.argv[2] || 'dist/icons')
for (const [group,icons] of Object.entries({gems:gemIcons,weapons})) {
 mkdirSync(resolve(folder,group),{recursive:true})
 for(const [name,url] of Object.entries(icons)){
   if(!url.startsWith('data:image/svg+xml,')) throw new Error('Raster icon: '+name)
   writeFileSync(resolve(folder,group,name+'.svg'),decodeURIComponent(url.slice(url.indexOf(',')+1)))
 }
}
copyFileSync(new URL('../src/art/drowned-ore.svg',import.meta.url),resolve(folder,'gems/Drowned-Ore.svg'))
console.log('Exported '+Object.keys(weapons).length+' weapon SVGs and '+Object.keys(gemIcons).length+' enchantment SVGs.')
