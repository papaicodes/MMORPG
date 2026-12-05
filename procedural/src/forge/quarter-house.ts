import {buildingAnnex} from './building-annex'
import {landmark} from './landmark'
import {grad,line,path,oval,rng,type Pen} from '../art'
import {layer} from './layers'
import {designs} from './building'

const oak='#523629', oakHi='#8c6543', ink='#3b2d24'

type WindowTone='warm'|'forge'|'civic'|'martial'

function warmWindow(c:Pen,x:number,y:number,w:number,h:number,tone:WindowTone,shutters:boolean,seed:number){
 c.save();c.translate(x,y)
 const archR=w*.46
 const outline=`M0 0V-${h-archR}q0 -${archR} ${w*.5} -${archR}t${w*.5} ${archR}V0Z`
 path(c,`M-2.2 1.2V-${h-archR+1.5}q0 -${archR+2} ${w*.5+2.2} -${archR+2}t${w*.5+2.2} ${archR+2}V1.2Z`,tone==='civic'||tone==='martial'?'#9a8f7a':'#694a36',ink,1.15)
 path(c,outline,'#402f25',ink,1)

 c.save();c.clip(new Path2D(outline))
 const glow=tone==='forge'
  ? grad(c,0,w,h,'#ffd682','#e28236','#6f2f1c')
  : tone==='civic'
   ? grad(c,0,w,h,'#fae8ae','#c8a86c','#596a74')
   : tone==='martial'
    ? grad(c,0,w,h,'#f7cb78','#be793f','#4c3a32')
    : grad(c,0,w,h,'#fde7aa','#dc9e54','#6c462c')
 c.fillStyle=glow
 c.fillRect(0,-h,w,h)

 path(c,`M0 -${h}h${w}v${h*.26}H0Z`,'#2d1e1766','',0)
 oval(c,w*.52,-h*.42,w*.36,h*.26,tone==='forge'?'#ffe8a394':'#fff5cc78')
 if(tone==='civic'){
  oval(c,w*.5,-h*.62,w*.26,h*.14,'#d9c08755')
  line(c,`M${w*.5} -${h}v${h*.45}`,'#6a5539',1)
  oval(c,w*.5,-h*.54,2.8,1.5,'#ffe8a6')
 }else{
  line(c,`M1 -${h*.35}h${w-2}`,'#57392688',1.2)
  if(seed%2===0){
   path(c,`M0 -${h}h${w*.28}q-1 ${h*.45} -${w*.18} ${h*.72}L0 -${h*.22}Z`,tone==='martial'?'#7c3534aa':'#8f4c45aa','',0)
   path(c,`M${w} -${h}h-${w*.28}q1 ${h*.45} ${w*.18} ${h*.72}L${w} -${h*.22}Z`,tone==='martial'?'#7c3534aa':'#8f4c45aa','',0)
  }else{
   line(c,`M${w*.5} -${h}v${h*.34}`,'#3d2b1f',.9)
   oval(c,w*.5,-h*.62,2.2,2.5,'#fff2ba')
   for(let j=0;j<3;j++)path(c,`M${2+j*3.4} -1v-${3+(j%2)*2}h2.3v${3+(j%2)*2}Z`,'#543627aa','',0)
  }
 }
 path(c,`M1 -${h*.72}L${w*.68} -${h}h${w*.22}L1 -${h*.5}Z`,'#fffbe83c','',0)
 line(c,`M${w*.5} 0v-${h}M0 -${h*.46}h${w}`,tone==='civic'?'#d8c7a3':'#694a36',1.15)
 line(c,`M${w*.26} 0v-${h*.86}M${w*.74} 0v-${h*.86}`,'#533a2c88',.6)
 c.restore()

 if(shutters){
  for(const side of [-1,1]){
   const sx=side<0?-5.2:w+1.2
   path(c,`M${sx} -1v-${h-3}h4.2v${h-3}Z`,side<0?'#596e57':'#4a5d49',ink,.75)
   line(c,`M${sx+.6} -${h*.3}h3M${sx+.6} -${h*.7}h3`,'#32302d',.9)
  }
 }
 path(c,`M-3 0h${w+6}l-1 3.2h-${w+4}Z`,tone==='civic'||tone==='martial'?'#c7ba9d':'#7b583e',ink,.8)
 c.restore()
}

/**
 * Draws an architectural recessed ground-floor opening revealing a richly lit interior
 * in isometric perspective tailored to the building's profession.
 */
