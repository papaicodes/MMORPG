import {grad,line,oval,path,type Pen} from '../art'
import type {Action} from '../actors'
import {layer} from './layers'

export const herdColors={pig:['#efc6a9','#c48272','#765048'],boar:['#b69769','#78563c','#40342c'],wolf:['#c0b4a2','#817d74','#414543']}
type Species=keyof typeof herdColors
const dimensions={pig:[21,9,22],boar:[23,9,27],wolf:[26,7,32]}
const ease=(t:number)=>t*t*(3-2*t)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

export function quadruped(c:Pen,kind:Species,dir:number,action:Action,frame:number,seed=0){
 const [length,width,height]=dimensions[kind], [light,base,dark]=herdColors[kind]
 const wolf=kind==='wolf',pig=kind==='pig',boar=kind==='boar'
 const cos=Math.cos(dir*Math.PI/4),sin=Math.sin(dir*Math.PI/4),side=Math.abs(cos),frontal=side<.4,back=sin<0
 const time=frame/7,cycle=(frame%8)/8
 const moving=action==='walk'||action==='run',run=action==='run'
 const attack=['slash','heavy','charge','diagonal'].includes(action)
 const shift=attack?(time<.34?mix(0,-6,ease(time/.34)):time<.55?mix(-6,10,ease((time-.34)/.21)):mix(10,0,ease((time-.55)/.45))):['hurt','stun'].includes(action)?-6*Math.sin(time*Math.PI):0
 const fall=action==='dead'?ease(Math.min(1,time*1.5)):0
 const bob=moving?Math.sin(cycle*4*Math.PI)*(run?2.2:.9):Math.sin(cycle*2*Math.PI)*.55
 const pose=(x:number,h:number,z=0)=>{const depth=x*sin+z*cos;return {x:x*cos-z*sin,y:-h+depth*.26,depth}}
 const groups:{depth:number,draw:()=>void}[]=[]
 const edge='#433730'
 const stamp=(name:string,x:number,h:number,z:number,draw:()=>void)=>{
  const v=pose(x,h,z)
  groups.push({depth:v.depth,draw:()=>layer(c,name,()=>{c.translate(v.x,v.y);draw()},v.x,v.y)})
 }
 const limb=(fore:boolean,lane:number)=>{
  const x=length*(fore?.72:-.70),z=width*.72*lane
  const phase=(cycle+(fore?0:.55)+(lane<0?(run?.24:.5):0))%1
  const stance=run?.5:.64,step=run?12:7
  const stride=moving?phase<stance?mix(step,-step,phase/stance):mix(-step,step,ease((phase-stance)/(1-stance))):0
  const lift=moving&&phase>stance?Math.sin((phase-stance)/(1-stance)*Math.PI)*(run?9:5):0
  const root=pose(x+shift,height-5+bob,z),hoof=pose(x+stride+(fore?shift:.5*shift)+(fore?-6:8)*fall,lift+fall*6,z)
  const bendX=mix(root.x,hoof.x,.53)+(fore?2:-5)*cos-5*cos*fall,bendY=mix(root.y,hoof.y,.56)+fall*2
  const w=wolf?2.05:2.7
  groups.push({depth:root.depth,draw:()=>layer(c,(fore?'Pata dianteira ':'Pata traseira ')+lane,()=>{
   path(c,`M${root.x-4} ${root.y}Q${root.x} ${root.y-5} ${root.x+4} ${root.y+1}Q${bendX+4} ${bendY-2} ${bendX+w} ${bendY+1}L${hoof.x+w} ${hoof.y-1}L${hoof.x-w} ${hoof.y-1}L${bendX-w} ${bendY+1}Q${root.x-5} ${root.y+2} ${root.x-4} ${root.y}Z`,grad(c,root.x-5,root.x+5,10,light,root.depth<0?dark:base),edge,.76)
   const paw=wolf?'M'+(hoof.x-2.6)+' '+(hoof.y-2.2)+'q2.5 -1.9 5.2 .1l1.4 1.2q1.2 1.9 -1.5 2.2h-5.4q-1.8 -.2 -.9 -1.7Z':'M'+(hoof.x-3)+' '+(hoof.y-2)+'q3 -2 6 0l1.2 2q-5 1.9 -8.4 0Z'
   path(c,paw,dark,edge,.7)
   for(const toe of wolf?[-1.2,1.1]:[0])line(c,'M'+(hoof.x+toe)+' '+(hoof.y-.7)+'v1.7',wolf?'#282a29':'#ac8878',.56)
  },root.x,root.y)})
 }
 limb(true,-1);limb(true,1);limb(false,-1);limb(false,1)
 stamp('Cauda',-length+4+shift,height-4+bob,0,()=>{
  c.scale(Math.sign(cos||1),1)
  if(wolf){
   const wag=Math.sin(cycle*Math.PI*2)*2.4
   path(c,`M4 -3Q-6 -4 -11 1Q-21 ${3+wag} -24 ${13+wag}L-20 ${15+wag} -11 13 -4 9 5 2Z`,grad(c,-24,5,11,dark,base,light),edge,1)
   line(c,`M-19 ${11+wag}q9 -7 16 -8`,light+'93',.85)
  }else if(pig)line(c,'M2 0q-9 -8 -13 -2q-1 4 3 4q5 -1 2 -4q-3 -4 -8 0',dark,1.65)
  else path(c,'M2 -1Q-8 -8 -11 -1L-15 0l2 6 4 -3q2 -6 10 1Z',dark,edge,.72)
 })
 stamp('Dorso e flanco',shift,height-8+bob,0,()=>{
  c.scale(Math.sign(cos||1)*Math.hypot(length*cos,width*sin)/23,1)
  const outline=pig?'M-23 -1Q-24 -12 -13 -16Q0 -20 15 -13Q25 -10 24 1Q24 11 6 13Q-9 15 -19 8Q-24 4 -23 -1Z':boar?'M-23 0Q-23 -13 -10 -14L0 -16 5 -15 8 -20 13 -17 17 -18 23 -13Q28 -4 20 7Q12 12 -2 12L-15 9Q-25 7 -23 0Z':'M-24 -2Q-19 -13 -9 -10Q1 -8 8 -15L15 -17 25 -13Q24 -5 18 4L13 11 3 7Q-7 2 -14 8L-22 5Z'
  path(c,outline,grad(c,-16,14,19,light,base,dark),edge,1.25)
  c.save();c.clip(new Path2D(outline))
  path(c,'M-24 3Q-10 13 7 7Q16 3 26 1L26 17 -25 17Z',dark+'75','',0)
  path(c,wolf?'M-23 -7Q-13 -13 -3 -9Q8 -11 17 -17L24 -13Q17 -6 12 -1Q3 -4 -7 1Z':'M-24 -7Q-7 -20 10 -13Q16 -13 21 -8Q12 -11 4 -9Q-10 -7 -20 -3Z',light+'91','',0)
  for(let i=0;i<(pig?7:19);i++){
   const x=-19+i*(pig?5.2:2),y=(pig?-6:-12)+(i*7%5)
   line(c,pig?`M${x} ${y}q1.5 -1 2.5 -.6`:`M${x} ${y}q-2 .5 -3.9 3.7`,i%3===0?light+'95':dark+'80',pig?.57:.76)
  }
  if(pig&&seed%3===2)path(c,'M-15 -13Q-6 -18 2 -15Q4 -12 0 -10L2 -7Q-9 -3 -14 -8Z','#99675788','',0)
  c.restore()
 })
 stamp('Cabeça, focinho e orelhas',length*.79+shift,height-(wolf?3:7)+bob-(attack?shift*.25:0),0,()=>{
  c.scale(Math.sign(cos||1),1)
  const face=frontal
    ?wolf?'M-10 -7L-6 -11 6 -11 10 -7 9 1 5 9 0 12 -5 9 -9 1Z':'M-11 -7Q0 -14 11 -7L12 2Q9 10 0 11Q-9 10 -12 2Z'
    :wolf?'M-12 1L-10 -9 -3 -14 8 -10 18 -2 16 4 8 7 2 10 -6 7Z':boar?'M-12 1Q-9 -15 4 -13L10 -7 17 3 16 9 7 11 -4 8Z':'M-13 0Q-11 -13 0 -12Q8 -12 11 -2L16 3 14 9Q-1 13 -9 5Z'
  path(c,face,grad(c,-8,11,10,light,base,dark),edge,1.2)
  for(const x of frontal?[-7,7]:[-5,5]){
   const tip=frontal?x*1.45:x-2
   const ear=wolf?`M${x-4} -5L${tip} -22L${x+5} -10L${x+3} -5Z`:`M${x-4} -5Q${tip-5} -19 ${tip} -17Q${x+5} -16 ${x+4} -7Z`
   path(c,ear,grad(c,x-4,x+4,10,light,base),edge,.85)
   path(c,`M${x-2} -8L${tip} -15Q${x+3} -12 ${x+2} -7Z`,dark+'c5','',0)
  }
  if(frontal&&back){line(c,'M-6 -5q6 -5 12 0M-8 -1q8 -5 15 0',light+'88',.8);return}
  const nose=frontal?0:wolf?16:14
  if(wolf){
   path(c,frontal?'M-6 1Q0 -2 6 1L5 8 0 11 -5 8Z':'M1 -3Q8 -7 13 -2L19 1 18 6 8 8 0 4Z',light,edge,.75)
   path(c,`M${nose-2.9} 2q3 -2 6 0l-.6 2.7 -2.4 1.1 -2.5 -1.6Z`,'#333031',edge,.55)
  }else{
   oval(c,nose,4.8,boar?4.8:5.5,boar?3.7:4.25,dark)
   oval(c,nose,4.3,boar?4.15:4.8,boar?2.9:3.5,pig?'#ce8a7d':'#af9077')
   for(const offset of [-2,2])oval(c,nose+offset,4.2,.8,1.08,'#5c3b39')
   if(boar)for(const offset of frontal?[-4,4]:[-4])path(c,`M${nose+offset-3} 7q2 3 4 -4q3 8 -4 8Z`,'#eddeaf','#735e49',.55)
  }
  for(const x of frontal?[-5.8,5.8]:[4.2]){
   line(c,`M${x-2.5} -3.3q2 -1.8 4.5 -.5`,dark,1.25)
   oval(c,x,-2,1.3,1,'#2c2826');oval(c,x+.37,-2.4,.37,.34,'#fff0d8')
   line(c,`M${x-1.9} .2q2.3 .8 3.2 -.2`,light,.6)
  }
  if(attack&&time>.38&&time<.73){
   path(c,`M${nose-7} 7q5 2 9 -1q-2 8 -9 1Z`,'#4a302c',edge,.62)
   if(wolf)path(c,`M${nose-2} 8l1 2 1 -2Z`,'#ebd9ae','',0)
  }
 })
 c.save()
 const scale=1+(Math.abs(seed)%4)*.035
 c.scale(scale,scale);c.translate(0,fall*3);c.rotate(-fall*.23);c.scale(1,1-fall*.49)
 groups.sort((a,b)=>a.depth-b.depth)
 for(const group of groups)group.draw()
 c.restore()
}
