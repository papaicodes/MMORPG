import {castBodyShadow} from './body-shadow'
import {drawWornCape,drawWornJewels,drawWornRing} from './worn-accessories'
import {torsoMaterial} from './garment-materials'
import {gait,solveJoint,strikePose} from './motion'
import {grad,line,oval,path,type Pen} from '../art'
import type {Action} from '../actors'
import type {Outfit} from '../gear'
import {layer} from './layers'

type Joint={x:number,y:number,z:number}
const joint=(x:number,y:number,z=0):Joint=>({x,y,z})
const ink='#362624',skin='#de9d74',light='#f6d2a4',skinShadow='#b4775a'

/** Local coordinates use the pelvis centreline, up in y, forward in z. */
export function champion(c:Pen,dir:number,action:Action,frame:number,armed:boolean,g:Outfit,hair='#4e3024'){
 const angle=dir*Math.PI/4
 const phase=frame*Math.PI/4,t=Math.min(1,frame/7),moving=action==='walk'||action==='run'
 const hit=['heavy','diagonal','slash','charge','spin'].includes(action)
 const pose=strikePose(action,t)
 const facing=Math.sin(angle+pose.turn),side=Math.cos(angle+pose.turn)
 const lowerFacing=Math.sin(angle+pose.turn*.6),lowerSide=Math.cos(angle+pose.turn*.6)
 const screen=(v:Joint)=>({x:v.x*facing+v.z*side,y:-v.y+(v.z*facing-v.x*side)*.32})
 const lower=(v:Joint)=>joint(v.x*Math.cos(pose.turn*.4)+v.z*Math.sin(pose.turn*.4),v.y,-v.x*Math.sin(pose.turn*.4)+v.z*Math.cos(pose.turn*.4))
 const stride=moving?(action==='run'?9:5)*Math.sin(phase):0
 // Smooth C-infinity bounce (eliminates sharp abs-cos jerk at zero crossings)
 const bounce=moving?((1-Math.cos(phase*2))*.5)*(action==='run'?2.0:1.25):Math.sin(phase)*.45
 const weight=pose.lean
 const lowered=hit?Math.min(2.7,Math.abs(weight)*.39):0
 const guard=!!g.weapon&&(armed||hit||action==='guard'),back=facing<-.14
 const faceFlip=side>=-.05?1:-1
 const at=(v:Joint,draw:()=>void)=>{const p=screen(v);c.save();c.translate(p.x,p.y);draw();c.restore()}
 const shape=(d:string,color:string|CanvasGradient,w=.72)=>path(c,d,color,ink,w)
 const stroke=(d:string,color:string,w=.55)=>line(c,d,color,w)
 function segment(name:string,a:Joint,b:Joint,draw:(l:number)=>void){
  const u=screen(a),v=screen(b);layer(c,name,()=>{c.translate(u.x,u.y);c.rotate(Math.atan2(v.y-u.y,v.x-u.x)-Math.PI/2);draw(Math.hypot(v.x-u.x,v.y-u.y))},u.x,u.y)
 }

 const legJoints=(s:number)=>{
  const step=moving?gait(phase,s,action==='run'):{forward:0,lift:0}
  const hip=lower(joint(s*4.5,42+bounce-lowered,weight-stride*.15))
  const planted=hit?(s>0?7:-6):s*1.8
  const foot=lower(joint(s*(hit?7.3:5.8),5+step.lift,step.forward+planted))
  const knee=solveJoint(hip,foot,joint(s*.13,0,1),19,18)
  return {hip,foot,knee}
 }
 const legs=(s:number)=>{
  const {hip,foot,knee}=legJoints(s)
  segment('Culotte '+s,hip,knee,l=>{
   shape('M-4.3 -2Q0 -4.2 4.3 -2Q5.2 4 3.7 '+(l*.66)+'L2.8 '+l+'Q0 '+(l+2)+' -3.1 '+l+'Q-5.2 10 -4.3 -2Z',grad(c,-4,4,9,'#4b3e3a',g.legs.color,g.legs.trim))
   stroke('M-2 3Q1 10 -2 14m4 -4 -2 5',g.legs.trim)
  })
  segment('Bota '+s,knee,foot,l=>{
   shape('M-3.3 0Q0 1.4 3.6 -1L3.9 5.5Q2.4 9.5 2.5 '+l+'L-2.5 '+l+'Q-4.2 10 -3.3 0Z',grad(c,-3.5,4,8,'#49322d',g.feet.color,'#b3875f'))
   // Knee cuff & boot straps
   stroke('M-2.6 2.5Q0 4.6 3.2 2.5M-2.4 6.2Q0 8.2 3.0 6.0M0 10l-.8 5.2',g.feet.trim,.72)
  })
  layer(c,'Pé '+s,()=>at(foot,()=>{
   c.scale(lowerSide>=-.05?1:-1,1)
   const heel=Math.abs(lowerSide)*4.0
   shape(`M-3.0 -2L2.2 -2Q3.2 1 ${2.3+heel} 2.2Q${4.6+heel} 4.2 ${3.4+heel} 5.2L-3.2 4.2Z`,lowerFacing<0?'#563d34':g.feet.color)
  }))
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
  const rest=joint(s*12.2,42+bounce-lowered,-s*stride*.83+2.2)
  if(!g.weapon||!blend)return rest
  const twoHanded=action==='draw'||action==='sheathe'?Math.max(0,(blend-.33)/.67):1
  const target=grip(s===1?-3.1:3.45)
  if(s===1)return target
  return joint(rest.x+(target.x-rest.x)*twoHanded,rest.y+(target.y-rest.y)*twoHanded,rest.z+(target.z-rest.z)*twoHanded)
 }
 const arms=(s:number,handOnly=false)=>{
  const sh=joint(s*9.6,67+bounce-lowered,weight)
  const hand=hands(s)
  const el=solveJoint(sh,hand,joint(s*.82,-1,-.18),15,14)
  if(!handOnly){
   segment('Manga '+s,sh,el,l=>{
    shape('M-4.1 -2.2Q0 -5.4 4.1 -2.2Q5.4 2.4 4.0 6.5L3.1 '+(l*.7)+'Q0 '+(l*.86)+' -4.0 '+(l*.68)+'Z',grad(c,-4.2,4,8,g.chest.trim,g.chest.color,'#574338'))
    shape('M-2.9 '+(l*.64)+'Q0 '+(l*.76)+' 3.1 '+(l*.62)+'L2.4 '+l+'Q0 '+(l+2)+' -2.7 '+l+'Z',grad(c,-3,3,6,light,skin,skinShadow))
   })
   segment('Braçadeira '+s,el,hand,l=>{
    shape('M-2.9 -1Q1 -2 3.0 0Q3.1 4 2.0 '+l+'L-2.0 '+l+'Q-3.1 5 -2.9 -1Z',skin)
    shape('M-2.7 3L2.9 2L1.9 '+(l-1)+'L-2.0 '+l+'Z',grad(c,-3,3,6,g.hands.trim,g.hands.color,'#49362d'))
    stroke('M-1.9 5.2l3.8 -.8M-1.7 8.5l3.5 -.7',g.hands.trim,.65)
   })
  }
  if(handOnly||!blend){
   layer(c,'Mão '+s,()=>at(hand,()=>{
    shape('M-2.1 -1.1Q0 -2.2 1.9 -1L3.1 1.4Q3.3 3 2 3.1L1.4 4.3Q0 5.1 -1.1 4.1L-2.3 3Q-3.1 1 -2.1 -1.1Z',light)
    stroke('M-.8 2l.3 1.8m1 -2 .4 1.5','#ae7458',.36)
   }))
   at(hand,()=>drawWornRing(c,g,s<0))
  }
 }
 function blade(){
  if(!g.weapon)return
  const pos=hilt
  layer(c,'Espadona',()=>at(pos,()=>{
   c.rotate(bladeAngle)
   // Two-handed greatsword with fuller, bevel highlight, detailed crossguard & leather-wrapped grip
   shape('M-2.2 -7L-2.9 -37L0 -48L2.9 -37L2.2 -7Z',grad(c,-3,3,-24,'#cad6d3','#97a8ab','#5e6b73'),.78)
   path(c,'M0 -46.5L2.2 -36L1.3 -9L0 -9Z','#f2f6e8','',0)
   stroke('M0 -36v26','#54626c',.75)
   shape('M-7.6 -6L-6.5 -8.5Q-3.2 -7.2 0 -8.8Q3.6 -7.2 6.5 -8.8L7.6 -6.5L4.2 -4.8L-4.2 -4.8Z',grad(c,-7,7,-6,'#ecd08a','#c4924b','#7a582b'),.72)
   shape('M-1.4 -5h2.8v10.5h-2.8Z','#614132',.65)
   for(let y=-4;y<5;y+=2)stroke('M-1.1 '+y+'l2.2 1','#d4a86c',.55)
   shape('M-2.2 5.2L0 4.2L2.2 5.2L1.5 8.4L-1.5 8.4Z','#d4ad64',.65)
  }))
 }

 function torso(){
  layer(c,'Gibão',()=>at(joint(0,67+bounce-lowered,weight),()=>{
   c.scale(.64+Math.abs(facing)*.36,1)
   const color=g.chest.color
   const torsoOutline='M-3.5 -2.2Q-7.6 -1.4 -10.8 1.2Q-9.6 9.5 -7.0 15.5L-6.3 21.5L-9.0 30Q-2.2 33 1 30.8L3 28.5L4.2 30.8L9.4 28.8L6.5 19.5Q6.5 12 10.4 2.8Q7.8 -.4 3.5 -2.2Z'
   path(c,torsoOutline,grad(c,-10,9,10,'#f4ddb2',color,'#493b34'),ink,.95)
   torsoMaterial(c,torsoOutline,g.chest.material,color,g.chest.trim,back)
   if(!back){
    // Sculpted chest musculature & tunic folds
    path(c,'M-8.5 3.2Q-6 7.5 -.8 7.4L-1.8 10.6Q-7.2 10.2 -8.4 6.2ZM.8 7.4Q5.4 6.5 7.6 3.2L6.6 7.2L2 10.4Z','#56402d3d','',0)
    stroke('M-4.2 12.2q1.5 2 4.0 2m3 -3 -1.4 3m-7.2 9.2 2.1 4.2m7.2 -6.2 -2.1 4.2','#76604a',.58)
   }
   // Structured collar & belt with buckle
   shape('M-4.5 -1.4Q0 4.4 4.5 -1.4L3.1 2.2Q0 6.4 -3.2 2.2Z','#ccb387')
   stroke('M-8.2 5.2Q-6 9.2 -3 10.2M7.2 6.2Q4.2 10.2 3 13.2M-5 14.2Q-1 17.2 1 16.2M4 23.2l2 5.2','#6b5546')
   shape('M-7.1 18Q0 20.5 7.1 17.2L7.5 20.4Q0 23.4 -7.1 21.2Z','#623e2c')
   shape('M-1.3 18.8h3.2v2.9h-3.2Z','#e3bc6e',.42)
   // Cross-chest sword baldric
   shape(back?'M-8.2 1L-5.2 0L6.2 17.2L4.2 19.2Z':'M6.2 0L8.2 1L-4.8 19.2L-7.2 18.2Z','#6d4d39')
   stroke('M-7.5 27.5Q-3 29.6 0 28.4',g.chest.trim,.85)
  }))
 }

 function head(){
  layer(c,'Pescoço',()=>at(joint(0,68.2+bounce-lowered,weight),()=>{
   shape('M-2.8 -5.4L2.8 -5.4L3.3 .6Q0 4.2 -3.3 .6Z',grad(c,-3,3,0,light,skin,skinShadow),.65)
   path(c,'M-2.7 -4.6Q0 -2.2 2.7 -4.6L2.4 -2.8Q0 -.8 -2.4 -2.8Z','#7d4f4052','',0)
  }))
  at(joint(0,76.8+bounce-lowered,weight+pose.lean*.17),()=>{
   c.scale(faceFlip,1)
   const turn=Math.abs(side)
   const profileView=turn>.68
   layer(c,'Rosto',()=>{
    const skullD=profileView
     ?`M-5.4 -3.2Q-6.0 -8.8 -.6 -9.0Q5.0 -8.8 5.2 -3.2L${5.6+turn*.8} .4L5.0 1.8Q4.2 5.4 .8 6.4L-2.8 5.4L-4.6 2.2Q-6.4 1.6 -5.4 -3.2Z`
     :'M-5.6 -3.4Q-6.0 -9.0 0 -9.2Q6.0 -9.0 5.6 -3.4L5.2 2.4Q3.6 6.2 0 6.6Q-3.6 6.2 -5.2 2.4Z'
    shape(skullD,back?hair:grad(c,-5.5,5.5,0,'#f8d9b4',skin,skinShadow),.76)
    if(back)return
    // Subtle ear on non-back view
    if(profileView)shape('M-5.2 -2.6Q-7.0 -2.4 -6.4 .8Q-5.6 2.0 -4.5 .8Z',skin,.45)
    // Sculpted jaw/cheek shading
    path(c,'M-4.8 -1.8Q-2.6 1.8 -.6 3.2L1.6 5.6L-2.4 5.2L-4.8 2.0Z','#b5785c55','',0)
    // Expressive eyes (sclera + colored iris + pupil + specular catchlight)
    const eyeXs=profileView?[2.4]:[-2.1+turn*1.6,2.4+turn*.5]
    for(const ex of eyeXs){
     const ey=-1.2
     stroke(`M${ex-1.3} ${ey-1.5}Q${ex} ${ey-2.3} ${ex+1.3} ${ey-1.3}`,ink,.62)
     oval(c,ex,ey,1.15,.72,'#f6eedf')
     oval(c,ex+.18,ey,.62,.68,'#3f544e')
     oval(c,ex+.22,ey,.34,.38,'#1b1614')
     oval(c,ex+.42,ey-.22,.22,.2,'#ffffff')
     stroke(`M${ex-1.1} ${ey-.35}Q${ex} ${ey-.95} ${ex+1.1} ${ey-.25}`,ink,.5)
    }
    // Defined nose & firm mouth
    const noseX=profileView?3.8:turn*1.8
    stroke(`M${noseX} -.6l.7 2.0 -.9 .35`,'#8d5849',.52)
    path(c,`M${noseX-1.5} 3.6Q${noseX+.1} 4.2 ${noseX+1.4} 3.5Q${noseX+.1} 4.7 ${noseX-1.5} 3.6Z`,'#b36c5e','',0)
    stroke(`M${noseX-1.5} 3.6Q${noseX+.1} 4.1 ${noseX+1.5} 3.5`,'#7d493e',.5)
   })

   layer(c,'Mechas',()=>{
    shape('M-5.4 2.2L-6.6 -.8L-7.4 -3.4L-6.4 -3.8L-7.4 -6.6L-5.4 -6.2Q-5.4 -9.8 -2.2 -9.8L-3.0 -10.8Q1.2 -10.8 3.4 -9.2L4.4 -9.6L6.4 -7.0L7.2 -5.2L5.8 -5.2L6.2 -2.2L4.2 -3.8L3.2 -2.4L2.0 -4.4L-.4 -2.4L0 -4.4L-2.2 .0L-3.2 -1.2L-4.2 2.2Z',grad(c,-7,7,-8,'#754b35',hair,'#2a1c17'),.7)
    if(back)shape('M-5.6 -3.5Q0 -6.5 5.6 -3.5L4.6 3.5L2.4 5.4L1.0 4.4L-.6 5.8L-3.2 4.2L-4.6 5.2Z',hair,.4)
    stroke('M-5.2 -5.6Q-3 -8.6 0 -8.6M-3.2 -4.4Q0 -7.6 2.4 -7.4M1.2 -5.4q2 -2 3.2 -2','#b8885e',.6)
   })

   if(g.head){
    layer(c,'Elmo',()=>{
     if(g.head!.material==='cloth'){
      shape('M-6.2 -4.2Q-6.4 -8.6 -2.2 -9.6Q2.2 -11.4 5.4 -7.8L6.4 -5.8Q2.2 -7.2 -1 -4.4L-4.2 -3.0Z',grad(c,-6,6,-7,'#e2d2b4',g.head!.color,'#4a3f38'))
      stroke('M-5.2 -4.8Q0 -8.2 5.2 -6.6',g.head!.trim,.85)
      return
     }
     shape('M-6.4 -2.2Q-7.4 -10.6 0 -10.8Q5.6 -10.6 6.4 -4.2L7.4 -2.2L3.2 -2.2L1 -1L-3.2 -1L-5.4 2.2Z',grad(c,-7,7,-8,'#d4d6cc',g.head!.color,'#3e464e'))
     stroke('M-5.4 -3.2Q0 -5.4 5.4 -4.2',g.head!.trim,.95)
    })
   }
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
 for(const s of [-1,1]){
  const {hip,foot,knee}=legJoints(s),shoulder=joint(s*9.6,67+bounce-lowered,weight),hand=hands(s)
  shadowBones.push([cast(hip),cast(knee),2.8],[cast(knee),cast(foot),2.45],[cast(shoulder),cast(hand),2.75])
  if(foot.y<=6)contact.push(ground(foot))
 }
 if(g.weapon){
  const base=cast(hilt),reach=42
  shadowBones.push([base,{x:base.x+Math.cos(bladeAngle)*reach*.48+Math.sin(bladeAngle)*18,y:base.y-Math.cos(bladeAngle)*reach*.22},1.5])
 }
 castBodyShadow(c,shadowBones,contact)

 c.save()
 if(action==='dead')c.rotate(-1.49*t)
 if(action==='hurt'||action==='stun')c.rotate(-.18*Math.sin(Math.PI*t))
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
