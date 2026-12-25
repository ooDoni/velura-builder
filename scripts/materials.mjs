// node scripts/materials.mjs <directory of 1920 x 1057 Kuroe captures>
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import assert from 'node:assert/strict'
const dir=process.argv[2]
const files=new Map()
const cut=(n,x,y,size)=>{
  if(!files.has(n)) files.set(n,PNG.sync.read(readFileSync(join(dir,'k'+n+'.png'))))
  const image=files.get(n)
  assert.deepEqual([image.width,image.height],[1920,1057])
  const out=new PNG({width:size,height:size})
  PNG.bitblt(image,out,x,y,size,size,0,0)
  return 'data:image/png;base64,'+PNG.sync.write(out).toString('base64')
}
const rows={
  '01':['String','Coarse Fur','Tempering Cinder'],
  '29':['Steel Ore','Gold Ore',null,'Mogar Fur'],
  '31':[null,null,'Coal','Scorpion Stinger'],
  '37':['Iron Ore'],
}
const art={Coin:cut('01',1254,253,18)}
for(const [n,items] of Object.entries(rows)){
  items.forEach((name,i)=>{
    if(name) art[name]=cut(n,794,445+i*65,60)
  })
}
// The diamond slot is blank in the provided photograph.
writeFileSync('src/data/forge-sprites.json',JSON.stringify(art,null,2)+'\n')
