import {grad,line,oval,path,type Pen} from '../art'
import type {Action} from '../actors'
import {layer} from './layers'

export const herdColors={
 pig:['#f7d6be','#d4937e','#865347'],
 boar:['#c4a274','#78553b','#3b2b22'],
 wolf:['#d6cdbc','#847f77','#3b4040'],
}
type Species=keyof typeof herdColors

type Spec={
 bodyLen:number
 halfW:number
 legH:number
 chestR:number
 rumpR:number
 neckLen:number
 headLift:number
 thighW:number
 shinW:number
}

const specs:Record<Species,Spec>={
 pig:{bodyLen:18.5,halfW:6.8,legH:11.6,chestR:9.8,rumpR:10.5,neckLen:4.6,headLift:1.6,thighW:3.35,shinW:2.1},
 boar:{bodyLen:20.5,halfW:7.3,legH:13.6,chestR:12.0,rumpR:9.4,neckLen:5.2,headLift:1.1,thighW:3.65,shinW:2.25},
 wolf:{bodyLen:23.5,halfW:5.7,legH:18.6,chestR:9.2,rumpR:7.6,neckLen:7.4,headLift:6.4,thighW:3.15,shinW:1.8},
}

const ease=(t:number)=>t*t*(3-2*t)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))

/**
 * Quadruped renderer with true 3D skeletal projection:
 * - Seamless convex anatomical limbs (zero concave arc gaps)
 * - Dynamic directional & collapse ground shadows
 * - Articulated sideways death collapse, elastic hurt recoil, swaying stun with stars,
 *   and energetic species-specific combat lunges across all 8 views.
 */
