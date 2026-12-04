import {layer} from './layers'
import {line,path,oval,rng,type Pen} from '../art'

// Valen interface components are master drawings. The HUD consumes rasterized copies;
// the Forge can still inspect every illustration layer separately.
const ink='#30272b', gold='#d1ac70', ivory='#fff0cf'
export type Sigil='crown'|'blade'|'shield'|'bag'|'scroll'|'compass'|'flame'|'heal'

export function parchment(c:Pen,w:number,h:number,seed=0){
 const random=rng(seed+194)
 layer(c,'Pergaminho',()=>{
  const paper=c.createLinearGradient(0,0,w,h)
  paper.addColorStop(0,'#f0e1b9');paper.addColorStop(.5,'#dac49b');paper.addColorStop(1,'#bba278')
  c.fillStyle=paper;c.fillRect(0,0,w,h)
  for(let i=0;i<Math.min(220,(w*h)/280);i++){
   c.fillStyle=i%3?'#805d3920':'#ffefc52d';const x=random()*w,y=random()*h
   c.fillRect(x,y,1+random()*8,.5+random()*2)
  }
 })
}

export function frameOrnament(c:Pen,w:number,h:number,seed=5){
 layer(c,'Madeira entalhada',()=>{
  const bg=c.createLinearGradient(0,0,w,h)
  bg.addColorStop(0,'#60473a');bg.addColorStop(.45,'#30292a');bg.addColorStop(1,'#5b4135')
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(2,2,w-4,h-4)
  c.strokeStyle=gold;c.lineWidth=1.9;c.strokeRect(7,7,w-14,h-14)
  c.strokeStyle='#ae8052';c.lineWidth=1;c.strokeRect(11,11,w-22,h-22)
 })
 layer(c,'Engastes dourados',()=>{
  for(const x of [12,w-12])for(const y of [12,h-12]){
   c.save();c.translate(x,y);c.rotate(Math.PI/4)
   c.fillStyle='#bba06c';c.strokeStyle='#3c302c';c.lineWidth=1.3
   c.fillRect(-5,-5,10,10);c.strokeRect(-5,-5,10,10)
   c.fillStyle='#e8d397';c.fillRect(-2.5,-2.5,5,5)
   c.restore()
  }
  for(const x of [w*.24,w*.76]){
   line(c,`M${x} 8q-7 3 -11 9m11 -9q7 3 11 9`,'#b99c69',1.1)
   line(c,`M${x} ${h-8}q-7 -3 -11 -9m11 9q7 -3 11 -9`,'#a88b5e',1)
  }
 })
 layer(c,'Gravura da moldura',()=>{
  const random=rng(seed+33)
  for(let i=0;i<12;i++){
   const x=20+random()*(w-40),y=i%2?9:h-9
   line(c,`M${x} ${y}q3 -1 7 0`,'#e2c89a4c',.65)
  }
 })
}

export function sigil(c:Pen,kind:Sigil,size=64){
 const k=size/64
 c.save();c.scale(k,k)
 layer(c,'Sombra de contato',()=>oval(c,32,54,23,5,'#120f1870'))
 layer(c,'Medalhão',()=>{
  const g=c.createRadialGradient(25,17,4,32,32,32)
  g.addColorStop(0,'#927354');g.addColorStop(.64,'#544038');g.addColorStop(1,'#2b272c')
  c.beginPath();c.ellipse(32,31,28,28,0,0,7);c.fillStyle=g;c.fill()
  oval(c,32,31,24,24,'#302e34')
  c.beginPath();c.arc(32,31,25,0,7);c.strokeStyle='#d5ad72';c.lineWidth=3;c.stroke()
  c.beginPath();c.arc(32,31,21,0,7);c.strokeStyle='#aa8359';c.lineWidth=1;c.stroke()
 })
 layer(c,'Brasão',()=>{
  if(kind==='crown') {
   path(c,'M17 38L16 22L24 28L31 15L39 28L48 22L46 39L44 44L20 44Z','#cda45b',ink,2)
   path(c,'M20 39H44L42 42H21Z','#f5d78c');for(const x of [22,32,42])oval(c,x,35,2,2,x===32?'#a6424b':'#78a6a2')
  }else if(kind==='blade'){
   path(c,'M17 47L34 24L45 14L41 30L23 48Z','#c7d2ca',ink,1.8)
   line(c,'M29 38L40 21','#f5f8dd',1.8);line(c,'M18 36l12 12','#cba15d',4);line(c,'M23 42l-6 9','#825038',4)
  }else if(kind==='shield'){
   path(c,'M32 14L46 21V35Q43 46 32 52Q21 45 18 35V21Z','#a7b4a9',ink,2)
   path(c,'M32 18V48Q23 40 22 33V24Z','#7c4e51')
   line(c,'M25 28l7 7 8 -10','#f5d88c',2.3)
  }else if(kind==='bag'){
   path(c,'M22 20Q30 24 40 20L38 27Q48 36 45 47Q32 54 18 47Q15 37 26 27Z','#ad8759',ink,2)
   line(c,'M23 30q9 4 18 0','#e7c587',2);line(c,'M30 36q5 4 0 9m5 -9q-4 4 0 9','#5a4536',1.5)
  }else if(kind==='scroll'){
   path(c,'M22 16Q31 19 43 16L43 46Q30 43 21 47Z','#f0ddab',ink,2)
   for(let y=25;y<44;y+=6)line(c,`M26 ${y}h13`,'#8d7156',1)
   oval(c,22,17,5,3,'#d2b783');oval(c,43,46,5,3,'#c4a577')
  }else if(kind==='compass'){
   path(c,'M32 12L38 29L52 32L37 37L32 52L27 37L12 32L27 27Z','#c5a670',ink,2)
   path(c,'M32 16L37 32L32 30L28 32Z','#f4dfac')
   oval(c,32,32,4,4,'#7a443c')
  }else if(kind==='heal'){
   path(c,'M32 50Q11 36 15 23Q19 13 31 23Q43 13 49 23Q53 36 32 50Z','#8f4850',ink,2)
   path(c,'M28 26h8v8h7v7h-7v7h-8v-7h-7v-7h7Z','#ebd9a5')
  }else{
   path(c,'M32 11Q41 23 34 30Q44 26 44 37Q45 51 31 52Q15 51 19 38Q24 28 32 11Z','#d98e4e',ink,1.8)
   path(c,'M30 28Q37 40 32 46Q23 46 27 37Z','#f2d18d')
  }
 })
 c.restore()
}

const tokens=new Map<string,string>()
export function uiToken(kind:Sigil){
 const old=tokens.get(kind);if(old)return old
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const c=canvas.getContext('2d')!;c.scale(2,2);sigil(c,kind)
 const url=canvas.toDataURL('image/png');tokens.set(kind,url);return url
}
