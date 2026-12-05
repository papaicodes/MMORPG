import {skills} from '../combat'
import type {Action} from '../actors'
const smooth=(t:number)=>t*t*(3-2*t)
export type Strike={
 angle:number
 lateral:number
 forward:number
 height:number
 turn:number
 lean:number
 crouch:number
 headPitch:number
 smear:number
}
type Pose=[number,number,number,number,number,number]
const neutral:Pose=[0,2,13,46,0,0]
const guardPose:Pose=[-.48,4.2,14.5,48.5,-.16,1.4]
const profiles={
 slash:{impact:skills.cut.impact,ready:[-1.38,10.5,1,56,-.42,-2.2],contact:[1.12,-3.5,21,46,.62,4.4],recoil:[1.52,-10.5,12.5,41,.88,2.8]},
 diagonal:{impact:skills.cut.impact,ready:[-.96,11.5,1,61,-.36,-2.2],contact:[1.54,-5.5,21,42,.59,4.6],recoil:[2.08,-10.5,11.5,38,.82,2.2]},
 heavy:{impact:skills.heavy.impact,ready:[-.72,7.5,1,72,-.38,-4.0],contact:[2.06,-3.5,22,50,.56,6.4],recoil:[2.52,-8.5,20,39,.66,7.2]},
 spin:{impact:skills.spin.impact,ready:[-1.54,10.5,4,52,-.68,-2.2],contact:[1.18,-1,21,47,1.88,3.4],recoil:[2.64,7,18,47,4.12,3.0]},
 charge:{impact:skills.charge.impact,ready:[1.36,8.5,1,42,-.30,-2.4],contact:[1.80,0,28,48,.34,8.0],recoil:[1.50,-2,18,45,.42,4.2]},
} satisfies Record<string,{impact:number,ready:Pose,contact:Pose,recoil:Pose}>

export function strikePose(action:Action,t:number):Strike{
 const time=Math.max(0,Math.min(1,t))
 if(action==='guard'){
  const breath=Math.sin(time*Math.PI*2)
  return {
   angle:guardPose[0]+breath*.04,
   lateral:guardPose[1]+breath*.35,
   forward:guardPose[2]+breath*.4,
   height:guardPose[3]+breath*.85,
   turn:guardPose[4]+breath*.03,
   lean:guardPose[5]+breath*.25,
   crouch:1.8+breath*.25,
   headPitch:0,
   smear:0,
  }
 }
 if(action==='hurt'){
  const recoil=Math.sin(Math.PI*Math.pow(time,.72))
  return {
   angle:-.72*recoil-.22,
   lateral:2.5+recoil*5.2,
   forward:13-recoil*4.6,
   height:46+recoil*4.5,
   turn:-.34*recoil,
   lean:-6.2*recoil,
   crouch:5.2*recoil,
   headPitch:-.32*recoil,
   smear:0,
  }
 }
 if(action==='stun'){
  const sway=Math.sin(time*Math.PI*2.5)
  const slump=.72+.28*Math.sin(time*Math.PI)
  return {
   angle:.42+sway*.18,
   lateral:2+sway*4.8,
   forward:10.5,
   height:40.5-slump*3.2,
   turn:sway*.26,
   lean:3.2*slump,
   crouch:4.6*slump,
   headPitch:.28*slump,
   smear:0,
  }
 }
 const profile=profiles[action as keyof typeof profiles]
 const basePose=profile?guardPose:neutral
 const keys:[number,Pose][]=profile?[
  [0,basePose],[profile.impact*.58,profile.ready],[profile.impact,profile.contact],
  [profile.impact+.15,profile.recoil],[1,action==='spin'?[guardPose[0],guardPose[1],guardPose[2],guardPose[3],2*Math.PI+guardPose[4],guardPose[5]]:basePose],
 ]:[[0,neutral],[1,neutral]]
 let pose=basePose
 let smear=0
 for(let i=1;i<keys.length;i++){
  const [end,b]=keys[i], [start,a]=keys[i-1]
  if(time<=end){
   const v=(time-start)/(end-start)
   const weight=profile&&i===2?1-(1-v)**2.2:smooth(v)
   pose=a.map((x,j)=>x+(b[j]-x)*weight) as Pose
   if(profile){
    if(i===2&&v>.18)smear=Math.sin(Math.min(1,(v-.18)/.82)*Math.PI*.5)
    else if(i===3)smear=Math.max(0,1-v*1.15)
   }
   break
  }
 }
 const hitCrouch=profile?Math.sin(Math.PI*Math.min(1,time*1.08))*2.4:0
 return {
  angle:pose[0],
  lateral:pose[1],
  forward:pose[2],
  height:pose[3],
  turn:pose[4],
  lean:pose[5],
  crouch:hitCrouch,
  headPitch:profile&&time>profile.impact*.5&&time<profile.impact+.18?.08:0,
  smear,
 }
}

export function gait(phase:number,side:number,running:boolean){
 const t=((phase/(2*Math.PI)+(side<0?.5:0))%1+1)%1
 const stance=running?.44:.61, reach=running?16.3:12.5
 if(t<stance)return {forward:reach*(1-2*t/stance),lift:0}
 const swing=(t-stance)/(1-stance)
 return {forward:reach*(2*smooth(swing)-1),lift:Math.sin(Math.PI*swing)*(running?9:5)}
}

export function solveJoint(root:{x:number,y:number,z:number},tip:{x:number,y:number,z:number},pole:{x:number,y:number,z:number},first:number,second:number){
 const dx=tip.x-root.x,dy=tip.y-root.y,dz=tip.z-root.z
 const distance=Math.max(.001,Math.hypot(dx,dy,dz))
 const x=dx/distance,y=dy/distance,z=dz/distance
 const effective=Math.min(distance,first+second-.04)
 const along=(first*first-second*second+effective*effective)/(2*effective)
 const bend=Math.sqrt(Math.max(0,first*first-along*along))
 const dot=x*pole.x+y*pole.y+z*pole.z
 const px=pole.x-dot*x,py=pole.y-dot*y,pz=pole.z-dot*z,norm=Math.max(.001,Math.hypot(px,py,pz))
 return {x:root.x+x*along+px*bend/norm,y:root.y+y*along+py*bend/norm,z:root.z+z*along+pz*bend/norm}
}
