import {type Pen,path,line,oval,grad} from '../art'
import {layer} from './layers'
import type {Outfit} from '../gear'

type Face={skin:string,hair:string,beard:boolean,longHair:boolean,back:boolean,head:Outfit['head']}

export function drawFace(c:Pen,f:Face){
 const ink='#3a2824'
 // Neck & collar foundation for readable portrait framing
 layer(c,'pescoço',()=>{
  path(c,'M-3.5 -3.5L3.2 -3.5L4.4 3.5Q0 5.5 -4.6 3.5Z',grad(c,-4,4,0,'#e8be96',f.skin,'#8c5c49'),ink,.6)
  path(c,'M-3.4 -3.2Q0 -.2 3.2 -3.2L2.8 -1.2Q0 1.4 -3.2 -1.2Z','#6e443855','',0)
 },0,0)

 layer(c,'cabeça',()=>{
  const headD='M-6.4 -11.5Q-6.8 -19.2 .4 -19.5Q7.4 -19.2 7.2 -11.2L7.7 -7.8L6.6 -6.2Q5.8 -1.4 .6 .6Q-4.8 -.8 -6.2 -6.2Z'
  path(c,headD,f.back?f.hair:grad(c,-6,7,3,'#f6d5b2',f.skin,'#9e6a54'),ink,.82)
  if(!f.back){
   c.save();c.clip(new Path2D(headD))
   // Warm cheekbone glow & soft jaw shadow
   oval(c,1.6,-8.6,3.4,2.2,'#ffdfbf4d')
   path(c,'M-7 -12Q-4 -5 -1.5 -2.5L2.5 1.2L-7 2Z','#8f5b4846','',0)
   // Forehead highlight
   oval(c,1.8,-14.8,3.2,1.6,'#ffe7c745')
   c.restore()
  }
 },0,-9)

 layer(c,'orelhas',()=>{
  path(c,'M-5.6 -11.6Q-8.2 -11.2 -7.6 -7.6Q-6.8 -5.4 -5.1 -6.6Z',grad(c,-8,-5,0,f.skin,'#b57b61'),ink,.62)
  line(c,'M-6.6 -10.2q1.4 -.4 1.1 2.2','#8c5a48',.55)
 },-6,-9)

 if(!f.back){
  layer(c,'sobrancelhas',()=>{
   path(c,'M-1.8 -12.6Q.2 -13.9 2.1 -12.5L1.8 -11.9Q.1 -13.0 -1.6 -12.0Z','#463129','',0)
   path(c,'M3.5 -12.5Q5.1 -13.7 6.6 -12.3L6.3 -11.7Q4.9 -12.8 3.6 -11.9Z','#463129','',0)
  },2,-12)

  layer(c,'olhos',()=>{
   // Left (near) and right (far 3/4) expressive eyes with sclera, iris, pupil and catchlight
   for(const [ex,rx] of [[.3,1.55],[4.8,1.25]] as const){
    const ey=-10.3
    oval(c,ex,ey,rx,.95,'#f5ecdd')
    oval(c,ex+.28,ey,.78,.85,'#4c6258')
    oval(c,ex+.34,ey,.42,.48,'#1d1816')
    oval(c,ex+.62,ey-.32,.28,.24,'#ffffff')
    line(c,`M${ex-rx-.1} ${ey-.35}Q${ex} ${ey-1.25} ${ex+rx+.1} ${ey-.25}`,ink,.72)
    line(c,`M${ex-rx*.7} ${ey+.75}Q${ex} ${ey+1.15} ${ex+rx*.7} ${ey+.7}`,'#8e5c4c88',.38)
   }
  },3,-10)

  layer(c,'nariz',()=>{
   path(c,'M2.8 -10.6L4.2 -6.8Q3.2 -5.8 2.0 -6.4Z','#b57b6160','',0)
   line(c,'M3.1 -10.4L4.4 -6.9Q3.4 -6.0 2.2 -6.5','#7d5041',.68)
   oval(c,3.1,-6.7,.35,.22,'#6e4437')
  },3,-8)

  layer(c,'boca',()=>{
   path(c,'M.4 -4.1Q2.2 -3.4 4.1 -4.2Q2.4 -2.7 .4 -4.1Z','#b86d5f','',0)
   line(c,'M.2 -4.2Q2.1 -3.4 4.3 -4.2','#75443a',.68)
   line(c,'M1.1 -2.9Q2.3 -2.5 3.3 -2.9','#f6d5b288',.42)
  },2,-4)

  if(f.beard){
   layer(c,'barba',()=>{
    path(c,'M-5.5 -6.8Q-2.5 -2.2 2.4 -2.4Q5.6 -3.2 6.8 -6.4L5.8 -2.2Q3.5 1.8 .2 2.2Q-3.8 1.5 -5.8 -2.6Z',grad(c,-5,6,0,f.hair,'#352620'),ink,.6)
    line(c,'M-2.2 -1.2l.4 2.4M.6 -1.0v2.6M3.0 -1.4l-.4 2.2','#b8967866',.45)
   },0,-2)
  }
 }

 layer(c,'cabelo',()=>{
  const crownD='M-6.4 -9.5Q-9.2 -16.8 -4.5 -20.2L-6.2 -21.2Q-.4 -23.6 4.8 -20.5L6.0 -21.2Q10.0 -17.6 8.2 -12.0L6.4 -13.6L4.6 -14.8L2.8 -12.6L1.0 -15.2L-1.8 -12.2L-3.8 -13.6L-5.2 -9.0Z'
  path(c,crownD,grad(c,-8,8,-14,'#7a543c',f.hair,'#2b1e19'),ink,.75)
  if(f.back||f.longHair){
   path(c,'M-6.4 -14Q-1.5 -14.5 -.2 -9.5L-2.0 .5L-6.4 1.8Q-9.2 -6.5 -6.4 -14Z',f.hair,ink,.65)
  }
  line(c,'M-5.2 -16.8Q-1.2 -21.2 4.5 -18.8','#c9a27885',.75)
  line(c,'M-3.5 -15.2Q.6 -18.6 5.4 -16.2','#b88d6466',.55)
 },0,-16)

 if(f.head){
  layer(c,'cobertura',()=>{
   path(c,'M-8.2 -12.2Q-8.2 -23.8 1.6 -22.5Q9.2 -21.2 8.4 -14.8L10.2 -12.4Q1.5 -15.2 -8.8 -10.8Z',grad(c,-8,9,-16,'#d8ccb4',f.head!.color,'#3e3631'),ink,.8)
   line(c,'M-6.8 -13.2Q1.0 -16.2 8.0 -14.0',f.head!.trim,1.2)
  },0,-16)
 }
}
