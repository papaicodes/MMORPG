import {garmentOutline,tailoring} from './citizen-tailoring'
import {gait,solveJoint} from './motion'
import {grad,line,oval,path,type Pen} from '../art'
import type {Action} from '../actors'
import {layer} from './layers'

export const trades=['Mestre de Habilidades','Capitã da Guarda','Arauto','Intendente','Emissária','Senescal','Tesoureira','Ferreiro','Armeira','Coureiro','Boticária','Banqueiro','Tratadora','Cuidadora','Pregoeiro','Chanceler','Escrivã','Guardiã','Gurgel','Guarda','Mercador']
const uniforms=['#56677e','#607c86','#963c43','#99714d','#5c8684','#5f516c','#826486','#7a4b37','#4d7279','#8c5f41','#6d7f52','#4e6176','#937e5c','#708a7b','#a6543b','#6c5277','#5c7480','#526b80','#a38958','#5e767e','#925941']
const female=new Set([1,4,6,8,10,12,13,16,17,20])
const military=new Set([0,1,8,17,19])
const robes=new Set([2,4,5,6,10,11,15,16])
const heavy=new Set([7,8,9,18])
const elder=new Set([0,5,11,15,18])
const bearded=new Set([0,5,7,15,18])
const skinTones=['#ebb992','#cc9374','#aa735c','#dfa07b','#c4896b']
const skinShadows=['#b88164','#97654d','#7c4d3c','#ac7053','#935f48']
const hairTones=['#593828','#352a26','#8c634b','#6b4732','#aba08e']
const eyeTones=['#3c564f','#4d3f35','#47586b','#5d4e34','#3e5446']

