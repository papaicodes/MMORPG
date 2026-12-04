import {grad,line,path,oval,type Pen} from '../art'
import type {Outfit} from '../gear'
import {layer} from './layers'

export function drawWornCape(c:Pen,g:Outfit,facing:number,side:number,flutter:number){
 if(!g.cape)return
 const {color,trim}=g.cape
 layer(c,'Capa e forro',()=>{
  const drift=side*6+flutter
  const hem='M-9 0Q0 5 9 0Q8 18 '+(13+drift)+' 42Q'+(6+drift)+' 47 '+(-2+drift)+' 44Q'+(-10+drift)+' 48 '+(-14+drift)+' 41Q-9 20 -9 0Z'
  path(c,hem,grad(c,-13,13,32,'#514048',color,'#322a39'),'#3f3336',.85)
  for(const x of [-7,1,6])line(c,'M'+x+' 4Q'+(x+drift*.31)+' 26 '+(x+drift)+' 41',x===1?'#372d3b8c':trim+'75',.8)
  line(c,'M'+(-13+drift)+' 40q6 6 11 2q8 3 14 -1',trim,1.1)
  if(facing<0)path(c,'M-3 17L0 14L4 18L0 25Z',trim,'#59443d',.5)
 })
}

export function drawWornJewels(c:Pen,g:Outfit,facing:number){
 if(!g.neck||facing<.25)return
 const {color,trim}=g.neck
 layer(c,'Colar e pingente',()=>{
  line(c,'M-3.7 -.4Q0 7.8 3.7 -.4','#423732',1.35)
  line(c,'M-3.7 -.6Q0 6.8 3.7 -.6',trim,.72)
  path(c,'M0 3.7L1.8 5.9L0 8.4L-1.8 5.9Z',color,trim,.65)
  oval(c,-.3,5.5,.48,.38,'#fff0cf')
 })
}

export function drawWornRing(c:Pen,g:Outfit,left:boolean){
 const ring=left?g.ring1:g.ring2
 if(!ring)return
 layer(c,left?'Anel esquerdo':'Anel direito',()=>{
  line(c,'M-.9 2.4q.7 .3 1.6 -.2',ring.trim,.65)
  oval(c,-.3,2,.48,.42,ring.color)
 })
}
