import {layer,inspect,type LayerStyle} from '../../src/forge/layers'
import type {Pen} from '../../src/art'

const files = {
 shadow: new URL('./residence-shadow@3x.png', import.meta.url),
 walls: new URL('./residence-walls@3x.png', import.meta.url),
 glazing: new URL('./residence-glazing@3x.png', import.meta.url),
 covering: new URL('./residence-covering@3x.png', import.meta.url),
 trim: new URL('./residence-trim@3x.png', import.meta.url),
 copper: new URL('./residence-copper@3x.png', import.meta.url),
}
const masters = {
 shadow: new URL('./residence-shadow.svg', import.meta.url),
 walls: new URL('./residence-walls.svg', import.meta.url),
 glazing: new URL('./residence-glazing.svg', import.meta.url),
 covering: new URL('./residence-covering.svg', import.meta.url),
 trim: new URL('./residence-trim.svg', import.meta.url),
 copper: new URL('./residence-copper.svg', import.meta.url),
}
type Component = keyof typeof files
const images = new Map<Component, HTMLImageElement>()
export async function loadResidence(){
 await Promise.all((Object.keys(files) as Component[]).map(async name=>{
  const image=new Image()
  image.src=files[name].href
  await image.decode()
  images.set(name,image)
 }))
}
function residenceComponents(variant:string):[Component,string,[number,number]][]{
 return [
  ['shadow','Sombra projetada',[252,406]],
  ['walls','Enxaimel, reboco e fundação',[252,406]],
  ['glazing','Vidraria, venezianas e floreiras',[178,250]],
  [variant==='clay'?'copper':'covering','Ardósia, cumeeira e chaminé',[235,112]],
  ['trim','Degraus, ferragem e placa',[155,360]],
 ]
}
export function drawResidence(c:Pen,variant:string){
 for(const [id,label,pivot] of residenceComponents(variant))layer(c,label,()=>{
  const image=images.get(id)
  if(image)c.drawImage(image,0,0,520,420)
 },...pivot)
}

/** Rasterize the master at the requested sampling density before composition. */
export async function renderResidenceLayer(name:Component,density:number){
 const url=masters[name]
 const response=await fetch(url)
 if(!response.ok)throw new Error('SVG indisponível: '+name)
 const master=await response.text()
 const markup=master.replace('width="520" height="420"','width="'+520*density+'" height="'+420*density+'"')
 const objectUrl=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml'}))
 try{
  const image=new Image()
  image.src=objectUrl
  await image.decode()
  return image
 }finally{URL.revokeObjectURL(objectUrl)}
}
export async function exportResidence(c:Pen,recipe:{scale:number,variant:string,layers:Record<string,LayerStyle>},only:string,density:number){
 c.save()
 try{
  c.scale(density*recipe.scale,density*recipe.scale)
  for(const [id,label,pivot] of residenceComponents(recipe.variant)){
   if(only&&label!==only||recipe.layers[label]?.visible===false)continue
   const image=await renderResidenceLayer(id,density)
   inspect(c,{layers:recipe.layers,marks:[]},()=>layer(c,label,()=>c.drawImage(image,0,0,520,420),...pivot))
  }
 }finally{c.restore()}
}