function richGroundInterior(c:Pen,kind:string,w:number,h:number,civic:boolean,fort:boolean){
 c.save()
 if(kind==='forge'){
  // Wide open timber-framed smithy workshop bay revealing glowing furnace, embers, anvil, quench tub & weapon rack
  const bx=w*.09, bw=w*.80, bh=Math.min(h*.56,49)
  path(c,`M${bx} 0v-${bh}h${bw}v${bh}Z`,grad(c,bx,bx+bw,0,'#2a1a14','#542c1c','#2f1e17'),ink,1.4)
  c.save()
  c.clip(new Path2D(`M${bx} 0v-${bh}h${bw}v${bh}Z`))
  // Interior stone floor receding inward bathed in furnace warmth
  path(c,`M${bx} 0l${bw} 0 -8 -17 -${bw-14} 0Z`,grad(c,bx,bx+bw,0,'#765640','#a86534','#544236'),'',0)
  // Back stone hearth wall & arched glowing forge furnace
  const fx=bx+bw*.13, fw=bw*.34, fh=bh*.86
  path(c,`M${fx} -11v-${fh-6}l${fw*.2} -7h${fw*.6}l${fw*.2} 7v${fh-6}Z`,'#7d6d5e',ink,1)
  // Blazing furnace mouth with white-hot core & embers
  path(c,`M${fx+3.5} -12q${fw*.41} -23 ${fw-7} 0Z`,'#2b110b',ink,.9)
  path(c,`M${fx+5.5} -12q${fw*.33} -18 ${fw-11} 0Z`,grad(c,fx+5.5,fx+fw-5.5,-14,'#ff6920','#ffc448','#fff4b0'),'',0)
  oval(c,fx+fw*.5,-15,fw*.22,3.2,'#fff9d6')
  // Warm firelight pool across smithy floor, beams & embers
  oval(c,fx+fw*.5,-8,fw*.88,8,'#ff9e3668')
  oval(c,fx+fw*.5,-25,fw*.72,16,'#ff8d2e36')
  for(const [sx,sy] of [[fx+fw*.35,-24],[fx+fw*.62,-27],[fx+fw*.48,-31]])oval(c,sx,sy,1.1,1.1,'#ffe89a')
  // Leather bellows next to furnace
  path(c,`M${fx+fw+1} -16l10 -6 4 6 -12 5Z`,'#82563a',ink,.75)
  // Iron anvil on heavy oak stump (center-right) with hot orange rim catchlight
  const ax=bx+bw*.58
  path(c,`M${ax-5} -3v-10h10v10Z`,'#82593a',ink,.8)
  path(c,`M${ax-8} -13h16l-3 -4h-10Z`,'#474f56',ink,.8)
  path(c,`M${ax-11} -17l5 -2h12l4 2 -3 2h-13Z`,'#8f9ba3',ink,.8)
  line(c,`M${ax-6} -17.5h12`,'#ffe6b0',1.0)
  // Quench barrel with water shimmer
  const qx=bx+bw*.80
  path(c,`M${qx-6} -2v-14h12v14Z`,'#6d4b33',ink,.8)
  oval(c,qx,-16,6,2.2,'#629ea1')
  line(c,`M${qx-6} -11h12M${qx-6} -6h12`,'#3d3f41',1)
  // Back wall weapon rack with gleaming blades
  const rx=bx+bw*.53
  line(c,`M${rx} -${bh*.78}h${bw*.38}`,'#5d402d',2)
  for(let i=0;i<4;i++){
   const sx=rx+4+i*7.5
   line(c,`M${sx} -${bh*.78}v17`,'#d5dde0',1.7)
   line(c,`M${sx-2.5} -${bh*.64}h5`,'#c9a058',1.2)
  }
  for(let i=0;i<5;i++)line(c,`M${bx+i*bw/4} -${bh}v6`,'#3b281e',2)
  c.restore()
  // Heavy timber frame posts & overhead beam with warm forge bounce light
  line(c,`M${bx} 0v-${bh}M${bx+bw} 0v-${bh}M${bx+bw*.48} -${bh}v${bh*.24}`,oak,4.2)
  line(c,`M${bx-2} -${bh}h${bw+4}`,oak,4.8)
  line(c,`M${bx-1} -${bh+1}h${bw+2}`,'#b88450',1.05)
  line(c,`M${bx+2} -${bh-10}l10 -10M${bx+bw-2} -${bh-10}l-10 -10`,oak,2.4)
 }else if(kind==='shop'||kind==='arms'||kind==='defense'||kind==='workshop'){
  // Wide open merchant arcade cleanly visible beneath the raised awning
  const bx=w*.09, bw=w*.82, bh=Math.min(h*.48,45)
  const archW=bw*.56, doorW=bw*.34
  const shopArch=`M${bx} -2v-${bh-6}q0 -8 ${archW*.5} -8t${archW*.5} 8V-2Z`
  path(c,shopArch,grad(c,bx,bx+archW,0,'#5d3c28','#8a5c38','#422a1d'),ink,1.3)
  c.save()
  c.clip(new Path2D(shopArch))
  // Brighter warm interior glow so shelves, wares & counter read immediately
  c.fillStyle=grad(c,bx,bx+archW,-bh,'#ffebad','#d18e47','#633b24')
  c.fillRect(bx,-bh-2,archW,bh)
  // Back wall shelves stocked with profession-specific wares
  for(const sy of [-bh*.74,-bh*.52]){
   line(c,`M${bx+2} ${sy}h${archW-4}`,'#5a3b28',1.8)
   for(let i=0;i<6;i++){
    const ix=bx+5+i*(archW-12)/6
    if(kind==='arms'){
     line(c,`M${ix+2} ${sy}v-10`,'#dce3e6',1.6)
     line(c,`M${ix} ${sy-3}h4`,'#d6ae5e',1.1)
    }else if(kind==='defense'){
     oval(c,ix+2,sy-4,3.3,4.2,i%2?'#926341':'#6f8490')
    }else{
     const col=['#c25745','#5d9678','#e0b85c','#7e64a1','#cc7e48'][i%5]
     path(c,`M${ix} ${sy}v-${5.5+(i%3)*2}h4.4v${5.5+(i%3)*2}Z`,col,ink,.45)
    }
   }
  }
  // Hanging warm lantern inside shop
  line(c,`M${bx+archW*.5} -${bh}v8`,'#3e2d22',1)
  oval(c,bx+archW*.5,-bh+11,4.2,4.5,'#fff4bd')
  oval(c,bx+archW*.5,-bh+11,12,10,'#ffdf8050')
  // Wooden shop counter with cloth runner & items
  path(c,`M${bx} -2v-15h${archW}v15Z`,grad(c,bx,bx+archW,0,'#926641','#6d492e'),ink,.9)
  path(c,`M${bx-1} -17h${archW+2}v3.4h-${archW+2}Z`,'#cfa470',ink,.7)
  path(c,`M${bx+archW*.32} -14h${archW*.36}v9l-${archW*.18} 3 -${archW*.18} -3Z`,kind==='arms'?'#4e6c7c':kind==='defense'?'#8d573b':'#a34640','',0)
  for(let i=0;i<4;i++)oval(c,bx+8+i*(archW-16)/3,-19,2.8,2.1,['#ce5e42','#e8c068','#688f63','#c4cfd4'][i%4])
  c.restore()

  // Adjacent arched doorway (ajar, revealing warm hall & wooden door leaf swung inward)
  const dx=bx+archW+bw*.07
  const dOutline=`M${dx} 0v-${bh-9}q0 -9 ${doorW*.5} -9t${doorW*.5} 9V0Z`
  path(c,dOutline,grad(c,dx,dx+doorW,-bh,'#ffeaac','#c28240','#4c2f1d'),ink,1.3)
  c.save();c.clip(new Path2D(dOutline))
  path(c,`M${dx} 0l${doorW} 0 -3 -10 -${doorW-6} 0Z`,'#926840','',0)
  oval(c,dx+doorW*.6,-bh*.45,doorW*.5,bh*.35,'#fff0b560')
  path(c,`M${dx} 0v-${bh-4}l${doorW*.46} 5v${bh-9}Z`,'#5b3d2c',ink,.9)
  for(let p=2;p<doorW*.42;p+=3.4)line(c,`M${dx+p} -2v-${bh-8}`,'#926b46',.85)
  line(c,`M${dx} -${bh*.55}l${doorW*.44} 3M${dx} -10l${doorW*.44} 2`,'#353533',1.6)
  oval(c,dx+doorW*.37,-bh*.42,1.2,1.2,'#edd078')
  c.restore()
  path(c,`M${dx-3} 0h${doorW+6}l-1 3h-${doorW+4}Z`,'#afa38c',ink,.75)
 }else if(civic){
  // Monumental arched grand entrance with double doors ajar revealing checkered marble hall & golden vault/tribune
  const dw=w*.34, dx=w*.33, dh=Math.min(h*.52,53)
  const dOutline=`M${dx} 0v-${dh-dw*.42}q0 -${dw*.42} ${dw*.5} -${dw*.42}t${dw*.5} ${dw*.42}V0Z`
  path(c,`M${dx-3} 0v-${dh-dw*.42+2}q0 -${dw*.42+3} ${dw*.5+3} -${dw*.42+3}t${dw*.5+3} ${dw*.42+3}V0Z`,'#d8cca8',ink,1.1)
  path(c,dOutline,grad(c,dx,dx+dw,-dh,'#fae6a8','#a68d60','#45433b'),ink,1.3)
  c.save();c.clip(new Path2D(dOutline))
  path(c,`M${dx} 0h${dw}l-4 -13h-${dw-8}Z`,'#dfd5bc','',0)
  for(let i=0;i<5;i++)if(i%2===0)path(c,`M${dx+i*dw/5} 0h${dw/5}l-1 -12h-${dw/5}Z`,'#6d695e88','',0)
  line(c,`M${dx+dw*.5} -${dh}v14`,'#5d4b30',1.1)
  oval(c,dx+dw*.5,-dh+16,6.5,2.4,'#e8c46c')
  oval(c,dx+dw*.5,-dh+17,12,10,'#fff3bd5c')
  if(kind==='bank'){
   for(let gx=dx+8;gx<dx+dw-7;gx+=4.5)line(c,`M${gx} -13v-19`,'#d4ac54',1.25)
   line(c,`M${dx+7} -22h${dw-14}`,'#d4ac54',1.35)
  }else if(kind==='congress'){
   path(c,`M${dx+dw*.38} -35h${dw*.24}v19l-${dw*.12} 4 -${dw*.12} -4Z`,'#983e42','',0)
   path(c,`M${dx+dw*.34} -11h${dw*.32}v-7h-${dw*.32}Z`,'#bca47e',ink,.6)
  }else{
   for(const sy of [-18,-26,-34])line(c,`M${dx+6} ${sy}h${dw-12}`,'#6b5139',1.6)
  }
  path(c,`M${dx} 0v-${dh-7}l${dw*.23} 4v${dh-11}Z`,'#4f3628',ink,.85)
  path(c,`M${dx+dw} 0v-${dh-7}l-${dw*.23} 4v${dh-11}Z`,'#442e22',ink,.85)
  c.restore()
  for(const wx of [w*.1,w*.76])warmWindow(c,wx,-12,14,24,'civic',false,Math.round(wx))
 }else if(fort){
  // Fortified gatehouse arch with raised iron portcullis revealing brightly lit guard room, spears & torches
  const dw=kind==='barracks'?w*.32:w*.30, dx=(w-dw)*.5, dh=Math.min(h*.62,48)
  const dOutline=`M${dx} 0v-${dh-dw*.42}q0 -${dw*.42} ${dw*.5} -${dw*.42}t${dw*.5} ${dw*.42}V0Z`
  path(c,`M${dx-3.8} 0v-${dh-dw*.42+2}q0 -${dw*.42+3.8} ${dw*.5+3.8} -${dw*.42+3.8}t${dw*.5+3.8} ${dw*.42+3.8}V0Z`,'#ada38d',ink,1.2)
  path(c,dOutline,grad(c,dx,dx+dw,-dh,'#f5c064','#8b5530','#2d2520'),ink,1.3)
  c.save();c.clip(new Path2D(dOutline))
  path(c,`M${dx} 0h${dw}l-4 -13h-${dw-8}Z`,'#867d6d','',0)
  // Interior torch glow + guard spear rack & shield on back wall
  oval(c,dx+dw*.5,-22,dw*.44,12,'#ffc76268')
  for(let i=0;i<4;i++)line(c,`M${dx+6+i*(dw-12)/3} -12v-23`,'#a68f6d',1.2)
  path(c,`M${dx+dw*.42} -24h${dw*.16}v9l-${dw*.08} 4 -${dw*.08} -4Z`,'#4a6278',ink,.6)
  // Raised iron portcullis teeth
  for(let gx=dx+4;gx<dx+dw-2;gx+=5.2)line(c,`M${gx} -${dh}v${dh*.42}`,'#3a3e42',1.45)
  for(let gy=-dh+6;gy<-dh*.58;gy+=6)line(c,`M${dx} ${gy}h${dw}`,'#3a3e42',1.3)
  c.restore()
  // Wall sconces / flaming torches beside gate
  for(const tx of [dx-7.5,dx+dw+7.5]){
   line(c,`M${tx} -16v-13`,'#4d3b2c',2.1)
   oval(c,tx,-31,3.0,4.2,'#ffae38')
   oval(c,tx,-31,8,8,'#ffc65c50')
  }
  for(const wx of [w*.10,w*.77])warmWindow(c,wx,-12,13,21,'martial',false,Math.round(wx))
 }else if(kind==='warehouse'){
  // Wide open cargo archway revealing brightly lit crates, barrels, grain sacks & overhead timbers
  const dw=w*.42, dx=w*.29, dh=Math.min(h*.65,46)
  path(c,`M${dx} 0v-${dh}h${dw}v${dh}Z`,grad(c,dx,dx+dw,-dh,'#3f2b1e','#785031','#2a1d15'),ink,1.4)
  c.save();c.clip(new Path2D(`M${dx} 0v-${dh}h${dw}v${dh}Z`))
  path(c,`M${dx} 0h${dw}l-6 -14h-${dw-12}Z`,'#886c4e','',0)
  // Warm interior hanging lantern casting bright golden pool
  line(c,`M${dx+dw*.5} -${dh}v10`,'#38281c',1)
  oval(c,dx+dw*.5,-dh+12,3.8,3.8,'#fff1b8')
  oval(c,dx+dw*.5,-dh+13,18,14,'#ffd87a4e')
  // Stacked crates & oak barrel inside
  path(c,`M${dx+5} -2v-16h14v16Z`,'#a87f52',ink,.85)
  line(c,`M${dx+5} -18l14 16M${dx+19} -18l-14 16`,'#6e4e2e',.95)
  path(c,`M${dx+22} -2v-18h12v18Z`,'#8d613c',ink,.85)
  line(c,`M${dx+22} -14h12M${dx+22} -8h12`,'#3d3d3b',1.2)
  oval(c,dx+dw-10,-7,7.2,6.2,'#d4bc88')
  oval(c,dx+dw-12,-14,5.8,5.2,'#e2cd9c')
  c.restore()
  // Open double cargo doors folded cleanly flat against adjacent wall bays
  path(c,`M${dx} 0v-${dh}l-13 0v${dh}Z`,'#7d5637',ink,.95)
  line(c,`M${dx} -${dh}l-13 ${dh}M${dx} 0l-13 -${dh}`,'#503622',1.25)
  path(c,`M${dx+dw} 0v-${dh}l13 0v${dh}Z`,'#69472d',ink,.95)
  line(c,`M${dx+dw} -${dh}l13 ${dh}M${dx+dw} 0l13 -${dh}`,'#442c1c',1.25)
 }else{
  // Lodge / Town-court: cozy half-open residential door with warm foyer, rug, stairs & flanking lit windows
  const dw=Math.max(19,w*.21), dx=w*.39, dh=Math.min(h*.48,43)
  const dOutline=`M${dx} 0v-${dh-dw*.44}q0 -${dw*.44} ${dw*.5} -${dw*.44}t${dw*.5} ${dw*.44}V0Z`
  path(c,`M${dx-2.5} 0v-${dh-dw*.44+1.5}q0 -${dw*.44+2.5} ${dw*.5+2.5} -${dw*.44+2.5}t${dw*.5+2.5} ${dw*.44+2.5}V0Z`,'#6d4d37',ink,1.1)
  path(c,dOutline,grad(c,dx,dx+dw,-dh,'#ffeaad','#d2904a','#5b3822'),ink,1.2)
  c.save();c.clip(new Path2D(dOutline))
  path(c,`M${dx} 0h${dw}l-3 -10h-${dw-6}Z`,'#9d7349','',0)
  path(c,`M${dx+5} -1h${dw-10}l-2 -7h-${dw-14}Z`,'#a84a45','',0)
  for(let s=0;s<4;s++)path(c,`M${dx+dw*.48} -${10+s*5}h${dw*.46}v3h-${dw*.46}Z`,'#6a4830','',0)
  path(c,`M${dx} 0v-${dh-4}l${dw*.48} 4v${dh-8}Z`,'#64432e',ink,.9)
  for(let p=2;p<dw*.44;p+=3.2)line(c,`M${dx+p} -2v-${dh-8}`,'#956e48',.8)
  oval(c,dx+dw*.4,-dh*.42,1.1,1.1,'#f0d582')
  c.restore()
  path(c,`M${dx-3} 0h${dw+6}l-1 3.2h-${dw+4}Z`,'#afa48f',ink,.75)
  line(c,`M${dx+dw+3} -${dh-4}h5v5`,'#3b332d',1.3)
  oval(c,dx+dw+8,-dh+3,2.6,3.1,'#ffe99c')
  oval(c,dx+dw+8,-dh+3,8,7,'#ffdf7e44')
  for(const wx of [w*.11,w*.73])warmWindow(c,wx,-12,14,22,'warm',true,Math.round(wx))
 }
 c.restore()
}

