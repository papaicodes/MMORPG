import {grad,line,oval,path,type Pen} from '../art'
import type {Action} from '../actors'
import {layer} from './layers'

export const herdColors={
 pig:['#f4cfb4','#cf8e7b','#85554a'],
 boar:['#bfa074','#7a593f','#3e2f26'],
 wolf:['#cec4b2','#858077','#3f4342'],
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
 pig:{bodyLen:18,halfW:6.8,legH:11.5,chestR:9.6,rumpR:10.4,neckLen:4.5,headLift:1.5,thighW:3.3,shinW:2.1},
 boar:{bodyLen:20,halfW:7.2,legH:13.5,chestR:11.8,rumpR:9.4,neckLen:5.2,headLift:1.0,thighW:3.6,shinW:2.2},
 wolf:{bodyLen:23,halfW:5.8,legH:18.5,chestR:9.2,rumpR:7.6,neckLen:7.2,headLift:6.2,thighW:3.1,shinW:1.75},
}

const ease=(t:number)=>t*t*(3-2*t)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

/**
 * Quadruped renderer with true 3D skeletal projection:
 * shoulders anchor beneath the thorax (well behind the head/ears),
 * hips anchor at the rump, and torso/neck/head connect continuously across all 8 views.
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

 const time=Math.max(0,Math.min(1,frame/7))
 const cycle=((frame%8)+8)%8/8
 const moving=action==='walk'||action==='run'
 const run=action==='run'
 const attack=['slash','heavy','charge','diagonal'].includes(action)
 const hurt=action==='hurt'||action==='stun'
 const fall=action==='dead'?ease(Math.min(1,time*1.45)):0

 const lunge=attack
  ?(time<.32?mix(0,-5.5,ease(time/.32))
   :time<.56?mix(-5.5,9.5,ease((time-.32)/.24))
   :mix(9.5,0,ease((time-.56)/.44)))
  :hurt?-4.5*Math.sin(time*Math.PI):0

 // Smooth C-infinity bob & breathing (no sharp abs-cos kinks)
 const bob=moving
  ?((1-Math.cos(cycle*Math.PI*4))*.5)*(run?2.1:.85)
  :Math.sin(cycle*Math.PI*2)*.42
 const pitch=attack?(time>.3&&time<.65?.12:-.08):moving&&run?Math.sin(cycle*Math.PI*2)*.07:0

 // World 3D -> isometric 2D projection (x: forward, h: up, z: lateral right)
 const proj=(x:number,h:number,z=0)=>{
  const px=x+lunge
  const ph=h+bob+(x*pitch)
  const depth=px*sin+z*cos
  return {x:px*cos-z*sin,y:-ph+depth*.26,depth}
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
 const headX=neckBaseX+s.neckLen
 const headH=neckBaseH+s.headLift-(attack&&time>.32&&time<.65?2.0:0)

 // Helper to draw tapered anatomical limb segment (optionally open-top so upper limbs blend organically into torso coat)
 const boneSeg=(ax:number,ay:number,bx:number,by:number,r1:number,r2:number,fill:string|CanvasGradient,strokeW=.75,blendTop=false)=>{
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1
  const nx=-dy/len,ny=dx/len
  const mx=(ax+bx)*.5,my=(ay+by)*.5
  const d=`M${ax+nx*r1} ${ay+ny*r1}Q${mx+nx*(r1+r2)*.55} ${my+ny*(r1+r2)*.55} ${bx+nx*r2} ${by+ny*r2}A${r2} ${r2} 0 0 1 ${bx-nx*r2} ${by-ny*r2}Q${mx-nx*(r1+r2)*.55} ${my-ny*(r1+r2)*.55} ${ax-nx*r1} ${ay-ny*r1}Z`
  if(blendTop){
   path(c,d,fill,'',0)
   const sideEdge=`M${ax+nx*r1} ${ay+ny*r1}Q${mx+nx*(r1+r2)*.55} ${my+ny*(r1+r2)*.55} ${bx+nx*r2} ${by+ny*r2}M${bx-nx*r2} ${by-ny*r2}Q${mx-nx*(r1+r2)*.55} ${my-ny*(r1+r2)*.55} ${ax-nx*r1} ${ay-ny*r1}`
   line(c,sideEdge,ink,strokeW)
  }else{
   path(c,d,fill,ink,strokeW)
  }
 }

 // 4 legs properly anchored under shoulder & hip sockets
 const drawLimb=(fore:boolean,lane:number)=>{
  const anchorX=fore?shoulderX:hipX
  const anchorZ=s.halfW*.78*lane
  // Natural quadruped gait phase (diagonal pair trot / bound run)
  const phaseOffset=fore?(lane>0?0:.5):(lane>0?.25:.75)
  const runOffset=fore?(lane>0?0:.14):(lane>0?.55:.69)
  const phase=(cycle+(run?runOffset:phaseOffset))%1
  const stance=run?.48:.64
  const stepReach=run?(wolf?11.5:8.5):(wolf?7.2:5.4)
  const stride=moving
   ?(phase<stance?mix(stepReach,-stepReach,phase/stance):mix(-stepReach,stepReach,ease((phase-stance)/(1-stance))))
   :(fore?lane*1.1:-lane*.9)
  const lift=moving&&phase>stance?Math.sin((phase-stance)/(1-stance)*Math.PI)*(run?(wolf?7.5:5.5):(wolf?4.2:3.0)):0

  // Socket sits inside lower flank/chest — NEVER near the head/ears
  const socketH=s.legH+(fore?s.chestR*.34:s.rumpR*.42)
  const socket=proj(anchorX,socketH,anchorZ)

  // Mid-joint (elbow/knee for fore, hock for hind) with proper anatomical bend
  const midH=s.legH*.48+lift*.48
  const midOffset=(fore?(moving&&phase>stance?2.4:-.8):(moving&&phase>stance?-1.8:-3.0))
  const mid=proj(anchorX+stride*.45+midOffset,midH,anchorZ)

  // Ground foot/hoof
  const footX=anchorX+stride+(fore?-4:5)*fall
  const foot=proj(footX,lift+fall*3.5,anchorZ)

  const farLimb=socket.depth<0
  const upperGrad=c.createLinearGradient(socket.x,socket.y,mid.x,mid.y)
  if(farLimb){
   upperGrad.addColorStop(0,dark)
   upperGrad.addColorStop(1,'#2d221d')
  }else{
   upperGrad.addColorStop(0,base)
   upperGrad.addColorStop(.68,base)
   upperGrad.addColorStop(1,dark)
  }
  const lowerFill=farLimb?'#312520':grad(c,mid.x-3,mid.x+3,6,base,dark)

  groups.push({
   depth:socket.depth+(fore?.3:-.3),
   draw:()=>layer(c,(fore?'Pata dianteira ':'Pata traseira ')+(lane>0?'dir':'esq'),()=>{
    // Lower leg (forearm/cannon) drawn first so upper muscle flows smoothly into the joint
    boneSeg(mid.x,mid.y,foot.x,foot.y-1.2,s.shinW*1.04,s.shinW*.88,lowerFill,.66,false)
    // Upper muscle (shoulder/thigh) blended organically into torso coat without hard mechanical cap
    boneSeg(socket.x,socket.y,mid.x,mid.y,s.thighW*(fore?1.04:1.18),s.shinW*1.12,upperGrad,.62,true)
    // Soft painted fur highlight along front edge of near limb
    if(!farLimb){
     line(c,`M${socket.x-faceSign*.8} ${socket.y+2.2}Q${(socket.x+mid.x)*.5-faceSign*.6} ${(socket.y+mid.y)*.5} ${mid.x-faceSign*.5} ${mid.y-1}`,light+'52',.75)
    }
    // Paw or cloven hoof
    if(wolf){
     const pawDir=cos*.9
     path(c,`M${foot.x-2.4+pawDir} ${foot.y-1.8}Q${foot.x+pawDir} ${foot.y-3.0} ${foot.x+2.6+pawDir} ${foot.y-1.2}L${foot.x+3.1+pawDir} ${foot.y+1.2}Q${foot.x+pawDir} ${foot.y+2.2} ${foot.x-2.5+pawDir} ${foot.y+1.1}Z`,'#484744',ink,.68)
     for(const toe of [-.9,.9])line(c,`M${foot.x+toe+pawDir} ${foot.y-.3}v1.8`,'#252322',.58)
    }else{
     const hw=boar?2.4:2.2
     path(c,`M${foot.x-hw} ${foot.y-2.2}L${foot.x+hw} ${foot.y-2.2}L${foot.x+hw+0.7} ${foot.y+1.1}Q${foot.x} ${foot.y+2.1} ${foot.x-hw-0.7} ${foot.y+1.1}Z`,'#3d312c',ink,.7)
     line(c,`M${foot.x} ${foot.y-1.2}v2.7`,'#1f1815',.62)
     line(c,`M${foot.x-hw*.6} ${foot.y-1.6}h${hw*1.2}`,'#8f7a6d66',.55)
    }
   },socket.x,socket.y),
  })
 }

 drawLimb(true,-1);drawLimb(true,1)
 drawLimb(false,-1);drawLimb(false,1)

 // Tail anchored cleanly to rump
 const tailRoot=proj(rumpX-s.rumpR*.72,rumpH+(wolf?1.2:2.2),0)
 groups.push({
  depth:tailRoot.depth-.8,
  draw:()=>layer(c,'Cauda',()=>{
   c.save()
   c.translate(tailRoot.x,tailRoot.y)
   const wag=Math.sin(cycle*Math.PI*2)*(moving?2.6:1.4)
   const tx=-cos*1.0
   if(wolf){
    // Bushy wolf tail sweeping naturally from rump
    const tipX=tx*17+sin*3,tipY=9+wag*.6
    const midX=tx*9+sin*1.5,midY=2+wag*.3
    const tailD=`M${-tx*2} -2Q${midX-2} ${midY-4} ${tipX} ${tipY}Q${midX+4} ${midY+7} ${-tx*1} 3.5Z`
    path(c,tailD,grad(c,Math.min(0,tipX),Math.max(0,tipX),tipY,light,base,dark),ink,.95)
    // Pale tail tip & fur strokes
    path(c,`M${mix(midX,tipX,.45)} ${mix(midY,tipY,.45)}Q${tipX} ${tipY} ${mix(midX,tipX,.6)+2} ${mix(midY,tipY,.6)+3.5}Z`,light+'cc','',0)
    line(c,`M${tx*2} 0Q${midX} ${midY} ${tipX*.82} ${tipY*.82}`,dark+'85',.8)
   }else if(pig){
    // Curly pig tail attached directly to rump
    c.scale(faceSign,1)
    path(c,`M1 -1Q-5 -5 -8 -1Q-9 3 -5 3Q-2 3 -3 0Q-5 -2 -9 ${1+wag*.35}`,'none',ink,2.1)
    path(c,`M1 -1Q-5 -5 -8 -1Q-9 3 -5 3Q-2 3 -3 0Q-5 -2 -9 ${1+wag*.35}`,'none',base,1.15)
   }else{
    // Boar tufted tail
    const tipX=tx*10,tipY=5+wag*.4
    line(c,`M0 0Q${tx*6} ${1+wag*.2} ${tipX} ${tipY}`,ink,1.8)
    path(c,`M${tipX-1} ${tipY-1}Q${tipX+tx*4} ${tipY+2} ${tipX+tx*2} ${tipY+5}Q${tipX-tx*1} ${tipY+3} ${tipX-1} ${tipY-1}Z`,dark,ink,.7)
   }
   c.restore()
  },tailRoot.x,tailRoot.y),
 })

 // Continuous 3D-projected Torso (rump -> back/belly -> chest -> shoulder bulge)
 const pRump=proj(rumpX,rumpH,0)
 const pMid=proj(midX,(spineH+rumpH)*.5,0)
 const pChest=proj(chestX,spineH,0)
 const pNeck=proj(neckBaseX,neckBaseH,0)
 const pHead=proj(headX,headH,0)

 groups.push({
  depth:pMid.depth,
  draw:()=>layer(c,'Dorso e flanco',()=>{
   // Compute tangent hull around rump sphere and chest sphere in screen space so torso NEVER collapses into a ball in diagonal views
   const rR=s.rumpR*(frontal?1.02:.96)
   const rC=s.chestR*(frontal?1.02:.98)
   const dx=pChest.x-pRump.x,dy=pChest.y-pRump.y
   const dist=Math.hypot(dx,dy)

   let torsoPath:string
   if(dist<3.5){
    // Pure frontal or pure rear view: broad anatomical chest/rump oval
    const cx=(pRump.x+pChest.x)*.5,cy=(pRump.y+pChest.y)*.5
    const rx=Math.max(rR,rC)*(wolf?.92:1.06),ry=Math.max(rR,rC)*(wolf?.96:.98)
    torsoPath=`M${cx-rx} ${cy}C${cx-rx} ${cy-ry*1.08} ${cx+rx} ${cy-ry*1.08} ${cx+rx} ${cy}C${cx+rx} ${cy+ry*.95} ${cx-rx} ${cy+ry*.95} ${cx-rx} ${cy}Z`
   }else{
    // Perpendicular unit vector pointing visually "up" (dorsal) and "down" (ventral)
    let ux=-dy/dist,uy=dx/dist
    if(uy>0){ux=-ux;uy=-uy}
    const rTopX=pRump.x+ux*rR,rTopY=pRump.y+uy*rR
    const rBotX=pRump.x-ux*rR*.88,rBotY=pRump.y-uy*rR*.88
    const cTopX=pChest.x+ux*rC*(boar?1.12:1.0),cTopY=pChest.y+uy*rC*(boar?1.12:1.0)
    const cBotX=pChest.x-ux*rC*.92,cBotY=pChest.y-uy*rC*.92
    const tailEndX=pRump.x-(dx/dist)*rR*.95,tailEndY=pRump.y-(dy/dist)*rR*.95
    const frontEndX=pChest.x+(dx/dist)*rC*.95,frontEndY=pChest.y+(dy/dist)*rC*.95

    // Waist tuck for wolf, round belly for pig, powerful brisket for boar
    const waistLift=wolf?3.6:boar?1.0:-1.8
    const backArch=boar?-2.5:pig?-1.8:0.8
    const midTopX=(rTopX+cTopX)*.5+ux*backArch,midTopY=(rTopY+cTopY)*.5+uy*backArch
    const midBotX=(rBotX+cBotX)*.5+ux*waistLift,midBotY=(rBotY+cBotY)*.5+uy*waistLift

    torsoPath=`M${tailEndX} ${tailEndY}Q${pRump.x+ux*rR*.95-(dx/dist)*rR*.35} ${pRump.y+uy*rR*.95-(dy/dist)*rR*.35} ${rTopX} ${rTopY}Q${midTopX} ${midTopY} ${cTopX} ${cTopY}Q${pChest.x+ux*rC*.85+(dx/dist)*rC*.4} ${pChest.y+uy*rC*.85+(dy/dist)*rC*.4} ${frontEndX} ${frontEndY}Q${pChest.x-ux*rC*.8+(dx/dist)*rC*.4} ${pChest.y-uy*rC*.8+(dy/dist)*rC*.4} ${cBotX} ${cBotY}Q${midBotX} ${midBotY} ${rBotX} ${rBotY}Q${pRump.x-ux*rR*.85-(dx/dist)*rR*.35} ${pRump.y-uy*rR*.85-(dy/dist)*rR*.35} ${tailEndX} ${tailEndY}Z`
   }

   const minX=Math.min(pRump.x,pChest.x)-rC,maxX=Math.max(pRump.x,pChest.x)+rC
   const minY=Math.min(pRump.y,pChest.y)-rC,maxY=Math.max(pRump.y,pChest.y)+rC
   const bodyGrad=c.createLinearGradient(minX,minY,minX+8,maxY)
   bodyGrad.addColorStop(0,light)
   bodyGrad.addColorStop(.52,base)
   bodyGrad.addColorStop(1,dark)
   path(c,torsoPath,bodyGrad,ink,1.15)

   // Clipped anatomical shading, highlights, fur/bristles & spots
   c.save()
   c.clip(new Path2D(torsoPath))
   // Belly ambient occlusion
   path(c,`M${minX-6} ${(minY+maxY)*.5+2}Q${pMid.x} ${maxY-3} ${maxX+6} ${(minY+maxY)*.5+1}L${maxX+6} ${maxY+10}L${minX-6} ${maxY+10}Z`,dark+'88','',0)
   // Dorsal sunlight rim
   path(c,`M${minX-4} ${minY-2}Q${pMid.x} ${minY+5} ${maxX+4} ${minY}L${maxX+4} ${minY+6}Q${pMid.x} ${minY+10} ${minX-4} ${minY+5}Z`,light+'9a','',0)
   // Shoulder & ribcage subtle sculpting
   oval(c,pChest.x,pChest.y-1,rC*.62,rC*.52,light+'38')
   oval(c,pRump.x,pRump.y+1,rR*.58,rR*.48,dark+'2c')

   if(pig&&seed%3===2){
    oval(c,pRump.x+2,pRump.y-3,6.5,4.8,'#9d6a5a75')
    oval(c,pChest.x-2,pChest.y-2,4.2,3.4,'#9d6a5a55')
   }
   if(boar||wolf){
    // Layered fur/bristle strokes following the spine direction
    const count=wolf?16:18
    for(let i=0;i<count;i++){
     const u=(i+.5)/count
     const fx=mix(pRump.x,pChest.x,u)+((i*7)%5-2)*1.6
     const fy=mix(pRump.y,pChest.y,u)-rC*.55+((i*11)%7)*1.7
     const dirX=-faceSign*(wolf?3.6:2.8),dirY=wolf?2.2:1.9
     line(c,`M${fx} ${fy}q${dirX*.5} ${dirY*.3} ${dirX} ${dirY}`,i%3===0?light+'95':dark+'80',wolf?.72:.82)
    }
   }
   if(wolf){
    // Lighter chest ruff & underside
    oval(c,pChest.x+cos*2,pChest.y+2.5,rC*.62,rC*.55,light+'66')
   }
   c.restore()

   // Boar dorsal bristle crest (spiky mane along spine)
   if(boar&&dist>3){
    const steps=6
    for(let i=0;i<steps;i++){
     const u=.22+i*.13
     const bx=mix(pRump.x,pChest.x,u)
     const by=mix(pRump.y,pChest.y,u)-mix(rR,rC,u)*.92
     path(c,`M${bx-2.4} ${by+2}L${bx-faceSign*1.2} ${by-3.8-(i%2)*1.6}L${bx+2.4} ${by+1.5}Z`,dark,ink,.55)
    }
   }
  },pMid.x,pMid.y),
 })

 // Muscular Neck bridge connecting thorax to skull (never floating)
 groups.push({
  depth:(pNeck.depth+pHead.depth)*.5,
  draw:()=>layer(c,'Pescoço',()=>{
   const nR1=wolf?5.6:boar?7.4:6.8
   const nR2=wolf?4.4:boar?5.8:5.6
   const neckGrad=grad(c,pNeck.x-6,pNeck.x+6,8,light,base,dark)
   boneSeg(pChest.x+(pNeck.x-pChest.x)*.35,pChest.y-1,pHead.x,pHead.y+1.5,nR1,nR2,neckGrad,.72,true)
   if(wolf){
    // Soft painted wolf ruff/mane blending naturally into chest fur
    const rx=(pNeck.x+pHead.x)*.5,ry=(pNeck.y+pHead.y)*.5+2.6
    path(c,`M${rx-5.2} ${ry-1.5}L${rx-2.4} ${ry+4.6}L${rx+.4} ${ry+2.4}L${rx+2.8} ${ry+4.8}L${rx+5.0} ${ry-1}Z`,grad(c,rx-5,rx+5,ry+4,light,base),ink,.42)
   }
  },pNeck.x,pNeck.y),
 })

 // Detailed Expressive Head (skull, ears, snout/muzzle, eyes, tusks/fangs)
 groups.push({
  depth:pHead.depth+.6,
  draw:()=>layer(c,'Cabeça, focinho e orelhas',()=>{
   c.save()
   c.translate(pHead.x,pHead.y)
   const headScale=wolf?1.0:boar?1.04:.98
   c.scale(faceSign*headScale,headScale)

   const headGrad=grad(c,-8,10,10,light,base,dark)
   const backEar=(x:number,y:number,flip:number)=>{
    if(wolf){
     path(c,`M${x-3.2} ${y}L${x+flip*2.2} ${y-11.5}L${x+3.8} ${y-1.5}Z`,headGrad,ink,.85)
     if(!backView)path(c,`M${x-1.6} ${y-1}L${x+flip*1.4} ${y-8.5}L${x+2.0} ${y-1.8}Z`,'#5b4d46','',0)
    }else if(boar){
     path(c,`M${x-3.2} ${y}Q${x+flip*4.2} ${y-9.5} ${x+flip*1.2} ${y-9.0}Q${x+4.2} ${y-7.0} ${x+3.0} ${y}Z`,headGrad,ink,.82)
     if(!backView)path(c,`M${x-1.5} ${y-1}Q${x+flip*2} ${y-6.5} ${x+1.8} ${y-1.5}Z`,dark+'cc','',0)
    }else{
     // Pig ears: wider, slightly folded forward/outward
     path(c,`M${x-3.5} ${y}Q${x+flip*6.2} ${y-9.5} ${x+flip*4.2} ${y-3.2}Q${x+3.8} ${y-1.0} ${x+2.6} ${y+1}Z`,headGrad,ink,.82)
     if(!backView)path(c,`M${x-1.6} ${y-1}Q${x+flip*3.5} ${y-6.2} ${x+flip*2.2} ${y-2.5}Z`,'#c97e75','',0)
    }
   }

   // Draw far ear first
   if(frontal){
    backEar(-5.8,-4.5,-1);backEar(5.8,-4.5,1)
   }else{
    backEar(1.2,-5.8,.4)
   }

   // Cranium
   const skullD=frontal
    ?(wolf?'M-7.5 -4.5Q-6.5 -9.5 0 -9.8Q6.5 -9.5 7.5 -4.5L6.2 2.5L0 6.8L-6.2 2.5Z'
     :boar?'M-8.2 -4.5Q0 -11.2 8.2 -4.5L8.6 2.5Q6.2 7.5 0 8.0Q-6.2 7.5 -8.6 2.5Z'
     :'M-8.5 -4.0Q0 -10.2 8.5 -4.0L8.8 2.8Q6.5 7.8 0 8.2Q-6.5 7.8 -8.8 2.8Z')
    :(wolf?'M-8.2 1.2Q-7.8 -6.8 -1.5 -8.8Q4.2 -9.4 7.8 -4.5L15.8 -1.2L15.2 2.6L9.0 4.6L1.8 6.4Q-5.5 6.0 -8.2 1.2Z'
     :boar?'M-8.6 1.5Q-8.2 -8.2 1.0 -8.6Q6.5 -8.4 9.6 -2.5L15.2 1.5L13.8 6.4L5.5 7.4Q-4.5 7.2 -8.6 1.5Z'
     :'M-8.6 1.2Q-8.0 -7.6 0 -7.8Q6.4 -7.8 9.0 -1.5L13.4 1.6L12.4 6.2Q3.5 8.4 -5.5 5.4Z')
   path(c,skullD,headGrad,ink,1.08)

   // Near ear on side/3-4 views
   if(!frontal)backEar(-3.6,-5.2,-.85)

   // Back-of-head view details
   if(frontal&&backView){
    line(c,'M-4.5 -3.5Q0 -7.5 4.5 -3.5',light+'90',.9)
    line(c,'M-5.5 .5Q0 -2.5 5.5 .5',dark+'70',.8)
    c.restore()
    return
   }

   // Cheek / brow lighting
   if(!frontal){
    path(c,wolf?'M-4 -6Q2 -8 7 -3.5L2 -1.5Z':'M-4 -5.5Q2 -7.5 7 -2L1 -1Z',light+'66','',0)
    // Jawline shadow
    path(c,'M-5 3Q1 6.5 8 4.8L5 6.8Q-2 7.2 -6 4.2Z',dark+'66','',0)
   }

   // Muzzle / Snout
   const snoutX=frontal?0:(wolf?14.5:boar?13.2:12.0)
   if(wolf){
    const muzD=frontal?'M-4.5 .5Q0 -1.8 4.5 .5L3.8 6.2L0 8.5L-3.8 6.2Z':'M3.5 -2.2Q9.2 -3.6 15.6 -1.0L15.0 2.8Q9.5 5.0 3.2 3.2Z'
    path(c,muzD,grad(c,0,15,4,'#ebe4d6',light,base),ink,.72)
    // Nose leather
    path(c,`M${snoutX-2.3} ${frontal?1.6:-1.0}Q${snoutX} ${frontal?.3:-2.2} ${snoutX+2.3} ${frontal?1.6:-1.0}L${snoutX+1.4} ${frontal?3.8:1.1}Q${snoutX} ${frontal?4.6:1.7} ${snoutX-1.4} ${frontal?3.8:1.1}Z`,'#262324',ink,.5)
    oval(c,snoutX-.4,frontal?1.5:-1.0,.8,.45,'#7e7b7a')
   }else{
    const sy=frontal?3.6:3.5
    const rx=boar?4.3:4.8,ry=boar?3.1:3.5
    oval(c,snoutX,sy+.4,rx+.5,ry+.4,dark)
    path(c,`M${snoutX-rx} ${sy}A${rx} ${ry} 0 1 0 ${snoutX+rx} ${sy}A${rx} ${ry} 0 1 0 ${snoutX-rx} ${sy}Z`,pig?'#dfa093':'#a98a73',ink,.78)
    oval(c,snoutX-.6,sy-.9,rx*.55,ry*.32,'#f7d4c666')
    for(const nx of [-1.6,1.6])oval(c,snoutX+nx,sy+.2,.85,1.15,'#4c2f2c')
    // Boar curved ivory tusks emerging from lower jaw
    if(boar){
     for(const tx of frontal?[-4.6,4.6]:[-3.6,1.8]){
      const dirT=frontal?(tx<0?-1:1):1
      path(c,`M${snoutX+tx} ${sy+2.2}Q${snoutX+tx+dirT*3.8} ${sy+1.4} ${snoutX+tx+dirT*4.2} ${sy-2.8}Q${snoutX+tx+dirT*1.6} ${sy+.4} ${snoutX+tx-dirT*.5} ${sy+1.1}Z`,'#f4e7c3','#66533e',.55)
     }
    }
   }

   // Expressive Eyes with brow ridge, sclera/iris & specular highlight
   const eyeXs=frontal?[-4.4,4.4]:[wolf?3.6:3.0]
   const eyeY=frontal?-2.0:(wolf?-2.6:-2.0)
   for(const ex of eyeXs){
    line(c,`M${ex-2.1} ${eyeY-1.6}Q${ex} ${eyeY-2.7} ${ex+2.1} ${eyeY-1.2}`,dark,1.1)
    oval(c,ex,eyeY,1.65,1.25,wolf?'#d9a54a':'#f3e7d4')
    oval(c,ex+.2,eyeY,.95,1.0,'#241d1a')
    oval(c,ex+.55,eyeY-.35,.38,.35,'#fff7e6')
   }

   // Open snarling jaw during attack
   if(attack&&time>.34&&time<.72){
    path(c,`M${snoutX-6} ${frontal?6.2:3.6}Q${snoutX-1} ${frontal?8.5:5.5} ${snoutX+2} ${frontal?6.2:3.4}Q${snoutX-2} ${frontal?10.5:8.2} ${snoutX-6} ${frontal?6.2:3.6}Z`,'#5c2725',ink,.6)
    if(wolf){
     path(c,`M${snoutX-2.8} ${frontal?6.8:4.2}l.9 2.3 1.0 -2.2Z`,'#f4ead2','',0)
     path(c,`M${snoutX-.3} ${frontal?6.8:4.1}l.8 2.0 .9 -1.9Z`,'#f4ead2','',0)
    }
   }
   c.restore()
  },pHead.x,pHead.y),
 })

 c.save()
 const scale=1+(Math.abs(seed)%4)*.035
 c.scale(scale,scale)
 c.translate(0,fall*3.5)
 c.rotate(-fall*.22)
 c.scale(1,1-fall*.48)
 groups.sort((a,b)=>a.depth-b.depth)
 for(const group of groups)group.draw()
 c.restore()
}