export function quadruped(c:Pen,kind:Species,dir:number,action:Action,frame:number,seed=0){
 const s=specs[kind]
 const [light,base,dark]=herdColors[kind]
 const wolf=kind==='wolf',pig=kind==='pig',boar=kind==='boar'
 const angle=dir*Math.PI/4
 const cos=Math.cos(angle),sin=Math.sin(angle)
 const sideMag=Math.abs(cos)
 const frontal=sideMag<.36
 const backView=sin<-.25
 const faceSign=cos>=-.05?1:-1

 const time=clamp(frame/7,0,1)
 const cycle=((frame%8)+8)%8/8
 const moving=action==='walk'||action==='run'
 const run=action==='run'
 const attack=['slash','heavy','charge','diagonal'].includes(action)
 const isHurt=action==='hurt'
 const isStun=action==='stun'
 const isDead=action==='dead'

 // 3-phase articulated death collapse: buckle -> drop sideways -> limp settle
 const fall=isDead?ease(clamp(time*1.38,0,1)):0
 const settle=isDead?ease(clamp((time-.48)/.52,0,1)):0
 const collapseBounce=isDead&&time>.52?Math.sin((time-.52)/.48*Math.PI)*1.1:0

 // Hurt elastic recoil (sharp snap back, slight stagger)
 const hurtCurve=isHurt?Math.sin(Math.pow(time,.68)*Math.PI):0
 // Stun dizzy sway (heavy slump + slow sinusoidal wobble)
 const stunSway=isStun?Math.sin(time*Math.PI*2):0
 const stunSlump=isStun?Math.sin(clamp(time*1.25,0,1)*Math.PI*.85):0

 // Attack 3-phase lunge: coil back -> explosive pounce/gore -> follow-through recover
 const atkWind=attack&&time<.30?ease(time/.30):0
 const atkStrike=attack&&time>=.30&&time<.62?ease((time-.30)/.32):0
 const atkRecover=attack&&time>=.62?ease((time-.62)/.38):0
 const atkActive=attack&&time>=.28&&time<=.68
 const lunge=attack
  ?(time<.30?mix(0,wolf?-7.5:-5.8,atkWind)
   :time<.62?mix(wolf?-7.5:-5.8,wolf?12.8:boar?10.5:8.8,atkStrike)
   :mix(wolf?12.8:boar?10.5:8.8,0,atkRecover))
  :isHurt?-6.4*hurtCurve
  :isStun?-1.6+stunSway*1.8
  :0

 // Smooth C-infinity bob, attack leap, hurt stagger, stun droop & collapse drop
 const bob=moving
  ?((1-Math.cos(cycle*Math.PI*4))*.5)*(run?2.2:.9)
  :attack?(time<.30?-2.2*atkWind:time<.62?(wolf?4.4:1.6)*Math.sin(atkStrike*Math.PI):-0.6*(1-atkRecover))
  :isHurt?-1.6*hurtCurve
  :isStun?-2.6*stunSlump
  :isDead?0
  :Math.sin(cycle*Math.PI*2)*.42

 // Spine pitch (positive lifts chest/lowers rump; negative lowers chest/head for gore/stun)
 const pitch=attack
  ?(time<.30?(wolf?-.14:-.12)*atkWind
   :time<.62?(wolf?.18:boar?-.22:-.16)*Math.sin(atkStrike*Math.PI)
   :0)
  :isHurt?.24*hurtCurve
  :isStun?-.14*stunSlump
  :moving&&run?Math.sin(cycle*Math.PI*2)*.075
  :0

 // Height compression on death collapse (drops spine onto side on ground without squashing canvas!)
 const legCollapse=1-fall*.76
 const spineDrop=fall*(s.legH*.84+s.chestR*.26)-collapseBounce
 const lateralRoll=isDead?(frontal?faceSign*3.5:0):0

 // World 3D -> isometric 2D projection (x: forward, h: up, z: lateral right)
 const proj=(x:number,h:number,z=0)=>{
  const px=x+lunge
  const ph=Math.max(0,h*legCollapse+bob+(x*pitch)-spineDrop*(h>2?1:0))
  const depth=px*sin+z*cos
  return {x:px*cos-z*sin+lateralRoll,y:-ph+depth*.26,depth}
 }

 const ink='#3b2d26'
 const groups:{depth:number,draw:()=>void}[]=[]

 // Anchors along spine
 const rumpX=-s.bodyLen*.46
 const midX=-s.bodyLen*.02
 const chestX=s.bodyLen*.36
 const shoulderX=s.bodyLen*.34
 const hipX=-s.bodyLen*.44
 const spineH=s.legH+s.chestR*.78
 const rumpH=s.legH+s.rumpR*(boar?.70:.78)
 const neckBaseX=s.bodyLen*.54
 const neckBaseH=spineH+(wolf?2.4:boar?.8:-.4)
 const headX=neckBaseX+s.neckLen+(attack&&atkActive?(wolf?2.6:boar?2.4:1.6):0)-(isHurt?2.2*hurtCurve:0)+(isDead?2.4*settle:0)
 const headH=neckBaseH+s.headLift
  +(attack&&atkActive?(wolf?1.2:boar?-4.6:-3.0):0)
  +(isHurt?4.2*hurtCurve:0)
  -(isStun?4.8*stunSlump:0)
  -(isDead?s.headLift*.82*fall+2.2*settle:0)

 /**
  * Draws a smooth, convex-capped anatomical segment between (ax,ay) and (bx,by).
  * Uses quadratic Bezier end-caps extending OUTWARD along the segment tangent so
  * joints NEVER carve inward notches or expose background-colored slits.
  */
 const boneSeg=(
  ax:number,ay:number,bx:number,by:number,
  r1:number,r2:number,
  fill:string|CanvasGradient,
  strokeW=.72,
  blendTop=false
 )=>{
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1
  const tx=dx/len,ty=dy/len
  const nx=-ty,ny=tx
  const mx=(ax+bx)*.5,my=(ay+by)*.5
  const midR=(r1+r2)*.54
  // Outward convex tip control points (guaranteed convex regardless of angle)
  const capBX=bx+tx*r2*1.25,capBY=by+ty*r2*1.25
  const capAX=ax-tx*r1*.95,capAY=ay-ty*r1*.95
  const d=`M${ax+nx*r1} ${ay+ny*r1}Q${mx+nx*midR} ${my+ny*midR} ${bx+nx*r2} ${by+ny*r2}Q${capBX} ${capBY} ${bx-nx*r2} ${by-ny*r2}Q${mx-nx*midR} ${my-ny*midR} ${ax-nx*r1} ${ay-ny*r1}Q${capAX} ${capAY} ${ax+nx*r1} ${ay+ny*r1}Z`
  if(blendTop){
   path(c,d,fill,'',0)
   const sideEdge=`M${ax+nx*r1} ${ay+ny*r1}Q${mx+nx*midR} ${my+ny*midR} ${bx+nx*r2} ${by+ny*r2}Q${capBX} ${capBY} ${bx-nx*r2} ${by-ny*r2}Q${mx-nx*midR} ${my-ny*midR} ${ax-nx*r1} ${ay-ny*r1}`
   line(c,sideEdge,ink,strokeW)
  }else{
   path(c,d,fill,ink,strokeW)
  }
 }

 // 4 legs anchored cleanly under shoulder & hip sockets
 const drawLimb=(fore:boolean,lane:number)=>{
  const anchorX=fore?shoulderX:hipX
  const anchorZ=s.halfW*.78*lane
  const phaseOffset=fore?(lane>0?0:.5):(lane>0?.25:.75)
  const runOffset=fore?(lane>0?0:.14):(lane>0?.55:.69)
  const phase=(cycle+(run?runOffset:phaseOffset))%1
  const stance=run?.48:.64
  const stepReach=run?(wolf?11.5:8.5):(wolf?7.2:5.4)

  let stride=moving
   ?(phase<stance?mix(stepReach,-stepReach,phase/stance):mix(-stepReach,stepReach,ease((phase-stance)/(1-stance))))
   :(fore?lane*1.1:-lane*.9)
  let lift=moving&&phase>stance?Math.sin((phase-stance)/(1-stance)*Math.PI)*(run?(wolf?7.5:5.5):(wolf?4.2:3.0)):0

  // Species & action leg choreography
  if(attack){
   if(time<.30){
    // Coil/load
    stride=fore?-3.2*atkWind+lane*1.2:-4.5*atkWind-lane*1.0
    lift=fore?(wolf?2.5*atkWind:0):0
   }else if(time<.62){
    const p=Math.sin(atkStrike*Math.PI)
    if(fore){
     stride=(wolf?10.5:boar?5.2:6.5)*p+lane*2.0
     lift=(wolf?8.8:boar?2.4:3.2)*p
    }else{
     stride=-(wolf?8.2:5.5)*p-lane*1.2
     lift=(wolf?3.6:1.2)*p
    }
   }
  }else if(isHurt){
   stride=fore?(4.4*hurtCurve+lane*1.4):(-3.8*hurtCurve-lane*1.2)
   lift=fore?4.8*hurtCurve:0
  }else if(isStun){
   stride=fore?(lane*2.4+stunSway*1.1):(-lane*2.2-stunSway*.9)
   lift=0
  }

  // Socket sits inside lower flank/chest
  const socketH=s.legH+(fore?s.chestR*.34:s.rumpR*.42)
  const socket=proj(anchorX,socketH,anchorZ)

  let mid:{x:number,y:number,depth:number}
  let foot:{x:number,y:number,depth:number}

  if(isDead){
   // Articulated collapse: legs buckle, then splay/fold limp across the ground on the animal's side
   const splaySign=lane>0?1:-1
   const dirSpread=fore?(lane>0?11.5:5.2):(lane>0?-10.5:-4.8)
   const zSplay=anchorZ+splaySign*fall*(wolf?8.5:6.5)+fall*(frontal?faceSign*4.5:2.2)
   const footX=anchorX+mix(fore?lane*1.1:-lane*.9,dirSpread,settle)
   const kneeX=mix(anchorX,footX,.52)+(fore?2.2:-2.6)*fall
   const kneeH=mix(s.legH*.48,1.8,fall)
   const footH=mix(0,0.4,fall)
   mid=proj(kneeX,kneeH,mix(anchorZ,zSplay,.55))
   foot=proj(footX,footH,zSplay)
   // Push splayed limp legs slightly downward in screen-Y so they rest flat on ground plane
   mid.y+=fall*(lane>0?3.8:1.6)
   foot.y+=fall*(lane>0?5.2:2.4)
  }else{
   const midH=s.legH*.48+lift*.48-(isStun?1.8*stunSlump:0)
   const midOffset=fore
    ?(moving&&phase>stance?2.4:attack&&atkActive?3.2:isHurt?2.6:-.8)
    :(moving&&phase>stance?-1.8:attack&&atkActive?-3.6:-3.0)
   mid=proj(anchorX+stride*.45+midOffset,midH,anchorZ)
   foot=proj(anchorX+stride,lift,anchorZ)
  }

  const farLimb=socket.depth<0
  // Proper axis-aligned gradients (no broken y=0 grad call!)
  const upperGrad=c.createLinearGradient(socket.x,socket.y,mid.x,mid.y)
  if(farLimb){
   upperGrad.addColorStop(0,dark)
   upperGrad.addColorStop(1,'#2c211c')
  }else{
   upperGrad.addColorStop(0,light)
   upperGrad.addColorStop(.32,base)
   upperGrad.addColorStop(1,dark)
  }

  const lowerGrad=c.createLinearGradient(mid.x,mid.y,foot.x,foot.y)
  if(farLimb){
   lowerGrad.addColorStop(0,'#362923')
   lowerGrad.addColorStop(1,'#241b17')
  }else{
   lowerGrad.addColorStop(0,base)
   lowerGrad.addColorStop(.55,dark)
   lowerGrad.addColorStop(1,'#352721')
  }

  // Slight overlap vector extending upper bone past knee/elbow into lower leg for 100% seamless joint
  const ldx=foot.x-mid.x,ldy=foot.y-mid.y,llen=Math.hypot(ldx,ldy)||1
  const jointStartX=mid.x-ldx/llen*.9,jointStartY=mid.y-ldy/llen*.9

  groups.push({
   depth:socket.depth+(fore?.32:-.32)+(isDead&&lane>0?2.5:0),
   draw:()=>layer(c,(fore?'Pata dianteira ':'Pata traseira ')+(lane>0?'dir':'esq'),()=>{
    // Lower leg drawn first, anchored slightly above joint center so zero seam ever appears
    boneSeg(jointStartX,jointStartY,foot.x,foot.y-1.0,s.shinW*1.06,s.shinW*.88,lowerGrad,.68,false)
    // Upper muscle (shoulder/thigh) flowing smoothly over the knee/hock
    boneSeg(socket.x,socket.y,mid.x,mid.y,s.thighW*(fore?1.06:1.2),s.shinW*1.12,upperGrad,.64,true)
    // Subtle joint muscle blend dot (hides internal stroke seam cleanly)
    oval(c,mid.x,mid.y,s.shinW*.92,s.shinW*.82,farLimb?'#322620':base)
    // Soft painted fur highlight along lit leading edge of near limb
    if(!farLimb){
     line(c,`M${socket.x-faceSign*.7} ${socket.y+2.0}Q${(socket.x+mid.x)*.5-faceSign*.5} ${(socket.y+mid.y)*.5} ${mid.x-faceSign*.4} ${mid.y-.8}`,light+'62',.78)
    }
    // Paw or cloven hoof
    if(wolf){
     const pawDir=isDead?faceSign*1.2:cos*.9
     path(c,`M${foot.x-2.4+pawDir} ${foot.y-1.8}Q${foot.x+pawDir} ${foot.y-3.0} ${foot.x+2.6+pawDir} ${foot.y-1.2}L${foot.x+3.1+pawDir} ${foot.y+1.2}Q${foot.x+pawDir} ${foot.y+2.2} ${foot.x-2.5+pawDir} ${foot.y+1.1}Z`,farLimb?'#343331':'#4c4a46',ink,.68)
     for(const toe of [-.9,.9])line(c,`M${foot.x+toe+pawDir} ${foot.y-.3}v1.8`,'#242221',.58)
    }else{
     const hw=boar?2.45:2.25
     path(c,`M${foot.x-hw} ${foot.y-2.2}L${foot.x+hw} ${foot.y-2.2}L${foot.x+hw+.7} ${foot.y+1.1}Q${foot.x} ${foot.y+2.1} ${foot.x-hw-.7} ${foot.y+1.1}Z`,farLimb?'#2d2420':'#3e312b',ink,.72)
     line(c,`M${foot.x} ${foot.y-1.2}v2.7`,'#1d1613',.64)
     line(c,`M${foot.x-hw*.6} ${foot.y-1.5}h${hw*1.2}`,'#9a847466',.55)
    }
   },socket.x,socket.y),
  })
 }

 drawLimb(true,-1);drawLimb(true,1)
 drawLimb(false,-1);drawLimb(false,1)

 // Tail anchored cleanly to rump
 const tailRoot=proj(rumpX-s.rumpR*.72,rumpH+(wolf?1.2:2.2),0)
 groups.push({
  depth:tailRoot.depth+(backView?2.2:-.8),
  draw:()=>layer(c,'Cauda',()=>{
   c.save()
   c.translate(tailRoot.x,tailRoot.y)
   const wag=isDead?0:isHurt?-4.5*hurtCurve:isStun?stunSway*2.0:Math.sin(cycle*Math.PI*2)*(moving?2.8:1.4)
   const tx=-cos*1.0
   if(wolf){
    const limpY=isDead?12*fall:isHurt?4:isStun?10:attack&&atkActive?-3:8
    const tipX=tx*(isDead?14:17.5)+sin*2.5,tipY=limpY+wag*.55
    const midX=tx*9.2+sin*1.2,midY=limpY*.38+wag*.28
    const tailD=`M${-tx*2} -2Q${midX-2} ${midY-4.2} ${tipX} ${tipY}Q${midX+4} ${midY+6.8} ${-tx*1} 3.6Z`
    const tailGrad=c.createLinearGradient(0,-2,tipX,tipY)
    tailGrad.addColorStop(0,base)
    tailGrad.addColorStop(.55,light)
    tailGrad.addColorStop(1,dark)
    path(c,tailD,tailGrad,ink,.92)
    path(c,`M${mix(midX,tipX,.45)} ${mix(midY,tipY,.45)}Q${tipX} ${tipY} ${mix(midX,tipX,.6)+1.8} ${mix(midY,tipY,.6)+3.4}Z`,light+'cc','',0)
    line(c,`M${tx*2} 0Q${midX} ${midY} ${tipX*.82} ${tipY*.82}`,dark+'80',.8)
   }else if(pig){
    c.scale(faceSign,1)
    if(isDead){
     line(c,`M0 0Q-5 2 -9 5`,ink,2.0)
     line(c,`M0 0Q-5 2 -9 5`,base,1.1)
    }else{
     path(c,`M1 -1Q-5 -5 -8 -1Q-9 3 -5 3Q-2 3 -3 0Q-5 -2 -9 ${1+wag*.35}`,'none',ink,2.1)
     path(c,`M1 -1Q-5 -5 -8 -1Q-9 3 -5 3Q-2 3 -3 0Q-5 -2 -9 ${1+wag*.35}`,'none',base,1.15)
    }
   }else{
    const tipX=tx*(isDead?8.5:10.5),tipY=(isDead?9:5.5)+wag*.4
    line(c,`M0 0Q${tx*6} ${1.5+wag*.2} ${tipX} ${tipY}`,ink,1.8)
    path(c,`M${tipX-1} ${tipY-1}Q${tipX+tx*4} ${tipY+2} ${tipX+tx*2} ${tipY+5}Q${tipX-tx*1} ${tipY+3} ${tipX-1} ${tipY-1}Z`,dark,ink,.7)
   }
   c.restore()
  },tailRoot.x,tailRoot.y),
 })

 // Continuous 3D-projected Torso
 const pRump=proj(rumpX,rumpH,0)
 const pMid=proj(midX,(spineH+rumpH)*.5,0)
 const pChest=proj(chestX,spineH,0)
 const pNeck=proj(neckBaseX,neckBaseH,0)
 const pHead=proj(headX,headH,0)

 // On sideways death collapse, torso settles horizontally onto its flank (broader silhouette, zero vertical pancake!)
 if(isDead){
  pRump.y+=fall*1.4
  pMid.y+=fall*2.2
  pChest.y+=fall*1.8
  pNeck.y+=fall*2.2
  pHead.y+=fall*3.6
  pHead.x+=faceSign*fall*1.8
 }

 groups.push({
  depth:pMid.depth,
  draw:()=>layer(c,'Dorso e flanco',()=>{
   // On death, body rolls slightly onto its side exposing fuller flank depth
   const sideRollExpand=1+fall*.08
   const rR=s.rumpR*(frontal?1.02:.96)*sideRollExpand
   const rC=s.chestR*(frontal?1.02:.98)*sideRollExpand
   const dx=pChest.x-pRump.x,dy=pChest.y-pRump.y
   const dist=Math.hypot(dx,dy)

   let torsoPath:string
   if(frontal||dist<4.5){
    // Symmetric frontal / rear torso silhouette (prevents side-tuck dent in N/S views!)
    const cx=(pRump.x+pChest.x)*.5,cy=(pRump.y+pChest.y)*.5
    const rx=Math.max(rR,rC)*(wolf?.92:1.05)
    const ry=Math.max(rR,rC)*(wolf?.96:.98)*(1+fall*.06)
    const topY=cy-ry*1.02,botY=cy+ry*.94
    torsoPath=`M${cx-rx} ${cy}C${cx-rx} ${topY} ${cx+rx} ${topY} ${cx+rx} ${cy}C${cx+rx} ${botY} ${cx-rx} ${botY} ${cx-rx} ${cy}Z`
   }else{
    let ux=-dy/dist,uy=dx/dist
    if(uy>0){ux=-ux;uy=-uy}
    const rTopX=pRump.x+ux*rR,rTopY=pRump.y+uy*rR
    const rBotX=pRump.x-ux*rR*.88,rBotY=pRump.y-uy*rR*.88
    const cTopX=pChest.x+ux*rC*(boar?1.14:1.0),cTopY=pChest.y+uy*rC*(boar?1.14:1.0)
    const cBotX=pChest.x-ux*rC*.92,cBotY=pChest.y-uy*rC*.92
    const tailEndX=pRump.x-(dx/dist)*rR*.95,tailEndY=pRump.y-(dy/dist)*rR*.95
    const frontEndX=pChest.x+(dx/dist)*rC*.95,frontEndY=pChest.y+(dy/dist)*rC*.95

    // Scale dorsal arch & waist tuck smoothly by sideMag so 3/4 views stay crisp
    const sideWeight=clamp((sideMag-.25)/.75,0,1)
    const waistLift=(wolf?3.6:boar?1.1:-1.7)*sideWeight*(1-fall*.45)
    const backArch=(boar?-2.6:pig?-1.7:0.7)*sideWeight
    const midTopX=(rTopX+cTopX)*.5+ux*backArch,midTopY=(rTopY+cTopY)*.5+uy*backArch
    const midBotX=(rBotX+cBotX)*.5+ux*waistLift,midBotY=(rBotY+cBotY)*.5+uy*waistLift

    torsoPath=`M${tailEndX} ${tailEndY}Q${pRump.x+ux*rR*.95-(dx/dist)*rR*.35} ${pRump.y+uy*rR*.95-(dy/dist)*rR*.35} ${rTopX} ${rTopY}Q${midTopX} ${midTopY} ${cTopX} ${cTopY}Q${pChest.x+ux*rC*.85+(dx/dist)*rC*.4} ${pChest.y+uy*rC*.85+(dy/dist)*rC*.4} ${frontEndX} ${frontEndY}Q${pChest.x-ux*rC*.8+(dx/dist)*rC*.4} ${pChest.y-uy*rC*.8+(dy/dist)*rC*.4} ${cBotX} ${cBotY}Q${midBotX} ${midBotY} ${rBotX} ${rBotY}Q${pRump.x-ux*rR*.85-(dx/dist)*rR*.35} ${pRump.y-uy*rR*.85-(dy/dist)*rR*.35} ${tailEndX} ${tailEndY}Z`
   }

   const minX=Math.min(pRump.x,pChest.x)-rC,maxX=Math.max(pRump.x,pChest.x)+rC
   const minY=Math.min(pRump.y,pChest.y)-rC,maxY=Math.max(pRump.y,pChest.y)+rC
   const bodyGrad=c.createLinearGradient(minX,minY,minX+6,maxY)
   bodyGrad.addColorStop(0,light)
   bodyGrad.addColorStop(.50,base)
   bodyGrad.addColorStop(1,dark)
   path(c,torsoPath,bodyGrad,ink,1.12)

   // Clipped painterly anatomical shading, coat texture & spots
   c.save()
   c.clip(new Path2D(torsoPath))
   // Belly ambient occlusion
   path(c,`M${minX-6} ${(minY+maxY)*.5+2}Q${pMid.x} ${maxY-2.5} ${maxX+6} ${(minY+maxY)*.5+1}L${maxX+6} ${maxY+10}L${minX-6} ${maxY+10}Z`,dark+'8a','',0)
   // Dorsal sunlight rim
   path(c,`M${minX-4} ${minY-2}Q${pMid.x} ${minY+5} ${maxX+4} ${minY}L${maxX+4} ${minY+6.2}Q${pMid.x} ${minY+10.5} ${minX-4} ${minY+5.2}Z`,light+'a4','',0)
   // Shoulder & ribcage subtle sculpting
   oval(c,pChest.x,pChest.y-1,rC*.64,rC*.54,light+'42')
   oval(c,pRump.x,pRump.y+1,rR*.58,rR*.48,dark+'30')
   if(pig){
    // Warm belly blush & subtle farm spots
    oval(c,pMid.x,maxY-3,rC*.95,rC*.45,'#f3b8a645')
    if(seed%3===2){
     oval(c,pRump.x+2,pRump.y-3,6.5,4.8,'#9d6a5a75')
     oval(c,pChest.x-2,pChest.y-2,4.2,3.4,'#9d6a5a55')
    }
   }
   if(boar||wolf){
    const count=wolf?20:22
    for(let i=0;i<count;i++){
     const u=(i+.5)/count
     const fx=mix(pRump.x,pChest.x,u)+((i*7)%5-2)*1.7
     const fy=mix(pRump.y,pChest.y,u)-rC*.58+((i*11)%7)*1.75
     const dirX=-faceSign*(wolf?3.8:2.9),dirY=wolf?2.1:1.9
     line(c,`M${fx} ${fy}q${dirX*.5} ${dirY*.3} ${dirX} ${dirY}`,i%3===0?light+'98':dark+'82',wolf?.75:.85)
    }
   }
   if(wolf){
    // Silvery saddle-mantle along spine + pale chest ruff
    path(c,`M${pRump.x-4} ${pRump.y-rR*.7}Q${pMid.x} ${pMid.y-rC*.55} ${pChest.x+4} ${pChest.y-rC*.65}Q${pMid.x} ${pMid.y+1} ${pRump.x-4} ${pRump.y-rR*.1}Z`,'#4f52503c','',0)
    oval(c,pChest.x+cos*2.2,pChest.y+2.5,rC*.66,rC*.58,light+'72')
   }
   if(boar){
    // Coarse muscular shoulder shield highlight
    oval(c,pChest.x,pChest.y-2,rC*.52,rC*.46,light+'32')
   }
   c.restore()

   // Boar dorsal bristle crest (spiky mane along spine, only on non-frontal views)
   if(boar&&!frontal&&dist>4.5){
    const steps=7
    for(let i=0;i<steps;i++){
     const u=.18+i*.115
     const bx=mix(pRump.x,pChest.x,u)
     const by=mix(pRump.y,pChest.y,u)-mix(rR,rC,u)*.94
     path(c,`M${bx-2.5} ${by+2.2}L${bx-faceSign*1.4} ${by-4.2-(i%2)*1.7}L${bx+2.4} ${by+1.6}Z`,dark,ink,.56)
    }
   }
  },pMid.x,pMid.y),
 })

 // Muscular Neck bridge connecting thorax seamlessly to skull
 const neckDepth=backView?Math.min(pMid.depth-.5,(pNeck.depth+pHead.depth)*.5):(pNeck.depth+pHead.depth)*.5
 groups.push({
  depth:neckDepth,
  draw:()=>layer(c,'Pescoço',()=>{
   const nR1=wolf?5.8:boar?7.6:7.0
   const nR2=wolf?4.6:boar?6.0:5.7
   const nx0=pChest.x+(pNeck.x-pChest.x)*.32,ny0=pChest.y-.8
   const nx1=pHead.x,ny1=pHead.y+1.4
   const neckGrad=c.createLinearGradient(nx0,ny0-nR1,nx1,ny1+nR2)
   neckGrad.addColorStop(0,light)
   neckGrad.addColorStop(.52,base)
   neckGrad.addColorStop(1,dark)
   boneSeg(nx0,ny0,nx1,ny1,nR1,nR2,neckGrad,.72,true)
   if(wolf&&!backView){
    const rx=(pNeck.x+pHead.x)*.5,ry=(pNeck.y+pHead.y)*.5+2.6
    const ruffGrad=c.createLinearGradient(rx-5,ry-2,rx+5,ry+5)
    ruffGrad.addColorStop(0,light)
    ruffGrad.addColorStop(1,base)
    path(c,`M${rx-5.4} ${ry-1.6}L${rx-2.8} ${ry+4.8}L${rx-.2} ${ry+2.4}L${rx+2.6} ${ry+5.2}L${rx+5.2} ${ry-1.2}Z`,ruffGrad,ink,.45)
   }
  },pNeck.x,pNeck.y),
 })

 // Detailed Expressive Head (skull, ears, snout/muzzle, eyes, tusks/fangs, action expressions)
 const headDepth=backView?(frontal?pMid.depth-.65:pHead.depth+.2):pHead.depth+.65
 groups.push({
  depth:headDepth,
  draw:()=>layer(c,'Cabeça, focinho e orelhas',()=>{
   c.save()
   c.translate(pHead.x,pHead.y)
   // Head tilt on actions (hurt jerks up, stun sways, dead rests tilted on ground, attack pitches into strike)
   const headTilt=isHurt?-.26*hurtCurve
    :isStun?.18*stunSlump+stunSway*.16
    :isDead?.22*fall
    :attack&&atkActive?(wolf?.10:boar?.24:.18)
    :0
   const headScale=wolf?1.02:boar?1.05:.99
   c.scale(faceSign*headScale,headScale)
   c.rotate(headTilt)

   const headGrad=c.createLinearGradient(-8,-9,12,8)
   headGrad.addColorStop(0,light)
   headGrad.addColorStop(.55,base)
   headGrad.addColorStop(1,dark)

   // Dynamic ear droop/pinning for hurt, stun, dead & attack
   const earPin=isHurt?-.52*hurtCurve:isStun?.36*stunSlump:isDead?.62*fall:attack&&atkActive?(wolf?-.38:0):0
   const drawEar=(x:number,y:number,flip:number)=>{
    c.save()
    c.translate(x,y)
    c.rotate(earPin*(flip<0?-1:1))
    if(wolf){
     path(c,`M-3.2 0L${flip*2.2} -11.8L3.8 -1.5Z`,headGrad,ink,.85)
     if(!backView)path(c,`M-1.6 -1L${flip*1.4} -8.8L2.0 -1.8Z`,'#5b4d46','',0)
    }else if(boar){
     path(c,`M-3.2 0Q${flip*4.2} -9.5 ${flip*1.2} -9.0Q4.2 -7.0 3.0 0Z`,headGrad,ink,.82)
     if(!backView)path(c,`M-1.5 -1Q${flip*2} -6.5 1.8 -1.5Z`,dark+'cc','',0)
    }else{
     path(c,`M-3.5 0Q${flip*6.2} -9.5 ${flip*4.2} -3.2Q3.8 -1.0 2.6 1Z`,headGrad,ink,.82)
     if(!backView)path(c,`M-1.6 -1Q${flip*3.5} -6.2 ${flip*2.2} -2.5Z`,'#c97e75','',0)
    }
    c.restore()
   }

   // Far ear first
   if(frontal){
    drawEar(-5.8,-4.5,-1);drawEar(5.8,-4.5,1)
   }else{
    drawEar(1.2,-5.8,.4)
   }

   // Cranium
   const skullD=frontal
    ?(wolf?'M-7.5 -4.5Q-6.5 -9.5 0 -9.8Q6.5 -9.5 7.5 -4.5L6.2 2.5L0 6.8L-6.2 2.5Z'
     :boar?'M-8.2 -4.5Q0 -11.2 8.2 -4.5L8.6 2.5Q6.2 7.5 0 8.0Q-6.2 7.5 -8.6 2.5Z'
     :'M-8.5 -4.0Q0 -10.2 8.5 -4.0L8.8 2.8Q6.5 7.8 0 8.2Q-6.5 7.8 -8.8 2.8Z')
    :(wolf?'M-8.2 1.2Q-7.8 -6.8 -1.5 -8.8Q4.2 -9.4 7.8 -4.5L16.2 -1.2L15.4 2.8L9.0 4.8L1.8 6.4Q-5.5 6.0 -8.2 1.2Z'
     :boar?'M-8.6 1.5Q-8.2 -8.2 1.0 -8.6Q6.5 -8.4 9.6 -2.5L15.4 1.5L14.0 6.4L5.5 7.4Q-4.5 7.2 -8.6 1.5Z'
     :'M-8.6 1.2Q-8.0 -7.6 0 -7.8Q6.4 -7.8 9.0 -1.5L13.6 1.6L12.6 6.2Q3.5 8.4 -5.5 5.4Z')
   path(c,skullD,headGrad,ink,1.06)

   // Near ear on side/3-4 views
   if(!frontal)drawEar(-3.6,-5.2,-.85)

   // Pure rear view details
   if(frontal&&backView){
    line(c,'M-4.5 -3.5Q0 -7.5 4.5 -3.5',light+'90',.9)
    line(c,'M-5.5 .5Q0 -2.5 5.5 .5',dark+'70',.8)
    c.restore()
    return
   }

   // Cheek / brow lighting & wolf facial mask
   if(!frontal){
    path(c,wolf?'M-4 -6Q2 -8 7 -3.5L2 -1.5Z':'M-4 -5.5Q2 -7.5 7 -2L1 -1Z',light+'6a','',0)
    if(wolf)path(c,'M-3.5 -3.5Q2 -5.5 7.5 -2.2L5.5 .4Q1 -.8 -3.5 .2Z','#4e514f50','',0)
    path(c,'M-5 3Q1 6.5 8 4.8L5 6.8Q-2 7.2 -6 4.2Z',dark+'66','',0)
   }

   // Muzzle / Snout
   const snoutX=frontal?0:(wolf?14.8:boar?13.4:12.2)
   if(wolf){
    const muzGrad=c.createLinearGradient(2,-3,15,4)
    muzGrad.addColorStop(0,'#eee7da')
    muzGrad.addColorStop(.55,light)
    muzGrad.addColorStop(1,base)
    const muzD=frontal?'M-4.5 .5Q0 -1.8 4.5 .5L3.8 6.2L0 8.5L-3.8 6.2Z':'M3.5 -2.2Q9.4 -3.6 16.0 -1.0L15.2 2.8Q9.5 5.0 3.2 3.2Z'
    path(c,muzD,muzGrad,ink,.72)
    // Nose leather + specular sheen
    path(c,`M${snoutX-2.3} ${frontal?1.6:-1.0}Q${snoutX} ${frontal?.3:-2.2} ${snoutX+2.3} ${frontal?1.6:-1.0}L${snoutX+1.4} ${frontal?3.8:1.1}Q${snoutX} ${frontal?4.6:1.7} ${snoutX-1.4} ${frontal?3.8:1.1}Z`,'#262324',ink,.5)
    oval(c,snoutX-.4,frontal?1.5:-1.0,.8,.45,'#878382')
   }else{
    const sy=frontal?3.6:3.5
    const rx=boar?4.3:4.8,ry=boar?3.1:3.5
    oval(c,snoutX,sy+.4,rx+.5,ry+.4,dark)
    path(c,`M${snoutX-rx} ${sy}A${rx} ${ry} 0 1 0 ${snoutX+rx} ${sy}A${rx} ${ry} 0 1 0 ${snoutX-rx} ${sy}Z`,pig?'#e1a295':'#aa8a72',ink,.78)
    oval(c,snoutX-.6,sy-.9,rx*.55,ry*.32,'#f9d8ca72')
    for(const nx of [-1.6,1.6])oval(c,snoutX+nx,sy+.2,.85,1.15,'#4c2f2c')
    // Boar curved ivory tusks emerging from lower jaw
    if(boar){
     for(const tx of frontal?[-4.6,4.6]:[-3.6,1.8]){
      const dirT=frontal?(tx<0?-1:1):1
      path(c,`M${snoutX+tx} ${sy+2.2}Q${snoutX+tx+dirT*4.0} ${sy+1.4} ${snoutX+tx+dirT*4.5} ${sy-3.2}Q${snoutX+tx+dirT*1.8} ${sy+.2} ${snoutX+tx-dirT*.5} ${sy+1.1}Z`,'#f6ead0','#65503a',.58)
     }
    }
   }

   // Expressive Eyes adapting to dead / hurt / stun / attack / normal
   const eyeXs=frontal?[-4.4,4.4]:[wolf?3.6:3.0]
   const eyeY=frontal?-2.0:(wolf?-2.6:-2.0)
   for(const ex of eyeXs){
    if(isDead&&fall>.45){
     // Closed curved lifeless eyelid
     line(c,`M${ex-2.0} ${eyeY-.2}Q${ex} ${eyeY+1.4} ${ex+2.0} ${eyeY-.2}`,ink,1.15)
    }else if(isHurt){
     // Wincing squeezed shut eye (> <)
     line(c,`M${ex-2.0} ${eyeY-1.1}L${ex+.4} ${eyeY}L${ex-1.8} ${eyeY+1.1}`,ink,1.15)
     line(c,`M${ex-2.2} ${eyeY-2.1}Q${ex} ${eyeY-1.1} ${ex+2.1} ${eyeY-2.2}`,dark,1.0)
    }else if(isStun){
     // Dazed half-lidded eye
     oval(c,ex,eyeY,1.6,1.15,'#efe6d2')
     oval(c,ex+stunSway*.4,eyeY+.25,.7,.7,'#261e1a')
     path(c,`M${ex-2.0} ${eyeY-1.4}h4.0v1.4h-4.0Z`,base,'',0)
     line(c,`M${ex-2.0} ${eyeY-.1}h4.0`,ink,.9)
    }else{
     const fierce=attack&&atkActive
     line(c,`M${ex-2.1} ${eyeY-(fierce?1.1:1.6)}Q${ex} ${eyeY-(fierce?1.6:2.7)} ${ex+2.1} ${eyeY-(fierce?2.2:1.2)}`,dark,1.15)
     oval(c,ex,eyeY,1.7,fierce?1.05:1.28,wolf?'#e3ae4b':'#f5ead8')
     oval(c,ex+.25,eyeY,.95,fierce?.85:1.0,'#241d1a')
     oval(c,ex+.55,eyeY-.35,.38,.35,'#fff9eb')
    }
   }

   // Open snarling / yelping / slack jaw
   if(attack&&atkActive){
    path(c,`M${snoutX-6.2} ${frontal?6.0:3.4}Q${snoutX-.8} ${frontal?8.6:5.6} ${snoutX+2.2} ${frontal?6.0:3.2}Q${snoutX-2} ${frontal?11.2:8.8} ${snoutX-6.2} ${frontal?6.0:3.4}Z`,'#5e2423',ink,.62)
    if(wolf){
     path(c,`M${snoutX-3.0} ${frontal?6.6:4.0}l.9 2.6 1.0 -2.4Z`,'#f7efda','',0)
     path(c,`M${snoutX-.4} ${frontal?6.6:3.9}l.8 2.3 .9 -2.1Z`,'#f7efda','',0)
     path(c,`M${snoutX-2.0} ${frontal?9.5:7.1}l.7 -1.8 .8 1.7Z`,'#f7efda','',0)
    }
   }else if(isHurt&&hurtCurve>.25){
    // Yelping open mouth on hit
    path(c,`M${snoutX-5.2} ${frontal?5.8:3.6}Q${snoutX-1.5} ${frontal?8.4:6.2} ${snoutX+1.4} ${frontal?5.8:3.6}Q${snoutX-1.8} ${frontal?9.6:7.4} ${snoutX-5.2} ${frontal?5.8:3.6}Z`,'#6b2c2a',ink,.55)
   }else if(isDead&&fall>.65){
    // Slack mouth with tiny muted tongue tip tucked inside jaw
    path(c,`M${snoutX-4.2} ${frontal?5.6:3.8}Q${snoutX-1.4} ${frontal?7.5:5.3} ${snoutX+.6} ${frontal?5.6:3.8}Z`,'#4d2624',ink,.45)
    oval(c,snoutX-2.0,frontal?6.7:4.6,1.15,.65,'#b96d68')
   }
   c.restore()
  },pHead.x,pHead.y),
 })

 // Dynamic ground shadow + painted combat/status accents
 c.save()
 const scale=1+(Math.abs(seed)%4)*.035
 c.scale(scale,scale)

 // Dynamic directional ground contact shadow (adapts to facing, lunge, leap & death collapse)
 layer(c,'Sombra no chão',()=>{
  const shX=(pRump.x+pChest.x)*.5+(isDead?faceSign*2.2:lunge*.28)
  const shY=isDead?5.5:2.2
  const baseRx=frontal?(wolf?11.5:13.2):(wolf?20.5:boar?18.5:16.8)
  const baseRy=frontal?(wolf?7.5:8.2):(wolf?7.8:8.6)
  const jumpShrink=attack&&atkActive&&wolf?.86:1
  const rx=baseRx*(isDead?1.14:jumpShrink)
  const ry=baseRy*(isDead?1.24:jumpShrink)
  oval(c,shX,shY,rx,ry,isDead?'#261e1762':'#28211a4a')
  oval(c,shX,shY,rx*.65,ry*.58,isDead?'#1e171142':'#1f19132e')
 },0,0)

 groups.sort((a,b)=>a.depth-b.depth)
 for(const group of groups)group.draw()

 // Painted visual cues for Attack lunge, Hurt shock & Stun stars (drawn over actor)
 if(attack&&atkActive&&!frontal){
  layer(c,'Rastro de bote',()=>{
   const sx=pHead.x+faceSign*(wolf?13:11),sy=pHead.y+(wolf?1:4)
   const col=wolf?'#f4ebd2b0':'#e9d29ca0'
   line(c,`M${sx-faceSign*5} ${sy-7}Q${sx+faceSign*5} ${sy} ${sx-faceSign*3} ${sy+7}`,col,wolf?1.8:1.5)
   line(c,`M${sx-faceSign*8} ${sy-4}Q${sx+faceSign*1} ${sy+1} ${sx-faceSign*6} ${sy+6}`,'#ffffff80',1.0)
  },pHead.x,pHead.y)
 }
 if(isHurt&&hurtCurve>.2){
  layer(c,'Linhas de impacto',()=>{
   const hx=pHead.x-faceSign*4,hy=pHead.y-10
   for(const [dx,dy] of [[-5,-4],[0,-6],[5,-3]]){
    line(c,`M${hx+dx} ${hy+dy}l${dx*.7} ${dy*.7}`,'#fff0c8c8',1.35)
   }
  },pHead.x,pHead.y)
 }
 if(isStun){
  layer(c,'Estrelas de atordoamento',()=>{
   const ox=pHead.x,oy=pHead.y-14
   const orbit=time*Math.PI*2
   // Subtle dashed golden orbit ring (stroke-only, never filled!)
   line(c,`M${ox-10} ${oy}Q${ox} ${oy-4.4} ${ox+10} ${oy}`,'#f2d88585',.9)
   line(c,`M${ox-9} ${oy+.5}Q${ox} ${oy+3.8} ${ox+9} ${oy+.5}`,'#f2d88548',.75)
   for(let i=0;i<3;i++){
    const a=orbit+i*(Math.PI*2/3)
    const sx=ox+Math.cos(a)*10.5,sy=oy+Math.sin(a)*3.4
    const sz=2.2+Math.sin(a)*.55
    path(c,`M${sx} ${sy-sz}L${sx+sz*.35} ${sy-sz*.35}L${sx+sz} ${sy}L${sx+sz*.35} ${sy+sz*.35}L${sx} ${sy+sz}L${sx-sz*.35} ${sy+sz*.35}L${sx-sz} ${sy}L${sx-sz*.35} ${sy-sz*.35}Z`,'#ffe27d','#6e4d1c',.5)
   }
  },pHead.x,pHead.y)
 }

 c.restore()
}