function roof(c:Pen,w:number,d:number,rise:number,h:number,x:number,y:number,seed:number,tiles:string[]){
 c.save();c.transform(1,.46,d*.5/rise,-1-d*.23/rise,x-6,y-h+4)
 const rand=rng(seed+61),width=w+12
 path(c,'M0 0h'+width+'v'+(rise+2)+'H0Z',oak,ink,1.2)
 for(let row=Math.ceil(rise/5)-1;row>=0;row--){
  const top=Math.min(rise+2,(row+1)*5)
  for(let i=-(row%2)*4;i<width;i+=8){
   const a=Math.max(0,i),b=Math.min(width,i+8),bottom=row*5
   path(c,'M'+a+' '+top+'H'+b+'V'+(bottom+1)+'q-2 -2 -'+(b-a)+' -1Z',tiles[Math.floor(rand()*tiles.length)],'#4c3c34',.5)
   line(c,'M'+(a+.7)+' '+(bottom+1.2)+'q3 -1 '+Math.max(0,b-a-1.6)+' 0','#ecd2a478',.75)
  }
 }
 path(c,'M0 0h'+width+'v4H0Z','#2b211b44','',0)
 c.restore()
}

export function quarterHouse(c:Pen,kind:string,seed:number){
 const plan=designs[kind];if(!plan)return
 const scaleX=1.16, scaleH=1.02
 const w=Math.round(plan.w*scaleX), d=Math.round(plan.d*scaleX)
 const tiles=plan.roof, use=plan.use
 const fort=use==='fort',civic=use==='palace',shop=use==='trade'
 const variant=((seed%7)+7)%7,halfTimber=!fort&&!civic
 const h=Math.round(plan.h*scaleH), rise=Math.round(plan.rise*(kind==='warehouse'?.72:1.18))
 const ox=-(w+d)/2, oy=-w*.23
 const winTone:WindowTone=kind==='forge'?'forge':civic?'civic':fort?'martial':'warm'

 const front=(fn:()=>void)=>{c.save();c.transform(1,.46,0,1,ox,oy);fn();c.restore()}
 const end=(fn:()=>void)=>{c.save();c.transform(1,-.46,0,1,ox+w,oy+w*.46);fn();c.restore()}

 layer(c,'Sombra do volume',()=>{
  path(c,'M'+(ox-6)+' '+(oy+2)+'l'+(w+10)+' '+(w*.46+4)+' '+(d+6)+' -'+(d*.46)+' '+h*.68+' -'+h*.26+' -'+(d+12)+' '+(d*.46+8)+' -'+(w+h*.76)+' -'+w*.36+'Z','#31322b58','',0)
 })

 function wall(n:number,dark:boolean,isFront:boolean){
  const rand=rng(seed+Math.round(n)+(isFront?11:37)),masonry=fort||civic,base=masonry?h:16
  c.fillStyle=dark
   ? grad(c,0,0,-h,'#baa786','#cbb796','#a89678')
   : grad(c,0,0,-h,'#e6d0a4','#f3e0b8','#d8c092')
  c.fillRect(0,-h,n,h)
  c.fillStyle=dark?'#837a6b':'#a49a84'
  c.fillRect(0,-base,n,base)
  for(let row=0;row<base/6;row++)for(let x=-(row%2)*7;x<n;x+=14){
   const a=Math.max(0,x),b=Math.min(n,x+13.8),y=-row*6
   path(c,'M'+a+' '+y+'l.5 -5.6L'+(b-.6)+' '+(y-5.5)+'L'+b+' '+(y-.5)+'Z',(dark?['#8c8373','#968b78','#7d7669']:['#bfb39a','#cabfa4','#b2a68d'])[Math.floor(rand()*3)],'#635c4e',.38)
  }
  if(!masonry){
   for(let i=0;i<24;i++){
    c.fillStyle=dark?'#6e5d471c':'#8a745618'
    c.fillRect(rand()*n,-h+rand()*(h-base),2+rand()*6,1.2)
   }
   const bays=variant%3===0?3:4
   for(let i=0;i<=bays;i++){
    const x=Math.min(n-2,Math.max(2,i*n/bays))
    line(c,'M'+x+' -14v-'+(h-14),oak,4.2)
    line(c,'M'+(x+1)+' -15v-'+(h-17),oakHi,.85)
    if(i<bays){
     const span=n/bays-5
     if(variant%3===1)line(c,'M'+(x+2)+' -'+h*.56+'l'+span+' -'+h*.34,oak,2.9)
     else if(variant%3===2)line(c,'M'+(x+2)+' -'+h*.89+'l'+span+' '+h*.34,oak,2.9)
     else line(c,'M'+(x+2)+' -'+h*.54+'l'+span+' -'+h*.28,oak,2.9)
    }
   }
   const midY=-(variant%2?h*.54:h*.5)
   line(c,'M0 '+(midY+3)+'h'+n,'#3a2c2238',4)
   line(c,'M0 '+midY+'h'+n,oak,4.2)
   line(c,'M0 '+(midY-1)+'h'+n,oakHi,.9)
   line(c,'M0 -14h'+n,oak,3.4)
  }else{
   for(let q=0;q<h;q+=12){
    const qw=(q/12)%2===0?8:5
    path(c,'M0 -'+q+'h'+qw+'v-10h-'+qw+'Z',dark?'#a29884':'#cfc3a8','#5d5648',.5)
    path(c,'M'+(n-qw)+' -'+q+'h'+qw+'v-10h-'+qw+'Z',dark?'#a29884':'#cfc3a8','#5d5648',.5)
   }
   line(c,'M0 -'+h*.52+'h'+n,dark?'#a99f89':'#dfd2b5',3.4)
   line(c,'M0 -'+(h*.52-2)+'h'+n,'#524a3d55',1.5)
  }
  path(c,'M0 -'+h+'h'+n+'v10H0Z','#2b211a42','',0)

  const upperCount=masonry?4:variant%3===0?3:4
  const winY=-h*.57
  for(let i=0;i<upperCount;i++){
   const wx=(i+.5)*n/upperCount-6.5
   warmWindow(c,wx,winY,masonry?12:13,Math.min(h*.31,26),winTone,!masonry&&!isFront,seed+i)
  }
  if(!isFront){
   const sideCount=n>80?3:2
   for(let i=0;i<sideCount;i++){
    const wx=(i+.5)*n/sideCount-6.5
    warmWindow(c,wx,-14,13,22,winTone,!masonry,seed+i+17)
   }
  }
 }

 layer(c,'Alvenaria e enxaimel',()=>{
  front(()=>wall(w,false,true))
  end(()=>{
   wall(d,true,false)
   path(c,'M0 -'+h+'L'+d*.5+' -'+(h+rise)+'L'+d+' -'+h+'Z',civic?'#c5b89a':'#d4c09c',ink,1.1)
   if(!fort&&!civic){
    line(c,'M2 -'+h+'h'+(d-4)+'m-'+d*.5+' 0v-'+rise,oak,3)
    line(c,'M'+d*.24+' -'+h+'l'+d*.26+' -'+rise*.52+'m'+d*.26+' '+rise*.52+'l-'+d*.26+' -'+rise*.52,oak,2.2)
   }
   warmWindow(c,d*.5-6.5,-h-6,13,Math.min(rise*.48,22),winTone,false,seed+99)
   line(c,'M-3 -'+(h-2)+'L'+d*.5+' -'+(h+rise+2)+'L'+(d+3)+' -'+(h-2),oak,4)
  })
 })

 layer(c,'Portal e interiores',()=>{
  front(()=>{
   richGroundInterior(c,kind,w,h,civic,fort)
   // Upper wooden balcony with carved corbels, cast shadow & flowerboxes on residential lodges
   if(kind==='lodge'||kind==='town-court'){
    const bx=w*.25, bw=w*.50, by=-h*.50
    // Cast shadow beneath balcony deck
    path(c,'M'+(bx+1)+' '+(by+5)+'h'+(bw-2)+'v5h-'+(bw-2)+'Z','#2c201744','',0)
    // Timber support corbels
    for(const cx of [bx+6,bx+bw*.5,bx+bw-6])path(c,'M'+cx+' '+(by+5)+'h4l-2 7h-3Z','#593c28',ink,.6)
    path(c,'M'+bx+' '+by+'h'+bw+'v5h-'+bw+'Z','#6c4b34',ink,.9)
    path(c,'M'+(bx+1)+' '+(by-12)+'h'+(bw-2)+'v2.6h-'+(bw-2)+'Z','#916742',ink,.75)
    for(let rx=bx+4;rx<bx+bw-3;rx+=6.5)line(c,'M'+rx+' '+(by-10)+'v10','#5d3f2b',1.6)
    // Lush draped balcony flowerboxes
    for(const fx of [bx+6,bx+bw-22]){
     path(c,'M'+fx+' '+(by-9)+'h16l-1.5 4.5h-13Z','#785239',ink,.65)
     for(let i=0;i<6;i++)oval(c,fx+2+i*2.4,by-10-(i%2)*1.8,2.0,1.5,i%3?'#6b9252':'#cf7974')
    }
   }
   // Flanking fortress banners positioned cleanly outside gatehouse & windows
   if(fort){
    const bannerXs=kind==='barracks'?[w*.22,w*.70]:[w*.21,w*.71]
    for(const x of bannerXs){
     line(c,'M'+x+' -48h13','#4c3d32',2.0)
     path(c,'M'+x+' -47h12v19l-6 4.5 -6 -4.5Z',kind==='hall'?'#8b3c42':'#425c73',ink,.85)
     line(c,'M'+(x+3.5)+' -40h5m-2.5 -2.5v9','#eed386',1.15)
    }
   }
  })
 })

 layer(c,'Cobertura e cumeeira',()=>{
  path(c,'M'+(ox+d*.5)+' '+(oy-h-rise-d*.23)+'l'+w+' '+w*.46+' '+(d*.5+4)+' '+(rise-d*.23+3)+' -'+w+' -'+w*.46+'Z',tiles[0],ink,1.1)
  roof(c,w,d,rise,h,ox,oy,seed,tiles)
  line(c,'M'+(ox+d*.5-3)+' '+(oy-h-rise-d*.23-1)+'l'+(w+6)+' '+(w+6)*.46,'#4b3d32',4.4)
  line(c,'M'+(ox+d*.5-2)+' '+(oy-h-rise-d*.23-2.5)+'l'+(w+4)+' '+(w+4)*.46,'#e4cfa888',1.3)
 })

 // Illuminated dormer window on pitched roofs (plus hoist beam for warehouse!)
 if(halfTimber&&kind!=='forge'&&(variant%2===0||kind==='warehouse')){
  layer(c,'Água-furtada',()=>{
   const x=ox+w*(kind==='warehouse'?.46:variant%3===0?.3:.58), y=oy-h-rise*.52+w*(kind==='warehouse'?.20:.13)
   path(c,'M'+(x-14)+' '+(y+2)+'l12 -22 22 10 -10 22Z',tiles[1],ink,1.3)
   path(c,'M'+(x-8)+' '+(y+1)+'l7 -13 12 5 -5 14Z','#d8c5a0',ink,1)
   if(kind==='warehouse'){
    // Open attic loft hatch + projecting cargo hoist beam, iron pulley wheel & hanging rope
    path(c,'M'+(x-3)+' '+(y+1)+'v-10l8 3.5v10Z','#3e291c',ink,.85)
    line(c,'M'+(x+1)+' '+(y-14)+'l-14 8','#4e3626',3.4)
    line(c,'M'+(x-1)+' '+(y-9)+'l-8 3','#5e412e',1.8)
    oval(c,x-12,y-6,3.0,3.0,'#3e3d3b')
    oval(c,x-12,y-6,1.1,1.1,'#96928b')
    line(c,'M'+(x-12)+' '+(y-3)+'v27','#cfb37c',1.4)
    // Suspended cargo bale / wooden hook at rope bottom
    path(c,'M'+(x-16)+' '+(y+24)+'h8l1 5h-10Z','#b38c58',ink,.75)
   }else{
    path(c,'M'+(x-2)+' '+(y-1)+'v-9l7 3v9Z','#f6ce7a',ink,.8)
    line(c,'M'+(x+1.5)+' '+(y-9)+'v9','#694b34',.9)
   }
  })
 }

 layer(c,'Detalhes de distrito',()=>{
  front(()=>{
   // Single cleanly mounted wrought-iron guild sign on the upper-right timber beam (never floating!)
   if(shop){
    const sx=kind==='forge'?2:w*.76
   const sy=kind==='forge'?-h*.78:-h*.57
   const dirSign=kind==='forge'?-1:1
   line(c,'M'+sx+' '+sy+'h'+(13*dirSign)+'m'+(-13*dirSign)+' 4l'+(6*dirSign)+' -4','#3c342e',1.9)
   const bx=kind==='forge'?sx-14:sx+2
   path(c,'M'+bx+' '+(sy+3)+'h12v13l-6 3.5 -6 -3.5Z',kind==='arms'?'#496778':kind==='defense'?'#8a593f':kind==='forge'?'#5c4132':'#9a6f45',ink,.95)
   if(kind==='forge'){
    path(c,'M'+(bx+2)+' '+(sy+9)+'h8l-1.5 3.5h-5Z','#f2be68','',0)
    line(c,'M'+(bx+4.5)+' '+(sy+12.5)+'v2.5m3 -2.5v2.5','#f2be68',1.1)
   }else if(kind==='arms'){
    line(c,'M'+(bx+3)+' '+(sy+13)+'l6 -7M'+(bx+9)+' '+(sy+13)+'l-6 -7','#eef2f4',1.3)
   }else if(kind==='defense'){
    path(c,'M'+(bx+3.5)+' '+(sy+6.5)+'h5v5l-2.5 2.5 -2.5 -2.5Z','#edd188','',0)
   }else{
    oval(c,bx+6,sy+9.5,2.8,2.8,'#f0d284')
    line(c,'M'+(bx+3)+' '+(sy+8.5)+'h6','#7c5838',.9)
   }
   }
   // Civic banners
   if(civic){
    for(const x of [w*.12,w*.84]){
     line(c,'M'+x+' -'+(h*.58)+'v-'+(h*.22),'#6a5c46',2.2)
     path(c,'M'+x+' -'+(h*.8)+'q8 -3 13 1l-2 15 -11 -4Z','#944846',ink,.85)
     line(c,'M'+(x+4)+' -'+(h*.73)+'h5','#e8ca80',1.1)
    }
   }else if(!fort&&kind!=='forge'&&kind!=='warehouse'){
    for(const x of [w*.14,w*.76]){
     path(c,'M'+x+' -'+(h*.55)+'l18 0 -2 5.5 -14 0Z','#785239',ink,.8)
     for(let i=0;i<7;i++)oval(c,x+2+i*2.2,-h*.55-1-(i%2)*2.2,2.1,1.6,i%3?'#6c9154':'#cb7c78')
    }
   }
  })
 })

 // Roof crown / chimney / fortified watch-lantern (never colliding with copper dome or keep watchtower!)
 const hasDome=kind==='bank'||kind==='congress'
 if(!hasDome&&kind!=='keep'){
  layer(c,'Chaminé ou campanário',()=>{
   const x=ox+w*(kind==='forge'?.28:.70)+d*.42
   const y=oy+w*(kind==='forge'?.13:.31)-h-rise*.76
   if(fort||civic){
    // Wide fortified crenellated watch-turret / stone bell-cote integrated cleanly onto the ridge
    const tw=kind==='barracks'?16:12
    path(c,'M'+x+' '+y+'l-'+tw+' -6v-20l'+tw+' 6 '+(tw+1)+' -6v20Z','#bab095',ink,1.1)
    // Crenellated stone parapet instead of a narrow pointy hat
    path(c,'M'+(x-tw-2)+' '+(y-25)+'l'+(tw+2)+' 6 '+(tw+3)+' -6v-5l-'+(tw+3)+' 6 -'+(tw+2)+' -6Z','#cfc5aa',ink,.95)
    for(let b=-tw;b<=tw;b+=7){
     path(c,'M'+(x+b-2)+' '+(y-30)+'h4v-5h-4Z','#d7cdb2',ink,.75)
    }
    path(c,'M'+(x-4)+' '+(y-10)+'v-9q4 -3.5 7.5 0v9Z','#f5cf7a',ink,.7)
   }else{
    // Broad stone/brick smelter stack for forge; tidy brick chimney for houses
    const cw=kind==='forge'?9.5:6
    const chimney=kind==='forge'?44:22
    path(c,'M'+x+' '+y+'l-'+cw+' -3v-'+chimney+'l'+(cw+1)+' 3.4 '+(cw)+' -3.4v'+chimney+'Z',kind==='forge'?'#8a6d59':'#9d765c',ink,1.05)
    for(let j=5;j<chimney;j+=5.5)line(c,'M'+(x-cw+1)+' '+(y-j)+'l'+cw+' 3 '+(cw-1)+' -3','#5d473b',.8)
    path(c,'M'+(x-cw-2)+' '+(y-chimney-3)+'l'+(cw+3)+' 4 '+(cw+2)+' -4 -'+(cw+2)+' -4Z','#56493f',ink,.9)
    if(kind==='forge')oval(c,x,y-chimney-3.5,cw*.55,1.8,'#ff943890')
    const smokeCount=kind==='forge'?6:3
    for(let s=0;s<smokeCount;s++){
     oval(c,x+2+s*5,y-chimney-9-s*7,4.8+s*2.3,3.2+s*1.3,kind==='forge'?'#cfc5b858':'#e5dfd244')
    }
   }
  })
 }

 // Position annex cleanly per architectural archetype:
 // - keep / hall: corner watchtower at left flank (zero overlap with front gatehouse!)
 // - civic (bank/congress/registry): mathematically centered on front grand entrance!
 // - shops: aligned cleanly with the open storefront window!
 const porticoW=kind==='congress'?68:kind==='bank'?54:44
 const annexOffset=kind==='keep'||kind==='hall'
  ? 12
  : civic
   ? w*.5-porticoW*.5
   : ['shop','arms','defense','workshop'].includes(kind)
    ? w*.16
    : w*.31
 buildingAnnex(c,kind,ox+annexOffset,oy+annexOffset*.46)

 // Copper dome seated cleanly atop ridge for bank & congress
 if(hasDome){
  const markX=ox+w*.46+d*.48
  const markY=oy+w*.21-h-rise-d*.18
  landmark(c,kind,markX,markY)
 }
}
