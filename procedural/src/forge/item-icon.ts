import {finishSurface} from './surface-finishes'
import type {Item} from '../items'
import {layer} from './layers'
const icons=new Map<string,string>()
const contours:Record<string,string>={head:'M6 20Q4 5 15 4Q26 4 26 17L23 24L19 22V15L10 16V22Z',chest:'M3 9L10 4Q16 10 21 4L29 9L25 16L22 14L23 27L15 29L8 26L9 14L6 16Z',legs:'M7 4H24L23 28H17L15 12L13 28H7Z',hands:'M8 11L11 10L11 5L14 5L15 11L16 4L19 5L19 11L22 7L24 9L22 20L21 26H11L6 15Z',feet:'M10 4H22L20 19L27 23L27 27H8L7 22L10 18Z',cape:'M12 5Q17 1 21 6L27 27L20 25L16 29L6 26Z',weapon:'M5 24L11 18L8 14L10 13L13 16L23 4L29 2L27 9L16 19L20 22L18 24L14 21L8 28Z',neck:'M5 6Q15 24 26 6Q23 20 17 21L20 25L15 29L11 25L14 21Q7 17 5 6Z',ring:'M6 20A10 10 0 1 0 26 20A10 10 0 1 0 6 20ZM10 20A6 6 0 1 1 22 20A6 6 0 1 1 10 20ZM11 9L15 3L21 8L16 13Z',material:'M5 11L20 6Q28 6 27 16L11 24Q2 25 5 11Z'}
export function icon(item:Item){let url=icons.get(item.id);if(url)return url;const c=document.createElement('canvas');c.width=c.height=64;const p=c.getContext('2d')!;p.scale(2,2);drawItemIcon(p,item);url=c.toDataURL();icons.set(item.id,url);return url}

export function drawItemIcon(p:CanvasRenderingContext2D,item:Item){
 const group=item.icon.startsWith('ring')?'ring':item.icon
 const edge='#292828',glint='#f4e5ba',trim=item.visual.trim
 const draw=(d:string,color:string|CanvasGradient,stroke=true)=>{const shape=new Path2D(d);p.fillStyle=color;p.fill(shape,'evenodd');if(stroke){p.strokeStyle=edge;p.lineWidth=.9;p.stroke(shape)}}
 const line=(d:string,color:string,w=.9)=>{p.strokeStyle=color;p.lineWidth=w;p.stroke(new Path2D(d))}
 const g=p.createLinearGradient(3,4,27,28)
 g.addColorStop(0,trim);g.addColorStop(.53,item.visual.color);g.addColorStop(1,'#332e29')
 layer(p,'Fundo de veludo',()=>{
  const bg=p.createRadialGradient(12,8,1,16,16,23)
  bg.addColorStop(0,'#766653');bg.addColorStop(1,'#332e2e')
  p.fillStyle=bg;p.beginPath();p.roundRect(1.5,1.5,29,29,4);p.fill()
  p.lineWidth=.8;p.strokeStyle='#c7ad78';p.stroke()
  line('M4 6V4H9M23 4h5v5M4 23v5h5M23 28h5v-5','#e4ca9566',.8)
 })
 layer(p,'Sombra da peça',()=>{
  p.save();p.translate(1.15,1.4);p.globalAlpha=.5
  draw(contours[group]??contours.material,'#171c1c',false);p.restore()
 })
 layer(p,'Corpo da peça',()=>{
  const contour=contours[group]??contours.material
  draw(contour,g)
  const jewelry=group==='ring'||group==='neck'
  const material=jewelry?'gold':group==='weapon'?'steel':item.visual.family==='ferro'?'iron':item.visual.family==='couro'?'leather':'linen'
  p.save()
  p.clip(new Path2D(contour),'evenodd')
  p.globalAlpha=.48
  finishSurface(p,material,32,32,item.id.length,jewelry?undefined:item.visual.color)
  p.restore()
 })
 layer(p,'Acabamento ilustrado',()=>{
  if(group==='weapon'){
   draw('M13 16L22 5L26 4L23 9L15 19Z','#e4e5d5',false)
   line('M22 5L15 16','#ffffff',.8)
   draw('M8 14L19 24L17 26L6 16Z',trim,false)
   line('M5 25l6 -5','#c7a36b',1.7)
   line('M8 14l12 10','#f4d492',1.1)
   draw('M9 23l3 3 -4 4 -2 -3Z','#b59461')
  }else if(group==='chest'){
   line('M10 6l5 6 6 -6M9 16l13 -1M10 22l12 2',glint,.85)
   draw('M13 12l4 -1v7h-4Z',trim,false)
   for(const y of [18,22])draw('M12 '+y+'h6v2h-6Z','#d9b67c',false)
  }else if(group==='head'){
   draw('M7 14q9 -9 18 0l-3 4 -6 -3 -6 4Z',trim,false)
   line('M9 9q6 -4 14 0M16 5v8',glint,.8)
  }else if(group==='legs'){
   line('M11 6l3 11 -2 9M20 6l-3 11 2 9',glint,.95)
   line('M8 10h15',trim,1.7)
  }else if(group==='hands'){
   for(const x of [11,15,19])line('M'+x+' 12v7',glint,.8)
   draw('M10 20h12v3H10Z',trim,false)
  }else if(group==='feet'){
   line('M11 10h10M10 15h10M12 20l10 5',glint,.85)
   draw('M8 24h18v2H8Z',trim,false)
  }else if(group==='cape'){
   line('M13 6q4 8 8 0M13 10q-4 10 -3 15M20 11q-1 11 2 14',glint,.8)
   draw('M13 5q3 -3 6 0l-3 3Z',trim,false)
  }else if(group==='ring'||group==='neck'){
   draw('M12 8l4 -4 4 4 -4 6Z',trim,false)
   line('M14 6l3 5M11 19q4 2 9 -1','#fff2cb',.75)
  }else if(group==='material'){
   draw('M9 10L20 7L25 13L19 19L9 20Z',trim,false)
   line('M11 11l9 -3 -2 8M10 18l10 -2',glint,.8)
  }
  // Rivets and seams make icons readable when viewed at 32 physical pixels.
  for(const [x,y] of [[5,5],[27,5],[5,27],[27,27]]){
   p.fillStyle='#e2c18b';p.fillRect(x-.4,y-.4,.8,.8)
  }
 })
}
