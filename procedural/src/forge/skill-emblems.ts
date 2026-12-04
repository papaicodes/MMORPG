import type {Skill} from '../combat'
import {grad,path,line,type Pen} from '../art'
import {layer} from './layers'

const palettes={
 cut:['#323c49','#7897a4'],
 heavy:['#5e322f','#c77a47'],
 spin:['#334644','#83a784'],
 charge:['#493951','#9d7392'],
}
export function skillEmblem(c:Pen,id:Skill){
 const [dark,light]=palettes[id]
 layer(c,'Esmalte',()=>{
  path(c,'M7 3H57L62 9V53L55 61H9L2 53V9Z',grad(c,2,58,57,light,dark,'#22272b'),'#b29360',1.7)
  line(c,'M8 16V9h9m30 0h9v7M8 48v6h9m30 0h9v-7','#e0be835f',1.2)
 })
 layer(c,'Emblema',()=>{
  const forms:Record<Skill,string>={
   cut:'M16 46Q25 40 47 12Q40 34 22 51Z',
   heavy:'M17 30L38 8L48 16L29 37L36 43L30 49L23 43L14 54L10 50L20 38L11 31Z',
   spin:'M12 39Q5 27 29 17Q52 8 56 25Q55 40 30 49Q15 54 12 39ZM20 37Q27 46 45 31Q50 23 41 22Q20 25 20 37Z',
   charge:'M7 39L37 28L34 18L58 21L51 43L45 35L15 49Z',
  }
  const silhouette=new Path2D(forms[id])
  c.fillStyle=grad(c,12,48,20,'#ab734d','#f7ebbb','#afc2be')
  c.fill(silhouette,'evenodd')
  c.strokeStyle='#45362f';c.lineWidth=1.1;c.stroke(silhouette)
  if(id==='cut')line(c,'M9 50Q21 48 41 28M13 56Q33 48 50 28','#e6ab69',1.2)
  if(id==='heavy')line(c,'M35 31l13 4m-10 5 9 7m-6 -19 12 -2','#f2ac57',1.4)
  if(id==='charge')line(c,'M5 30l21 -10M11 52l19 -7','#efc98f',1.2)
 })
}
const icons=new Map<Skill,string>()
export function skillEmblemUrl(id:Skill){
 const old=icons.get(id);if(old)return old
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const c=canvas.getContext('2d')!;c.scale(2,2);skillEmblem(c,id)
 const url=canvas.toDataURL();icons.set(id,url);return url
}
