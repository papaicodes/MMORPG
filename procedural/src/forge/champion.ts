import {castBodyShadow} from './body-shadow'
import {drawWornCape,drawWornJewels,drawWornRing} from './worn-accessories'
import {torsoMaterial} from './garment-materials'
import {gait,solveJoint,strikePose} from './motion'
import { grad, line, path, type Pen } from '../art'
import type { Action } from '../actors'
import type { Outfit } from '../gear'
import { layer } from './layers'

type Joint = { x:number, y:number, z:number }
const joint = (x:number,y:number,z=0):Joint => ({x,y,z})
const ink='#3a2929', skin='#dc9a70', light='#f5cf9b'

/** Local coordinates use the pelvis centreline, up in y, forward in z. */
export function champion(c:Pen,dir:number,action:Action,frame:number,armed:boolean,g:Outfit,hair='#513226'){
 const angle=dir*Math.PI/4
 const phase=frame*Math.PI/4, t=Math.min(1,frame/7), moving=action==='walk'||action==='run'
 const hit=['heavy','diagonal','slash','charge','spin'].includes(action)
 const pose=strikePose(action,t)
 const facing=Math.sin(angle+pose.turn),side=Math.cos(angle+pose.turn)
 const lowerFacing=Math.sin(angle+pose.turn*.6),lowerSide=Math.cos(angle+pose.turn*.6)
 const screen=(v:Joint)=>({x:v.x*facing+v.z*side,y:-v.y+(v.z*facing-v.x*side)*.32})
 const lower=(v:Joint)=>joint(v.x*Math.cos(pose.turn*.4)+v.z*Math.sin(pose.turn*.4),v.y,-v.x*Math.sin(pose.turn*.4)+v.z*Math.cos(pose.turn*.4))
 const stride=moving?(action==='run'?9:5)*Math.sin(phase):0
 const bounce=moving?Math.abs(Math.cos(phase))*1.7:Math.sin(phase)*.45
 const weight=pose.lean
 const lowered=hit?Math.min(2.7,Math.abs(weight)*.39):0
 const guard=!!g.weapon&&(armed||hit||action==='guard'), back=facing<-.12
 const at=(v:Joint,draw:()=>void)=>{const p=screen(v);c.save();c.translate(p.x,p.y);draw();c.restore()}
 const shape=(d:string,color:string|CanvasGradient,w=.72)=>path(c,d,color,ink,w)
 const stroke=(d:string,color:string,w=.55)=>line(c,d,color,w)
 function segment(name:string,a:Joint,b:Joint,draw:(l:number)=>void){
  const u=screen(a),v=screen(b);layer(c,name,()=>{c.translate(u.x,u.y);c.rotate(Math.atan2(v.y-u.y,v.x-u.x)-Math.PI/2);draw(Math.hypot(v.x-u.x,v.y-u.y))},u.x,u.y)
 }
 const legJoints=(s:number)=>{
  const step=moving?gait(phase,s,action==='run'):{forward:0,lift:0}
  const hip=lower(joint(s*4.3,42+bounce-lowered,weight-stride*.15))
  const planted=hit?(s>0?7:-6):s*1.8
  const foot=lower(joint(s*(hit?7.3:5.8),5+step.lift,step.forward+planted))
  const knee=solveJoint(hip,foot,joint(s*.13,0,1),19,18)
  return {hip,foot,knee}
 }
 const legs=(s:number)=>{
  const {hip,foot,knee}=legJoints(s)
  segment('Culotte '+s,hip,knee,l=>{shape('M-4 -2 Q0 -4 4 -2 Q5 4 3.5 '+(l*.64)+' L2.7 '+l+' Q0 '+(l+2)+' -3 '+l+' Q-5 10 -4 -2Z',grad(c,-4,4,9,'#493c39',g.legs.color,g.legs.trim));stroke('M-2 3Q1 10 -2 14m4 -4 -2 5',g.legs.trim)})
  segment('Bota '+s,knee,foot,l=>{shape('M-3 0Q0 1 3.5 -1L3.7 5Q2 9 2.4 '+l+'L-2.4 '+l+'Q-4 10 -3 0Z',grad(c,-3,4,8,'#49322d',g.feet.color,'#ab805a'));stroke('M-2 3Q0 5 3 3M-2 6Q0 8 3 6M0 10l-1 5',g.feet.trim)})
  layer(c,'Pé '+s,()=>at(foot,()=>{c.scale(lowerSide<0?-1:1,1);const heel=Math.abs(lowerSide)*3.9
    shape(`M-2.8 -2L2 -2Q3 1 ${2.1+heel} 2Q${4.3+heel} 4 ${3.3+heel} 5L-3 4Z`,lowerFacing<0?'#563d34':g.feet.color)}))
 }
 const transition=action==='draw'?t:action==='sheathe'?1-t:guard?1:0
 const blend=transition*transition*(3-2*transition)
 const handRaised=joint(pose.lateral,pose.height+bounce-lowered,pose.forward)
 const weaponLift=action==='draw'||action==='sheathe'?Math.sin(Math.PI*transition)*9.6:0
 const backMount=joint(-5,50+bounce,-4)
 const hilt=joint(backMount.x+(handRaised.x-backMount.x)*blend,backMount.y+(handRaised.y-backMount.y)*blend+weaponLift,backMount.z+(handRaised.z-backMount.z)*blend)
 const bladeAngle=(.19+.55*facing)*(1-blend)+(side*.21+.15+pose.angle)*blend
 function grip(offset:number){
  const x=hilt.x-Math.sin(bladeAngle)*offset*facing
  const z=hilt.z-Math.sin(bladeAngle)*offset*side
  return joint(x,hilt.y-Math.cos(bladeAngle)*offset,z)
 }
 const hands=(s:number)=>{
  const rest=joint(s*12,42+bounce-lowered,-s*stride*.83+2)
  if(!g.weapon||!blend)return rest
  const twoHanded=action==='draw'||action==='sheathe'?Math.max(0,(blend-.33)/.67):1
  const target=grip(s===1?-3.1:3.45)
  if(s===1)return target
  return joint(rest.x+(target.x-rest.x)*twoHanded,rest.y+(target.y-rest.y)*twoHanded,rest.z+(target.z-rest.z)*twoHanded)
 }
 const arms=(s:number,handOnly=false)=>{
  const sh=joint(s*9.3,67+bounce-lowered,weight)
  const hand=hands(s)
  const el=solveJoint(sh,hand,joint(s*.8,-1,-.18),15,14)
  if(!handOnly){segment('Manga '+s,sh,el,l=>{shape('M-3.7 -2Q0 -5 3.7 -2Q5 2 3.8 6L3 '+(l*.68)+'Q0 '+(l*.83)+' -3.8 '+(l*.66)+'Z',grad(c,-4,3,8,g.chest.trim,g.chest.color,'#695347'));shape('M-2.8 '+(l*.64)+'Q0 '+(l*.76)+' 3 '+(l*.62)+'L2.4 '+l+'Q0 '+(l+2)+' -2.7 '+l+'Z',skin)})
  segment('Braçadeira '+s,el,hand,l=>{shape('M-2.8 -1Q1 -2 2.9 0Q3 4 1.9 '+l+'L-1.9 '+l+'Q-3 5 -2.8 -1Z',skin);shape('M-2.6 3L2.8 2L1.8 '+(l-1)+'L-1.9 '+l+'Z',g.hands.color);stroke('M-1.8 5l3.7 -.8',g.hands.trim)})
  }if(handOnly||!blend){layer(c,'Mão '+s,()=>at(hand,()=>{shape('M-2 -1Q0 -2 1.8 -1L3 1.4Q3.2 3 2 3L1.4 4.2Q0 5 -1 4L-2.2 3Q-3 1 -2 -1Z',light);stroke('M-.8 2l.3 1.8m1 -2 .4 1.5','#ae7458',.34)}));at(hand,()=>drawWornRing(c,g,s<0))}
 }
 function blade(){if(!g.weapon)return
 const pos=hilt
 layer(c,'Espadona',()=>at(pos,()=>{c.rotate(bladeAngle);shape('M-2 -7L-2.6 -36L0 -46L2.6 -36L2 -7Z','#a9b7b6');path(c,'M0 -45L1.9 -35L1 -9L0 -9Z','#edf2df','',0);stroke('M0 -35v25','#626f79');shape('M-7 -6L-6 -8Q-3 -7 0 -8Q4 -7 6 -9L7 -7L4 -5L-4 -5Z','#c99851');shape('M-1.3 -5h2.6v10h-2.6Z','#694839');for(let y=-4;y<5;y+=2)stroke('M-1 '+y+'l2 1','#c99c66');shape('M-2 5L0 4L2 5L1.4 8L-1.4 8Z','#cda663')}))
 }
 function torso(){layer(c,'Gibão',()=>at(joint(0,67+bounce-lowered,weight),()=>{c.scale(.64+Math.abs(facing)*.36,1)
  const color=g.chest.color;const torsoOutline='M-3 -2Q-7 -1 -10 1Q-9 9 -6.6 15L-6 21L-8.4 29Q-2 32 1 30L3 28L4 30L8.8 28L6 19Q6 12 9.5 3Q7.4 0 3 -2Z';path(c,torsoOutline,grad(c,-9,8,9,'#f2d8ac',color,color),ink,.9)
  torsoMaterial(c,torsoOutline,g.chest.material,color,g.chest.trim,back)
  if(!back){path(c,'M-8 3Q-6 7 -1 7L-2 10Q-7 10 -8 6ZM1 7Q5 6 7 3L6 7L2 10Z','#61493238','',0);stroke('M-4 12q1.4 2 3.8 2m3 -3 -1.4 3m-7 9 2 4m7 -6 -2 4','#76604a',.56)}
  shape('M-4 -1Q0 4 4 -1L2.8 2Q0 6 -3 2Z','#c2aa82');stroke('M-8 5Q-6 9 -3 10M7 6Q4 10 3 13M-5 14Q-1 17 1 16M4 23l2 5','#705a4b')
  shape('M-6.7 18Q0 20 6.7 17L7.1 20Q0 23 -6.7 21Z','#694431');shape('M-1 19h3v2.7h-3Z','#d9af64',.38)
  shape(back?'M-8 1L-5 0L6 17L4 19Z':'M6 0L8 1L-4.5 19L-7 18Z','#71513d');stroke('M-7 27Q-3 29 0 28',g.chest.trim)
 })) }
 function head(){layer(c,'Pescoço',()=>at(joint(0,68+bounce-lowered,weight),()=>shape('M-2.5 -5L2.5 -5L3 0Q0 4 -3 0Z',skin)))
  at(joint(0,76+bounce-lowered,weight+pose.lean*.17),()=>{c.scale(side<0?-1:1,1);const turn=Math.abs(side)
   layer(c,'Rosto',()=>{shape('M-5 -3Q-5.8 -8 -.5 -8Q5 -8 5 -3L'+(5+turn)+' .5L4.6 1.5Q4 5 1 6L-2.5 5L-4 2Q-6 2 -6 -.6Z',back?hair:light);if(back)return
   path(c,'M-4 -2Q-2 1 -1 2L2 5L1 6L-2.5 5L-4 2Z','#c88e72','',0)
   for(const x of turn>.76?[2]:[-2+turn*2,2.5+turn*.6]){stroke('M'+(x-1)+' -2q1 -.8 2 -.1',ink,.53);stroke('M'+(x-.8)+' -.8q1 -.7 1.6 .1',ink,.44);stroke('M'+x+' -.8v.7','#54615a',.58)}
   stroke('M2 0l.6 1.7 -.8 .2M.3 3.6q1.4 .5 2.5 -.2','#9f6757',.39)})
   layer(c,'Mechas',()=>{shape('M-5 2L-6.2 -.8L-7 -3L-6 -3.4L-7 -6L-5 -5.8Q-5 -9 -2 -9L-3 -10Q1 -10 3 -8.5L4 -9L6 -6.6L7 -5L5.5 -5L6 -2L4 -3.6L3 -2L2 -4L-.4 -2L0 -4L-2 .2L-3 -1L-4 2Z',hair);if(back)shape('M-5 -3Q0 -6 5 -3L4 3L2 5L1 4L-.5 5.5L-3 4L-4 5Z',hair,.32);stroke('M-5 -5Q-3 -8 0 -8M-3 -4Q0 -7 2 -7M1 -5q2 -2 3 -2','#a67850',.52)})
   if(g.head)layer(c,'Elmo',()=>{if(g.head!.material==='cloth'){shape('M-5.8 -4Q-6 -8 -2 -9.1Q2 -11 5 -7.5L6 -5.6Q2 -7 -1 -4.2L-4 -2.8Z',g.head!.color);stroke('M-5 -4.6Q0 -8 5 -6.4',g.head!.trim);return}shape('M-6 -2Q-7 -10 0 -10Q5 -10 6 -4L7 -2L3 -2L1 -1L-3 -1L-5 2Z',g.head!.color);stroke('M-5 -3Q0 -5 5 -4',g.head!.trim)})
  })
 }
 const ground=(v:Joint)=>screen(joint(v.x,0,v.z))
 const fallen=action==='dead'?Math.sin(Math.PI*t/2):0
 function cast(v:Joint){const p=ground(v);return {x:p.x+v.y*(.48-.22*fallen),y:p.y-v.y*(.22-.38*fallen)}}
 type Bone=readonly [ReturnType<typeof cast>,ReturnType<typeof cast>,number]
 const center=joint(0,66+bounce-lowered,weight)
 const hips=joint(0,41+bounce-lowered,weight)
 const skull=joint(0,78+bounce-lowered,weight)
 const shadowBones:Bone[]=[[cast(hips),cast(center),6.8],[cast(skull),cast(skull),4.1]]
 const contact=[]
 for(const side of [-1,1]){
  const {hip,foot,knee}=legJoints(side),shoulder=joint(side*9.3,67+bounce-lowered,weight),hand=hands(side)
  shadowBones.push([cast(hip),cast(knee),2.8],[cast(knee),cast(foot),2.45],[cast(shoulder),cast(hand),2.75])
  if(foot.y<=6)contact.push(ground(foot))
 }
 if(g.weapon){
  const base=cast(hilt),reach=42
  shadowBones.push([base,{x:base.x+Math.cos(bladeAngle)*reach*.48+Math.sin(bladeAngle)*18,y:base.y-Math.cos(bladeAngle)*reach*.22},1.5])
 }
 castBodyShadow(c,shadowBones,contact)
 c.save();if(action==='dead')c.rotate(-1.49*t);if(action==='hurt'||action==='stun')c.rotate(-.18*Math.sin(Math.PI*t))
 const far=side>=0?1:-1
 const cape=()=>at(joint(0,67+bounce-lowered,weight-3),()=>drawWornCape(c,g,facing,side,stride*.35+weight))
 legs(far);legs(-far)
 if(!back)cape()
 if(!blend&&!back)blade()
 if(blend&&back)blade()
 arms(far);torso()
 at(joint(0,67+bounce-lowered,weight+1),()=>drawWornJewels(c,g,facing))
 head()
 if(back)cape()
 if(!blend&&back)blade()
 if(blend&&!back)blade()
 arms(-far)
 if(blend){arms(far,true);arms(-far,true)}
 c.restore()
}

