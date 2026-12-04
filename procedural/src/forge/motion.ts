import {skills} from '../combat'
import type {Action} from '../actors'
const smooth=(t:number)=>t*t*(3-2*t)
type Strike={angle:number,lateral:number,forward:number,height:number,turn:number,lean:number}
type Pose=[number,number,number,number,number,number]
const neutral:Pose=[0,2,13,46,0,0]
const profiles={
 slash:{impact:skills.cut.impact,ready:[-1.35,10,0,55,-.38,-2],contact:[1.05,-3,20,47,.6,4],recoil:[1.46,-10,12,41,.87,3]},
 diagonal:{impact:skills.cut.impact,ready:[-.94,11,0,60,-.33,-2],contact:[1.48,-5,20,43,.57,4],recoil:[2.05,-10,11,38,.8,2]},
 heavy:{impact:skills.heavy.impact,ready:[-.66,7,1,71,-.35,-3.5],contact:[2.01,-3,21,51,.53,6],recoil:[2.49,-8,20,40,.64,7]},
 spin:{impact:skills.spin.impact,ready:[-1.5,10,4,52,-.65,-2],contact:[1.16,-1,20,47,1.86,3],recoil:[2.61,7,18,47,4.1,3]},
 charge:{impact:skills.charge.impact,ready:[1.34,8,1,42,-.27,-2],contact:[1.77,0,27,49,.32,7.5],recoil:[1.49,-2,18,46,.4,4]},
} satisfies Record<string,{impact:number,ready:Pose,contact:Pose,recoil:Pose}>

export function strikePose(action:Action,t:number):Strike{
 const profile=profiles[action as keyof typeof profiles]
 const keys:[number,Pose][]=profile?[
  [0,neutral],[profile.impact*.61,profile.ready],[profile.impact,profile.contact],
  [profile.impact+.14,profile.recoil],[1,action==='spin'?[0,2,13,46,2*Math.PI,0]:neutral],
 ]:[[0,neutral],[1,neutral]]
 const time=Math.max(0,Math.min(1,t))
 let pose=neutral
 for(let i=1;i<keys.length;i++){
  const [end,b]=keys[i], [start,a]=keys[i-1]
  if(time<=end){
   const v=(time-start)/(end-start)
   const weight=profile&&i===2?1-(1-v)**2:smooth(v)
   pose=a.map((x,j)=>x+(b[j]-x)*weight) as Pose
   break
  }
 }
 return {angle:pose[0],lateral:pose[1],forward:pose[2],height:pose[3],turn:pose[4],lean:pose[5]}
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