/** Profession anatomy is independently rigged with articulated limbs, sculpted garments, and expressive faces. */
export function citizen(c:Pen,id:number,dir:number,action:Action,frame:number){
 id=((Math.floor(id)%trades.length)+trades.length)%trades.length
 const a=dir*Math.PI/4,front=Math.sin(a),side=Math.cos(a),profile=Math.abs(side),back=front<-.22
 const fit=tailoring[id]
 const woman=female.has(id),armored=military.has(id),robe=robes.has(id),work=heavy.has(id)
 const guard=id===1||id===17||id===19,merchant=id===20||id===3
 const old=elder.has(id),hasBeard=bearded.has(id)
 const skinIdx=(id*3+2)%skinTones.length
 const tone=skinTones[skinIdx],toneDark=skinShadows[skinIdx]
 const hair=hairTones[(id*7+1)%hairTones.length],eyeColor=eyeTones[(id*5+1)%eyeTones.length]
 const cloth=uniforms[id],trim=armored?'#dab870':'#d8ba92',ink='#3a2b26'

 const phase=frame*Math.PI/4,t=Math.min(1,frame/7),moving=action==='walk'||action==='run'
 const stride=moving?Math.sin(phase)*(action==='run'?8.5:5.2):0
 const hurt=action==='hurt'||action==='stun',attack=['slash','heavy','diagonal','charge'].includes(action)
 const bodyHeight=fit.stature
 const bodyWidth=woman?.94:1.02
 // Stable horizontal sign: avoids sudden left-right flicker near pure north/south
 const mirrorX=side<-.08?-1:1

 // Project in unflipped character space using |side| so mirrorX cleanly flips left/right without double-flipping
 const effSide=Math.abs(side)
 const project=(x:number,y:number,z:number)=>({x:x*front+z*effSide,y:-y+(z*front-x*effSide)*.30})
 const drawAt=(x:number,y:number,z:number,draw:()=>void)=>{const p=project(x,y,z);c.save();c.translate(p.x,p.y);draw();c.restore()}
 const polygon=(d:string,color:string|CanvasGradient,w=.75)=>path(c,d,color,ink,w)

 const limbSeg=(name:string,ax:number,ay:number,az:number,bx:number,by:number,bz:number,w1:number,w2:number,color:string,highlight:string)=>{
  const p=project(ax,ay,az),q=project(bx,by,bz),len=Math.max(1,Math.hypot(q.x-p.x,q.y-p.y))
  layer(c,name,()=>{
   c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x)-Math.PI/2)
   const d=`M${-w1} -1.2Q0 -3.2 ${w1} -1.2Q${w1*1.06} ${len*.45} ${w2} ${len}Q0 ${len+2.2} ${-w2} ${len}Q${-w1*1.06} ${len*.45} ${-w1} -1.2Z`
   polygon(d,grad(c,-w1,w1,len*.4,highlight,color,'#43352e'),.72)
   line(c,`M${-w1*.55} 2.2Q${-w1*.82} ${len*.5} ${-w2*.5} ${len-1.5}`,'#f8d9b468',.62)
  },p.x,p.y)
 }

 c.save()
 c.scale(bodyWidth*mirrorX,bodyHeight)
 if(action==='dead'){c.translate(0,10);c.rotate(-1.35)}
 else if(hurt)c.rotate(-.22*Math.sin(Math.PI*t))

 // Smooth C-infinity vertical bounce & breathing
 const bounce=moving?((1-Math.cos(phase*2))*.5)*(action==='run'?1.8:1.15):Math.sin(phase)*.42
 const stanceShift=moving?0:(id%2?.6:-.6)

 // Articulated legs with IK knee bend
 const heel=(s:number)=>{
  const step=moving?gait(phase,s,action==='run'):{forward:0,lift:0}
  return {x:s*(fit.waist*.58),y:4.2+step.lift,z:step.forward+s*(moving?1.8:2.2)}
 }
 const leg=(s:number)=>{
  const hip={x:s*fit.waist*.52,y:41+bounce,z:fit.lean*.4}
  const foot=heel(s)
  const knee=solveJoint(hip,foot,{x:s*.12,y:0,z:1},19,18)
  limbSeg('Calça '+s,hip.x,hip.y,hip.z,knee.x,knee.y,knee.z,4.2,3.4,id===18?'#796945':armored?'#4c565e':'#594f4a','#a48e76')
  limbSeg('Bota '+s,knee.x,knee.y,knee.z,foot.x,foot.y,foot.z,3.4,2.6,armored?'#475259':'#624737',armored?'#9ca5a9':'#9c7555')
  layer(c,'Sapato '+s,()=>drawAt(foot.x,foot.y,foot.z,()=>{
   polygon('M-3.2 -1.2L2.8 -2.0L6.6 .8Q7.4 4.2 2.2 4.4L-4.2 3.4Z',armored?'#454f56':'#52392d',.72)
   line(c,'M-2.0 -1.0Q1.5 -.6 5.2 1.2','#a6836455',.65)
  }))
 }

 const gesturing=action==='idle'||action==='guard'
 const working=id===7||id===8||id===9
 const reading=[4,5,6,11,15,16].includes(id)
 const wave=Math.sin(phase)

 function wrist(lane:number){
  const swing=moving?-lane*stride*.72:attack?Math.sin(Math.PI*t)*7.5:0
  const idleHold=gesturing&&lane===1
   ?(working?3.5+wave*2.4:id===14?4.5+wave*3.0:reading?5.8+wave*.6:id===10?4.5+wave*1.4:guard?3.2+wave*.5:1.8+wave*.9)
   :(gesturing&&lane===-1?(guard?2.4:reading?4.5:.8):0)
  const forwardZ=swing+(gesturing&&lane===1?(reading?7.5:working?6.2:guard?5.5:3.8):(gesturing&&lane===-1&&guard?5.0:2.2))
  return {
   x:lane*(fit.shoulder+1.2)-(lane===1&&reading?3.2:lane*idleHold*.22),
   y:42.5+bounce+idleHold+swing*.2,
   z:forwardZ,
  }
 }

 const arm=(s:number)=>{
  const sh={x:s*(fit.shoulder-.4),y:64.5+bounce,z:fit.lean}
  const hand=wrist(s)
  const el=solveJoint(sh,hand,{x:s*.85,y:-.85,z:-.35},14.5,13.5)
  limbSeg('Manga '+s,sh.x,sh.y,sh.z,el.x,el.y,el.z,guard?4.9:merchant?4.6:3.9,3.2,guard?'#4e606b':cloth,trim)
  if(guard){
   layer(c,'Ombreira '+s,()=>drawAt(sh.x,sh.y+.8,sh.z,()=>{
    const metal=grad(c,-7.5,7.5,6,'#d2d6c8','#758794','#3e4752')
    polygon(id===1?'M-7.5 -4.2Q0 -11.5 9.2 -4.2L10.2 4.2L5.2 9.2L-8.2 5.2Z':'M-6.5 -4.2Q0 -8.5 6.5 -4.2L8.2 3.2L5.2 7.2L-7.2 4.2Z',metal,.8)
    line(c,'M-5.4 -3.2Q0 -6.4 6.2 -3.2',trim,1.25)
   }))
  }else if(robe||merchant){
   // Sculpted shoulder cap / mantle fold
   layer(c,'Gola ombro '+s,()=>drawAt(sh.x,sh.y+.4,sh.z,()=>{
    polygon('M-4.6 -2.2Q0 -5.6 4.8 -2.0L5.2 2.5Q0 4.2 -5.0 2.2Z',grad(c,-5,5,2,'#ecd4a8',cloth,'#433534'),.65)
   }))
  }
  limbSeg('Antebraço '+s,el.x,el.y,el.z,hand.x,hand.y,hand.z,3.0,2.4,work?tone:(armored?'#596973':tone),work?'#f4caa4':(armored?'#a8b4b8':'#f4caa4'))
  if(work){
   // Leather bracer on artisan forearm
   limbSeg('Munhequeira '+s,(el.x+hand.x)*.5,(el.y+hand.y)*.5,(el.z+hand.z)*.5,hand.x,hand.y,hand.z,2.9,2.5,'#6b4b35','#a88057')
  }
 }

 const hand=(lane:number)=>{
  const w=wrist(lane)
  layer(c,'Mão '+lane,()=>drawAt(w.x,w.y,w.z,()=>{
   polygon('M-2.2 -1.4Q.5 -2.6 2.4 -1L3.3 1.5Q3.0 2.9 1.8 2.8L1.0 4.3Q-1.4 5.0 -2.6 2.8Z',grad(c,-2,3,1,'#f8d8b6',tone,toneDark),.64)
   line(c,'M-.9 2l-.1 1.4M.5 1.9v1.1','#805444',.4)
  }))
 }

 const torso=()=>layer(c,'Traje do ofício',()=>drawAt(stanceShift,66.5+bounce,fit.lean,()=>{
  c.scale(.68+Math.abs(front)*.32,1)
  const outline=garmentOutline(fit)
  polygon(outline,grad(c,-fit.shoulder,fit.shoulder,fit.length*.55,'#eed3a8',cloth,'#3f3435'),.85)
  c.save();c.clip(new Path2D(outline))
  // Chest / waist volume shading so torso reads as 3D sculpted form, not a flat slab
  path(c,`M${-fit.shoulder-2} 14Q0 21 ${fit.shoulder+2} 14L${fit.shoulder+2} ${fit.length+4}L${-fit.shoulder-2} ${fit.length+4}Z`,'#2d222436','',0)
  oval(c,-fit.shoulder*.25,6,fit.shoulder*.52,6.5,'#fff0cf28')
  const folds=fit.cut==='plate'?2:fit.cut==='robe'?5:4
  for(let i=0;i<folds;i++){
   const x=(i-(folds-1)/2)*fit.hem*.36
   const hem=x*1.16,bottom=fit.length-1.5
   path(c,`M${x} 16Q${x-2} 25 ${hem-2} ${bottom}L${hem+1.2} ${bottom}Q${x+.9} 26 ${x} 16Z`,'#281d2052','',0)
   line(c,`M${x+1.4} 18Q${x+2.2} 27 ${hem+1.0} ${bottom-2}`,'#fbe2b850',.72)
  }
  if(!back&&fit.cut==='vest'){
   // Open vest lapels showing linen undershirt & buttons
   polygon('M-4 -2L4 -2L3 16L-3 16Z','#e3d3b4',.45)
   polygon('M-8.5 0L-4.2 -2L.5 12L-4.5 7.5L-6.5 12Z','#463430',.55)
   polygon('M8.5 0L4.2 -2L-.5 12L4.5 7.5L6.5 12Z','#7c6047',.55)
   for(let y=12;y<fit.length-4;y+=4.2)oval(c,0,y,.72,.62,trim)
  }
  if(!back&&fit.cut==='coat'){
   line(c,`M-1 2Q2 14 0 ${fit.length-1}`,trim,1.1)
   for(let y=7;y<=19;y+=5.5)oval(c,1.6,y,.72,.68,'#f3d9a2')
  }
  if(fit.cut==='apron'){
   line(c,`M-5.5 -1Q-5.5 13 -9.5 ${fit.length-3}M5.5 -1Q5.5 13 9.5 ${fit.length-3}`,'#eec48b78',.78)
  }
  c.restore()

  // Collar / scarf / stole details
  if(id===18){
   // Gurgel's rustic red neckerchief
   polygon('M-5.4 -1.5Q0 3.2 5.4 -1.5L3.6 5.2L0 8.5L-3.6 5.2Z','#9e4a3b',.6)
  }else if(!armored){
   polygon('M-5.2 -2.0Q0 3.2 5.2 -2.0L3.4 2.2Q0 5.4 -3.4 2.2Z','#e3cfa9',.58)
  }

  if(merchant){
   // Fur-trimmed merchant coat front & ornate sash
   polygon('M-3.5 -1L4.2 -1L2.6 18L7.6 41L0 35.5L-5.5 41L-2.4 18Z',grad(c,-5,7,18,'#f2d8a4','#d2ad74','#947349'),.68)
   line(c,'M-10.8 15L-9.2 39M10.8 15L11.8 39','#e8cb92',1.5)
   for(let y=8;y<=22;y+=6.5)oval(c,2.6,y,.88,.88,'#f8e4b0')
  }
  if(robe){
   polygon('M-6.4 17Q0 20.5 6.4 17L10.6 41L-10.6 41Z',grad(c,-9,9,26,cloth,'#3f343c'),.68)
   line(c,'M-7.5 31Q0 34.5 7.5 31M-8.8 37Q0 40.5 8.8 37',trim,1.0)
  }
  if(woman&&!robe&&!guard&&!merchant){
   polygon('M-7.2 19Q0 23.2 7.2 19L12.4 39.5Q0 46 -12.4 39.5Z',grad(c,-10,10,28,cloth,'#413438'),.7)
   line(c,'M-9.4 36Q0 41.2 9.4 36',trim,.95)
  }else if(work){
   // Heavy stitched craftsman leather apron with tool pocket
   polygon('M-7.5 11.5Q0 15.8 8.2 11.5L10.8 30.5Q0 33 -10.8 30.5Z',grad(c,-9,9,20,id===7?'#c49062':'#af7e56','#704c34'),.75)
   polygon('M-5.2 18h10.4v6.5h-10.4Z','#785239',.55)
   line(c,'M-3.2 13v15M3.8 13v15','#e6bf90',.82)
  }

  if(id===1){
   polygon('M-12.4 -1Q0 -5.4 12.4 -1L11.4 15.5Q6 22.4 0 24.5L-11.4 17.5Z',grad(c,-12,12,11,'#c6c9bc','#7a8995','#435061'),.82)
   polygon('M-7.2 3L0 -1.2L7.2 3L5.2 12.4L0 17.5L-5.2 12.4Z','#5b465b',.68)
   line(c,'M-9.2 5l-.5 9.2 9.7 7.2 9.2 -6.2 1 -10.2m-14.2 9.2 4.2 -7.2 4.2 7.2',trim,1.2)
  }else if(id===17){
   polygon('M-8.5 -2.2Q0 -6.4 8.5 -2.2L11.4 10.2L9.4 18.4L0 22.5L-9.4 18.4L-11.4 10.2Z',grad(c,-10,10,14,'#bad0d4','#5f798b','#3f3b54'),.8)
   polygon('M-2.2 3L0 -.8L2.2 3L1.2 8.2L0 9.4L-1.2 8.2Z','#79c5cf',.78)
   for(const x of [-5.2,5.2])line(c,`M${x} 1l${x*.24} 8.2l${-x} 9.2`,trim,.9)
  }else if(armored){
   polygon(guard?'M-12.2 0L12.2 0L13.2 15.4L0 23.4L-13.2 15.4Z':'M-8.4 1L8.4 1L10.4 15.2L0 20.4L-9.4 14.2Z',grad(c,-12,12,10,'#c2c7be','#6b7a82','#424b54'),.8)
   path(c,'M-7.2 1L0 0L5.2 16.2L0 18.4Z','#b5bab255','',0)
   line(c,'M-9.2 5.2h18.4M-8.2 11.2l16.4 1',trim,1.35)
   if(guard)polygon('M-5.2 2L0 -2.2L5.2 2L4.2 13.2L0 17.4L-4.2 13.2Z','#cda860',.68)
  }else{
   // Belt & sash
   line(c,back?'M-6.4 1L5.4 18.4':'M6.4 1L-5.4 18.4','#e5c8a0',1.2)
   if(!robe){
    polygon('M-7.5 16.8Q0 19.6 7.5 16.8L7.8 20.0Q0 22.8 -7.8 20.0Z','#664835',.62)
    polygon('M-1.4 17.5h2.8v2.6h-2.8Z','#dfbb6c',.45)
   }
  }
  if(id===11||id===6){
   polygon('M-8.4 16L-3.2 13L5.2 15L9.4 23.4L-8.4 23.4Z','#a4885e',.68)
   line(c,'M0 14v8.4',trim,.95)
  }
  // Merchant satchel anchored directly to torso & shoulder (NEVER floating in mid-air!)
  if(merchant){
   // Diagonal leather strap crossing torso from left shoulder to right hip
   path(c,'M-8.2 -1.2L-5.6 -1.4L9.2 22.2L6.8 23.6Z','#6f4a32',ink,.6)
   // Satchel pouch resting naturally on hip
   path(c,'M5.2 17.5L14.2 17.5Q16.2 19.5 15.8 24.5L15.0 30.8Q10.0 34.0 5.0 30.8Z',grad(c,5,16,24,'#ba8451','#885531','#58351f'),ink,.85)
   path(c,'M5.0 17.5L14.6 17.5L14.2 23.4Q9.8 25.5 5.2 23.4Z','#d8b275',ink,.62)
   oval(c,9.8,23.2,1.3,1.2,'#efd592')
  }
 }))

 const face=()=>layer(c,'Cabeça e cabelo',()=>{
  // Sculpted neck connecting shoulders to head
  drawAt(stanceShift,68.8+bounce,fit.lean,()=>{
   polygon('M-3.0 -4.8L3.0 -4.8L3.5 1.2Q0 4.4 -3.5 1.2Z',grad(c,-3,3,0,'#f6d4af',tone,toneDark),.62)
   path(c,'M-2.8 -4.2Q0 -1.6 2.8 -4.2L2.4 -2.2Q0 -.4 -2.4 -2.2Z','#7c4d3e52','',0)
  })

  drawAt(stanceShift,78.2+bounce,fit.lean+.3,()=>{
   const jaw=fit.chin,nose=fit.nose,profileView=profile>.64
   const faceOutline=profileView
    ?`M-5.8 -4.6Q-6.4 -10.8 -.8 -11.0Q4.8 -10.8 5.2 -4.2L${5.2+nose*.95} -.2L4.9 1.7L4.6 4.2Q3.8 ${jaw+2.0} -.4 ${jaw+2.4}Q-4.5 4.4 -5.8 1.0Z`
    :`M-5.8 -5.0Q-6.4 -11.0 0 -11.2Q6.4 -11.0 5.8 -5.0L5.4 3.0Q3.8 ${jaw+2.4} 0 ${jaw+2.6}Q-3.8 ${jaw+2.4} -5.4 3.0Z`
   polygon(faceOutline,grad(c,-6,6,1,'#f8d8b5',tone,back?hair:toneDark),.78)

   if(!back){
    const blinking=gesturing&&frame===(id*5+3)%8
    // Ears
    if(profileView)polygon('M-5.6 -3.2Q-7.8 -3.0 -6.8 1.0Q-5.6 2.2 -4.8 .8Z',tone,.45)
    else{
     polygon('M-5.8 -2.8Q-7.2 -2.6 -6.6 .4Q-5.8 1.4 -5.2 .4Z',tone,.42)
     polygon('M5.8 -2.8Q7.2 -2.6 6.6 .4Q5.8 1.4 5.2 .4Z',tone,.42)
    }
    // Cheek glow & soft shadow modeling
    path(c,'M-4.6 .6Q-2.2 2.4 -.8 4.4L1.4 6.2Q-2.4 7.0 -4.8 3.6Z','#8a554544','',0)
    if(woman){
     oval(c,profileView?1.4:-2.6,1.2,1.6,.9,'#d97d7244')
     if(!profileView)oval(c,2.6,1.2,1.6,.9,'#d97d7244')
    }
    // Expressive eyes with sclera, colored iris, pupil & specular highlight
    const eyeShift=profileView?2.2:effSide*1.6
    const eyeXs=profileView?[eyeShift]:[-2.3+eyeShift*.4,2.3+eyeShift*.4]
    for(const ex of eyeXs){
     const ey=-1.8
     line(c,`M${ex-1.35} ${ey-1.65}Q${ex} ${ey-2.45} ${ex+1.35} ${ey-1.45}`,hair,.66)
     if(blinking){
      line(c,`M${ex-1.2} ${ey}Q${ex} ${ey+.55} ${ex+1.2} ${ey}`,ink,.62)
     }else{
      oval(c,ex,ey,1.22,.78,'#f7efe0')
      oval(c,ex+.16,ey,.68,.72,eyeColor)
      oval(c,ex+.20,ey,.35,.40,'#1b1615')
      oval(c,ex+.45,ey-.25,.24,.21,'#ffffff')
      line(c,`M${ex-1.2} ${ey-.38}Q${ex} ${ey-1.08} ${ex+1.2} ${ey-.28}`,ink,.58)
     }
    }
    // Nose bridge & expressive mouth
    const nx=profileView?3.8:eyeShift*.45
    line(c,`M${nx} -.8l${nose*.55} 2.0 -.85 .38`,'#845245',.52)
    if(woman){
     path(c,`M${nx-1.5} 3.6Q${nx} 4.3 ${nx+1.5} 3.6Q${nx} 4.9 ${nx-1.5} 3.6Z`,'#bf6d62','',0)
     line(c,`M${nx-1.5} 3.6Q${nx} 4.1 ${nx+1.5} 3.6`,'#7d443c',.48)
    }else{
     line(c,`M${nx-1.6} 3.7Q${nx} 4.2 ${nx+1.7} 3.6`,'#7d4c40',.54)
    }
    // Sculpted beard / mustache for artisans & elders with warm mouth parting
    if(hasBeard&&!woman){
     const beardD=id===7?'M-4.4 2.8Q0 5.6 4.4 2.8L3.8 8.4Q0 11.4 -3.8 8.4Z':'M-3.8 3.0Q0 6.2 3.8 3.0L2.8 9.8L0 13.0L-2.8 9.8Z'
     path(c,beardD,grad(c,-4,4,4,hair,'#2b201c'),ink,.55)
     // Mustache arch + visible mouth warmth beneath
     line(c,`M${nx-2.2} 3.2Q${nx} 2.3 ${nx+2.2} 3.2`,hair,1.05)
     line(c,`M${nx-1.3} 4.1Q${nx} 4.5 ${nx+1.3} 4.1`,'#d99d82',.58)
     line(c,'M-2.2 5.8l.6 3.0M0 6.0v3.8M2.2 5.8l-.6 3.0','#cbb29668',.48)
    }
   }else{
    path(c,'M-5.8 -4.4Q-7.2 -11.6 0 -12.4Q7.2 -11.6 5.8 -4.4L4.6 4.4Q0 5.6 -4.6 4.4Z',hair,ink,.7)
   }

   // Distinct, layered hair styles
   if(woman){
    polygon('M-6.4 -2.2Q-10.4 -15.5 -2.0 -14.8Q8.4 -17.5 8.4 -5.2L6.6 3.2L4.2 -7.4Q1 -4.4 -3.2 -6.6L-5.4 4.2Z',grad(c,-8,8,-10,'#8d654b',hair,'#2f211c'),.7)
    line(c,'M-4.6 -10.4Q0 -13.6 5.2 -10.8','#c89f7866',.65)
    if(id%3!==0)path(c,'M-6.4 -7.2Q-11.5 1.5 -9.4 13.2L-4.2 14.0L-3.2 0Z',hair,ink,.58)
    if(merchant)path(c,'M4.2 -5.2Q11.2 .5 9.2 16.0L5.2 21.0L3.2 13.5Z',hair,ink,.72)
   }else if(id!==11){
    polygon('M-6.4 -3.2Q-8.4 -12.6 -2.0 -12.6Q4.4 -15.4 7.4 -7.2L6.4 -3.2L4.2 -6.4Q-1 -4.4 -3.2 -7.2L-5.4 -2.2Z',grad(c,-7,7,-9,'#866047',hair,'#2c1f1a'),.68)
    line(c,'M-4.2 -9.4Q0 -12.2 4.6 -9.4','#bfa07a60',.6)
   }else{
    // Banker: dignified greying side temples, brushed fringe & brass spectacles
    polygon('M-6.2 -7.0Q-7.6 -3.2 -5.8 1.2L-4.4 -1.4L-4.8 -5.4ZM6.2 -7.0Q7.6 -3.2 5.8 1.2L4.4 -1.4L4.8 -5.4Z','#a99e8d',.5)
    line(c,'M-3.5 -8.6Q0 -10.4 3.5 -8.6','#b7ac9a88',.85)
    if(!back){
     const spX=profileView?2.2:effSide*1.6
     if(profileView){
      oval(c,spX,-1.8,1.7,1.3,'#ffffff22');line(c,`M${spX-1.7} -1.8h-.9`,'#c8a258',.55)
     }else{
      for(const gx of [-2.3+spX*.4,2.3+spX*.4])path(c,`M${gx-1.5} -1.8a1.5 1.15 0 1 0 3 0a1.5 1.15 0 1 0 -3 0`,'#ffffff1e','#b9944c',.52)
      line(c,`M${-.8+spX*.4} -1.8h1.6`,'#b9944c',.52)
     }
    }
   }

   // Profession headgear
   if(id===7||id===18){
    polygon(id===7?'M-7.4 -6.4L7.4 -6.4L7.4 -3.0L-7.4 -3.0Z':'M-9.2 -6.2Q-4.5 -13.8 4.5 -12.8L7.8 -6.2L13.0 -3.8L-13.0 -3.8Z',id===7?'#6b6350':'#b89e6c',.75)
    if(id===18)line(c,'M-8.8 -6.0q8.8 -2.2 17.6 0','#9a493c',1.35)
   }
   if(id===15||id===5){
    polygon(id===15?'M-6.6 -8.4L-4.6 -17.2L4.6 -17.2L7.4 -8.4Z':'M-6.6 -8.4Q-6.6 -14.8 0 -14.8Q6.6 -14.8 6.6 -8.4Z',cloth,.75)
    line(c,'M-6.4 -8.4q6.4 -1.2 12.8 0',trim,1.1)
   }
   if(id===10)polygon('M-6.6 -6.4Q-9.6 -13.6 -4.2 -15.8Q2.2 -18.8 7.6 -10.4L7.4 -5.2L4.2 -7.4Q3.2 -12.4 -2.2 -11.4L-5.4 -4.2Z',cloth,.72)
   if(id===13||id===12)path(c,'M-7.4 -7.4Q-6.4 -14.6 1.0 -14.6Q8.4 -12.6 6.4 -5.2L3.2 -8.4Q0 -12.4 -4.2 -8.4Z',cloth,ink,.7)
   if(id===20&&back)line(c,'M-4 2Q-5 9 -2 11t-2 8','#a37b58',.95)
   if(armored&&id!==0){
    polygon(guard?'M-8.4 -4.4Q-9.4 -16.8 0 -17.8Q9.4 -15.8 9.4 -4.4L7.4 .2L-7.4 .2Z':'M-7.4 -4.4Q-8.4 -13.6 0 -13.6Q8.4 -12.6 8.4 -4.4L5.4 -2.2L-6.4 -2.2Z',grad(c,-8,8,-10,'#cfd4c9','#728189','#3e4852'),.8)
    line(c,'M-6.4 -6.4q6.4 -4.2 12.8 0',trim,1.35)
    if(guard){
     if(id===1)polygon('M-3.2 -15.6Q-7.4 -29.2 2.2 -24.2Q9.4 -27.2 8.4 -18.6L3.2 -15.6Z',grad(c,-5,8,-22,'#cf6360','#9b3f44','#5a2127'),.75)
     else if(id===17)polygon('M-4.2 -15.6L0 -22.2L4.2 -15.6L0 -13.4Z','#88ccd2',.7)
     else polygon('M-1.2 -16.6L2.2 -21.2L5.4 -15.6Z','#c6a862',.7)
     polygon('M-8.4 -4.4L-10.4 4.2L-6.2 5.4L-4.2 0ZM8.4 -4.4L10.4 4.2L6.2 5.4L4.2 0Z','#50606a',.7)
    }
   }
   if(merchant){
    polygon('M-12.8 -9.2Q0 -16.6 12.8 -9.2L16.6 -5.0L-16.6 -5.0Z',grad(c,-14,14,-9,'#9a7052','#6e4b38','#422d22'),.8)
    polygon('M-5.4 -15.6L5.4 -15.6L8.4 -10.2L-8.4 -10.2Z','#9e7853',.75)
    line(c,'M-10.4 -8.2H10.4','#e0bf82',1.35)
    // Merchant hat feather
    path(c,'M6.2 -12.4Q12.5 -19.5 14.5 -14.2Q10.8 -12.8 7.0 -10.4Z','#d8b774',ink,.55)
   }
  })
 })

 const tool=()=>layer(c,'Ferramenta profissional',()=>{
  const w=wrist(1),p=project(w.x,w.y,w.z)
  c.translate(p.x,p.y)
  c.rotate(working?(gesturing?wave*.22-.1:0):id===14?.25:0)
  if(reading&&!back){
   c.rotate(-.12)
   polygon('M-8.4 -5.4Q-3.2 -7.4 0 -4.2Q3.2 -7.4 9.4 -5.4L8.4 4.4Q3.2 3.2 0 6.4Q-4.2 4.2 -8.4 5.4Z','#ead3a4',.75)
   line(c,'M0 -4.2v9.4m2.2 -7.4 4.2 -1m-4.2 4.2 4.2 -1m-12.4 -3.2 4.2 1','#9f815d',.58)
   return
  }
  if(id===7||id===8||id===9){
   line(c,'M0 13L3 -18','#6b4a34',2.6)
   polygon(id===9?'M-3.5 -19L8.5 -19L9.5 -12.2L-4.5 -12.2Z':'M-4.5 -20L9.5 -20L9.5 -12.2L-4.5 -12.2Z',grad(c,-4,9,-16,'#d8dcd6','#8d9596','#4e565a'),.75)
   line(c,'M-2.2 -17.5h8.5','#f4eed9',.95)
  }else if(guard){
   line(c,'M0 24L2 -34','#664834',3.1)
   polygon('M-5.4 -31L2 -44L9.4 -31L4.2 -26.5L-3.2 -26.5Z',grad(c,-5,9,-35,'#eef2ea','#b7c4c2','#6a7a7e'),.8)
   line(c,'M-3.2 -30L2 -39.5L6.4 -30','#fae8b8',1.05)
  }else if(armored){
   line(c,'M0 12L2 -24','#664834',2.2)
   polygon('M-4.2 -23L2 -36.5L7.4 -22Z',grad(c,-4,7,-29,'#e5e8df','#9aa4a0','#5f6a6c'),.75)
  }else if(id===18||id===12||id===13){
   line(c,'M1 11L2 -26','#6d4f36',2.5)
   if(id===18){
    // Gurgel's wooden pitchfork
    line(c,'M-5 -25L2 -22L9 -25M-5 -25v-10M2 -22v-12M9 -25v-10','#a9977a',1.7)
   }else path(c,'M-4.2 -24L8.4 -24L9.4 -19.5L-4.2 -18.5Z','#8a724e',ink,.7)
  }else if(id===2||id===14){
   line(c,'M1 12L3 -16','#9d8159',1.8)
   polygon('M-6.4 -18L5.4 -21L6.4 -13.4L-5.4 -10.4Z','#dcc28a',.72)
  }else if(id===10){
   polygon('M-3.2 -10.5L5.2 -10.5L7.4 6.2Q1 10.6 -5.4 6.2Z',grad(c,-5,7,-2,'#b7d89c','#769f68','#456642'),.75)
   oval(c,-.6,-2.5,1.2,2.4,'#ebffd888')
   line(c,'M-3.2 -11.5L5.2 -11.5','#f0d5a7',1.3)
  }else if(merchant){
   polygon('M-7.5 -10.5Q0 -15.5 7.5 -10.5L9.2 6.5Q0 12 -9.2 6.5Z',grad(c,-8,9,-2,'#c7915b','#8e5c35','#58371f'),.78)
   polygon('M-7.5 -4.5H8.2L7.5 3.8Q0 7.5 -7.5 3.8Z','#d8b578',.62)
   line(c,'M-4.5 -2.5H4.5M-4.5 .5H4.5','#684c35',1.1)
  }else{
   polygon('M-7.4 -8.4Q0 -11.4 7.4 -8.4L7.4 5.4Q0 9.4 -7.4 5.4Z','#e4cca4',.72)
   line(c,'M-4.2 -4.2h8.4M-4.2 -1h7.4M-4.2 2.2h5.2','#a48b6c',.85)
  }
 })

 const far=1
 if(guard)layer(c,'Manto da guarda',()=>drawAt(stanceShift,68+bounce,-2.4,()=>{
  c.scale(.74+Math.abs(front)*.26,1)
  polygon('M-12.5 -4.2Q-6 1.2 0 -2.2Q7 0 12.5 -4.2L17.5 28L11.2 35L1 30L-9.2 35L-17.5 28Z',grad(c,-16,16,16,id===1?'#9a444d':'#526c82',id===1?'#6a2934':'#354959'),.82)
  line(c,'M-11.2 0Q-15.2 18.4 -13.2 29.4M11.2 0Q15.2 18.4 13.2 29.4',trim,.95)
 }))

 leg(far);leg(-far);arm(far);hand(far)
 if(far===1)tool()
 torso();face();arm(-far)
 if(far!==1)tool()
 hand(-far)

 if(guard)layer(c,'Escudo da guarda',()=>{
  const w=wrist(-1),p=project(w.x,w.y,w.z)
  c.translate(p.x,p.y)
  c.scale(.80+profile*.20,1)
  const shield=id===17?'M-10.2 -6.2Q-10.2 -15.4 0 -15.4Q10.2 -14.4 10.2 -6.2L9.2 6.2Q7.2 12.4 0 13.4Q-9.2 11.4 -10.2 2.2Z':id===1?'M-10.2 -15.4Q0 -18.4 10.2 -15.4L10.2 1.2Q8.2 10.4 0 19.6Q-8.2 11.4 -10.2 1.2Z':'M-8.4 -14.4L8.4 -14.4L10.2 0Q7.2 11.4 0 16.4Q-9.2 11.4 -10.2 0Z'
  polygon(shield,grad(c,-10,10,7,'#dad0b2','#647a8b','#32454e'),1.18)
  c.save();c.clip(new Path2D(shield))
  line(c,'M-7.2 -11.4Q0 -13.4 7.2 -11.4L7.2 1.2Q4.2 9.2 0 12.4Q-5.2 9.2 -7.2 1.2Z','#b6c7ca',1.15)
  if(id===17){line(c,'M-7.2 3.2Q0 0 7.2 -3.2M-3.2 -9.2Q1.2 3.2 2.2 9.2','#8fd2d5',1.75);polygon('M0 -5.2L4.2 0L0 5.2L-4.2 0Z','#b6d7d4',.65)}
  else polygon(id===1?'M-5.2 2.2L0 -8.4L5.2 2.2L2.2 4.2L0 2.2L-2.2 4.2Z':'M-3.2 -8.4H3.2V6.2L0 9.4L-3.2 6.2Z',trim,.65)
  c.restore()
 })

 if(id===7||id===18||id===11||id===10)layer(c,'Insígnias do ofício',()=>drawAt(stanceShift,57.5+bounce,3.2,()=>{
  if(back)return
  const emblem=id===7?'M-4 -2h8v3h-3v4h-2v-4h-3Z':id===18?'M-3 4l4 -7 2 1 -4 7Z':id===11?'M-4 -3h8v6h-8Z':'M-1 -4h2v3l3 5h-8l3 -5Z'
  polygon(emblem,id===7?'#c4b7aa':id===18?'#d4b26a':id===11?'#e8c26d':'#9ec78d',.58)
  line(c,'M-2 0h4','#564536',.65)
 }))

 c.restore()
}
