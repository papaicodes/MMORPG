import {buildingAnnex} from './building-annex'
import {landmark} from './landmark'
import {grad,line,path,oval,rng,type Pen} from '../art'
import {layer} from './layers'
import {designs} from './building'

const cream='#f0e0bd', oak='#523629', oakHi='#8c6543', shade='#5c5040', ink='#3b2d24'

type WindowTone='warm'|'forge'|'civic'|'martial'

function warmWindow(c:Pen,x:number,y:number,w:number,h:number,tone:WindowTone,shutters:boolean,seed:number){
 c.save();c.translate(x,y)
 const archR=w*.46
 const outline=`M0 0V-${h-archR}q0 -${archR} ${w*.5} -${archR}t${w*.5} ${archR}V0Z`
 // Stone/timber recess frame with depth bevel
 path(c,`M-2.2 1.2V-${h-archR+1.5}q0 -${archR+2} ${w*.5+2.2} -${archR+2}t${w*.5+2.2} ${archR+2}V1.2Z`,tone==='civic'||tone==='martial'?'#9a8f7a':'#694a36',ink,1.15)
 path(c,outline,'#402f25',ink,1)

 c.save();c.clip(new Path2D(outline))
 // Warm illuminated interior behind glass instead of flat dead blue-grey
 const glow=tone==='forge'
  ? grad(c,0,w,h,'#ffcf77','#df7d35','#6d2f1e')
  : tone==='civic'
   ? grad(c,0,w,h,'#f7e4a8','#c4a46a','#596a74')
   : tone==='martial'
    ? grad(c,0,w,h,'#f2c574','#b8753e','#4c3a32')
    : grad(c,0,w,h,'#fbe4a6','#d89b52','#6c462c')
 c.fillStyle=glow
 c.fillRect(0,-h,w,h)

 // Interior depth suggestion: ceiling shadow, shelves/chandelier/books & draped curtains
 path(c,`M0 -${h}h${w}v${h*.26}H0Z`,'#2d1e1766','',0)
 // Warm inner glow halo (candle/hearth)
 oval(c,w*.52,-h*.42,w*.34,h*.24,tone==='forge'?'#ffe59b88':'#fff3c770')
 // Suggested interior furniture / shelves / candle silhouette
 if(tone==='civic'){
  // Stained arched tracery + chandelier
  oval(c,w*.5,-h*.62,w*.26,h*.14,'#d9c08755')
  line(c,`M${w*.5} -${h}v${h*.45}`,'#6a5539',1)
  oval(c,w*.5,-h*.54,2.8,1.5,'#ffe8a6')
 }else{
  // Bookshelf / interior beam / warm hearth silhouette
  line(c,`M1 -${h*.35}h${w-2}`,'#57392688',1.2)
  if(seed%2===0){
   // Draped curtains on sides of window
   path(c,`M0 -${h}h${w*.28}q-1 ${h*.45} -${w*.18} ${h*.72}L0 -${h*.22}Z`,tone==='martial'?'#7c3534aa':'#8f4c45aa','',0)
   path(c,`M${w} -${h}h-${w*.28}q1 ${h*.45} ${w*.18} ${h*.72}L${w} -${h*.22}Z`,tone==='martial'?'#7c3534aa':'#8f4c45aa','',0)
  }else{
   // Hanging lantern or jars on sill
   line(c,`M${w*.5} -${h}v${h*.34}`,'#3d2b1f',.9)
   oval(c,w*.5,-h*.62,2.2,2.5,'#fff2ba')
   for(let j=0;j<3;j++)path(c,`M${2+j*3.4} -1v-${3+(j%2)*2}h2.3v${3+(j%2)*2}Z`,'#543627aa','',0)
  }
 }
 // Subtle diagonal glass specular reflection + leaded mullions
 path(c,`M1 -${h*.72}L${w*.68} -${h}h${w*.22}L1 -${h*.5}Z`,'#fffbe83a','',0)
 line(c,`M${w*.5} 0v-${h}M0 -${h*.46}h${w}`,tone==='civic'?'#d8c7a3':'#694a36',1.15)
 line(c,`M${w*.26} 0v-${h*.86}M${w*.74} 0v-${h*.86}`,'#533a2c88',.6)
 c.restore()

 // Open wooden shutters with iron hinges
 if(shutters){
  for(const side of [-1,1]){
   const sx=side<0?-5.2:w+1.2
   path(c,`M${sx} -1v-${h-3}h4.2v${h-3}Z`,side<0?'#596e57':'#4a5d49',ink,.75)
   line(c,`M${sx+.6} -${h*.3}h3M${sx+.6} -${h*.7}h3`,'#32302d',.9)
  }
 }
 // Carved stone/wood sill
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
  // Wide open timber-framed smithy workshop bay revealing glowing furnace, anvil, quench tub & weapon rack
  const bx=w*.1, bw=w*.78, bh=Math.min(h*.54,48)
  // Deep interior room cavity
  path(c,`M${bx} 0v-${bh}h${bw}v${bh}Z`,grad(c,bx,bx+bw,0,'#2c1d18','#4c2b1e','#31211b'),ink,1.4)
  c.save()
  c.clip(new Path2D(`M${bx} 0v-${bh}h${bw}v${bh}Z`))
  // Interior stone floor receding inward
  path(c,`M${bx} 0l${bw} 0 -8 -16 -${bw-14} 0Z`,grad(c,bx,bx+bw,0,'#6e5645','#8b5937','#524237'),'',0)
  // Back stone hearth wall & glowing arched forge furnace
  const fx=bx+bw*.14, fw=bw*.34, fh=bh*.84
  path(c,`M${fx} -11v-${fh-6}l${fw*.2} -7h${fw*.6}l${fw*.2} 7v${fh-6}Z`,'#7b6c5d',ink,1)
  // Blazing furnace mouth
  path(c,`M${fx+4} -12q${fw*.4} -22 ${fw-8} 0Z`,'#2d140e',ink,.9)
  path(c,`M${fx+6} -12q${fw*.32} -17 ${fw-12} 0Z`,grad(c,fx+6,fx+fw-6,-14,'#ff6e26','#ffbf49','#ffec99'),'',0)
  // Warm firelight pool across smithy floor & ceiling
  oval(c,fx+fw*.5,-9,fw*.75,7,'#ff9b3a58')
  oval(c,fx+fw*.5,-24,fw*.6,14,'#ff8c3228')
  // Leather bellows next to furnace
  path(c,`M${fx+fw+1} -16l10 -6 4 6 -12 5Z`,'#7c5238',ink,.75)
  // Iron anvil on heavy oak stump (center-right)
  const ax=bx+bw*.59
  path(c,`M${ax-5} -3v-10h10v10Z`,'#7d5638',ink,.8)
  path(c,`M${ax-8} -13h16l-3 -4h-10Z`,'#474f56',ink,.8)
  path(c,`M${ax-11} -17l5 -2h12l4 2 -3 2h-13Z`,'#88949b',ink,.8)
  line(c,`M${ax-6} -17.5h12`,'#dce3e4',.9)
  // Quench barrel with water shimmer
  const qx=bx+bw*.8
  path(c,`M${qx-6} -2v-14h12v14Z`,'#6d4b33',ink,.8)
  oval(c,qx,-16,6,2.2,'#5e9699')
  line(c,`M${qx-6} -11h12M${qx-6} -6h12`,'#3d3f41',1)
  // Back wall weapon rack with gleaming blades
  const rx=bx+bw*.54
  line(c,`M${rx} -${bh*.78}h${bw*.36}`,'#5d402d',2)
  for(let i=0;i<4;i++){
   const sx=rx+4+i*7
   line(c,`M${sx} -${bh*.78}v17`,'#c9d1d4',1.6)
   line(c,`M${sx-2.5} -${bh*.64}h5`,'#b89254',1.2)
  }
  // Ceiling rafters
  for(let i=0;i<5;i++)line(c,`M${bx+i*bw/4} -${bh}v6`,'#3b281e',2)
  c.restore()
  // Heavy timber frame posts & overhead beam
  line(c,`M${bx} 0v-${bh}M${bx+bw} 0v-${bh}M${bx+bw*.48} -${bh}v${bh*.26}`,oak,4.2)
  line(c,`M${bx-2} -${bh}h${bw+4}`,oak,4.8)
  line(c,`M${bx-1} -${bh+1}h${bw+2}`,oakHi,1)
  // Knee braces
  line(c,`M${bx+2} -${bh-10}l10 -10M${bx+bw-2} -${bh-10}l-10 -10`,oak,2.4)
 }else if(kind==='shop'||kind==='arms'||kind==='defense'||kind==='workshop'){
  // Wide open guild/merchant arcade with warm lit shop interior, counter, shelves, wares & lantern
  const bx=w*.09, bw=w*.82, bh=Math.min(h*.48,44)
  const archW=bw*.56, doorW=bw*.34
  // Main open storefront window/arcade (left/center)
  path(c,`M${bx} -2v-${bh-6}q0 -8 ${archW*.5} -8t${archW*.5} 8V-2Z`,grad(c,bx,bx+archW,0,'#5d3c28','#8a5c38','#422a1d'),ink,1.3)
  c.save()
  c.clip(new Path2D(`M${bx} -2v-${bh-6}q0 -8 ${archW*.5} -8t${archW*.5} 8V-2Z`))
  // Warm interior glow
  c.fillStyle=grad(c,bx,bx+archW,-bh,'#fce1a1','#c48241','#5c3723')
  c.fillRect(bx,-bh-2,archW,bh)
  // Back wall shelves stocked with wares
  for(const sy of [-bh*.74,-bh*.52]){
   line(c,`M${bx+2} ${sy}h${archW-4}`,'#5a3b28',1.8)
   for(let i=0;i<6;i++){
    const ix=bx+5+i*(archW-12)/6
    if(kind==='arms'){
     line(c,`M${ix+2} ${sy}v-10`,'#d3dade',1.5)
     line(c,`M${ix} ${sy-3}h4`,'#c7a158',1)
    }else if(kind==='defense'){
     oval(c,ix+2,sy-4,3.2,4.2,i%2?'#8c5f3f':'#6c7e88')
    }else{
     const col=['#b85443','#5b8f74','#d8b159','#765f96','#c47a46'][i%5]
     path(c,`M${ix} ${sy}v-${5+(i%3)*2}h4.2v${5+(i%3)*2}Z`,col,ink,.45)
    }
   }
  }
  // Hanging warm lantern inside shop
  line(c,`M${bx+archW*.5} -${bh}v9`,'#3e2d22',1)
  oval(c,bx+archW*.5,-bh+12,4,4.5,'#fff1b5')
  oval(c,bx+archW*.5,-bh+12,10,9,'#ffda7d42')
  // Wooden shop counter with cloth runner & items
  path(c,`M${bx} -2v-15h${archW}v15Z`,grad(c,bx,bx+archW,0,'#8c613e','#6b482e'),ink,.9)
  path(c,`M${bx-1} -17h${archW+2}v3.2h-${archW+2}Z`,'#c59a69',ink,.7)
  path(c,`M${bx+archW*.32} -14h${archW*.36}v9l-${archW*.18} 3 -${archW*.18} -3Z`,kind==='arms'?'#4e6978':kind==='defense'?'#8b563b':'#9b443e','',0)
  // Foreground items resting on counter
  for(let i=0;i<4;i++)oval(c,bx+8+i*(archW-16)/3,-19,2.8,2.1,['#c95c41','#e3ba64','#658960','#b8c3c8'][i%4])
  c.restore()

  // Adjacent arched doorway (ajar, revealing warm hall & wooden door leaf swung inward)
  const dx=bx+archW+bw*.07
  const dOutline=`M${dx} 0v-${bh-9}q0 -9 ${doorW*.5} -9t${doorW*.5} 9V0Z`
  path(c,dOutline,grad(c,dx,dx+doorW,-bh,'#fbe3a3','#b97b3d','#4a2e1d'),ink,1.3)
  c.save();c.clip(new Path2D(dOutline))
  // Interior plank floor + warm hearth glow
  path(c,`M${dx} 0l${doorW} 0 -3 -10 -${doorW-6} 0Z`,'#8d643e','',0)
  oval(c,dx+doorW*.6,-bh*.45,doorW*.5,bh*.35,'#ffeaac55')
  // Half-open oak door leaf angled inward on left
  path(c,`M${dx} 0v-${bh-4}l${doorW*.46} 5v${bh-9}Z`,'#5b3d2c',ink,.9)
  for(let p=2;p<doorW*.42;p+=3.4)line(c,`M${dx+p} -2v-${bh-8}`,'#8e6844',.85)
  line(c,`M${dx} -${bh*.55}l${doorW*.44} 3M${dx} -10l${doorW*.44} 2`,'#353533',1.6)
  oval(c,dx+doorW*.37,-bh*.42,1.2,1.2,'#e8c470')
  c.restore()
  // Stone threshold step
  path(c,`M${dx-3} 0h${doorW+6}l-1 3h-${doorW+4}Z`,'#afa38c',ink,.75)
 }else if(civic){
  // Monumental arched grand entrance with double doors ajar revealing checkered marble hall, columns & golden vault/tribune
  const dw=w*.34, dx=w*.33, dh=Math.min(h*.52,52)
  const dOutline=`M${dx} 0v-${dh-dw*.42}q0 -${dw*.42} ${dw*.5} -${dw*.42}t${dw*.5} ${dw*.42}V0Z`
  path(c,`M${dx-3} 0v-${dh-dw*.42+2}q0 -${dw*.42+3} ${dw*.5+3} -${dw*.42+3}t${dw*.5+3} ${dw*.42+3}V0Z`,'#d4c8ac',ink,1.1)
  path(c,dOutline,grad(c,dx,dx+dw,-dh,'#f4dfa2','#9e875c','#45433b'),ink,1.3)
  c.save();c.clip(new Path2D(dOutline))
  // Checkered marble interior floor
  path(c,`M${dx} 0h${dw}l-4 -13h-${dw-8}Z`,'#d7cdb4','',0)
  for(let i=0;i<5;i++)if(i%2===0)path(c,`M${dx+i*dw/5} 0h${dw/5}l-1 -12h-${dw/5}Z`,'#6d695e88','',0)
  // Grand interior chandelier + arches
  line(c,`M${dx+dw*.5} -${dh}v14`,'#5d4b30',1.1)
  oval(c,dx+dw*.5,-dh+16,6,2.2,'#e2be69')
  oval(c,dx+dw*.5,-dh+17,11,9,'#fff0b552')
  if(kind==='bank'){
   // Gilded treasury bars & vault arch inside
   for(let gx=dx+8;gx<dx+dw-7;gx+=4.5)line(c,`M${gx} -13v-18`,'#c8a252',1.2)
   line(c,`M${dx+7} -22h${dw-14}`,'#c8a252',1.3)
  }else if(kind==='congress'){
   // Crimson banner + podium inside hall
   path(c,`M${dx+dw*.38} -34h${dw*.24}v18l-${dw*.12} 4 -${dw*.12} -4Z`,'#923d40','',0)
   path(c,`M${dx+dw*.34} -11h${dw*.32}v-7h-${dw*.32}Z`,'#b59d78',ink,.6)
  }else{
   // Tall scroll shelves inside registry
   for(const sy of [-18,-26,-34])line(c,`M${dx+6} ${sy}h${dw-12}`,'#6b5139',1.6)
  }
  // Double bronze-studded doors folded open on both sides
  path(c,`M${dx} 0v-${dh-7}l${dw*.24} 4v${dh-11}Z`,'#4f3628',ink,.85)
  path(c,`M${dx+dw} 0v-${dh-7}l-${dw*.24} 4v${dh-11}Z`,'#442e22',ink,.85)
  c.restore()
  // Ground flanking windows with warm glow
  for(const wx of [w*.1,w*.76])warmWindow(c,wx,-12,14,24,'civic',false,Math.round(wx))
 }else if(fort){
  // Fortified gatehouse arch with raised iron portcullis revealing lit guard room, braziers & spear rack
  const dw=w*.28, dx=w*.36, dh=Math.min(h*.58,46)
  const dOutline=`M${dx} 0v-${dh-dw*.44}q0 -${dw*.44} ${dw*.5} -${dw*.44}t${dw*.5} ${dw*.44}V0Z`
  path(c,`M${dx-3.5} 0v-${dh-dw*.44+2}q0 -${dw*.44+3.5} ${dw*.5+3.5} -${dw*.44+3.5}t${dw*.5+3.5} ${dw*.44+3.5}V0Z`,'#a59c87',ink,1.2)
  path(c,dOutline,grad(c,dx,dx+dw,-dh,'#e5aa57','#7a4b2c','#2d2520'),ink,1.3)
  c.save();c.clip(new Path2D(dOutline))
  // Stone hall floor & interior weapon table / spears
  path(c,`M${dx} 0h${dw}l-4 -12h-${dw-8}Z`,'#7b7365','',0)
  for(let i=0;i<3;i++)line(c,`M${dx+7+i*5} -12v-22`,'#9a8466',1.1)
  oval(c,dx+dw*.5,-20,10,8,'#ffb85255')
  // Iron portcullis raised halfway showing spikes
  for(let gx=dx+4;gx<dx+dw-2;gx+=5)line(c,`M${gx} -${dh}v${dh*.45}`,'#3c4044',1.4)
  for(let gy=-dh+6;gy<-dh*.56;gy+=6)line(c,`M${dx} ${gy}h${dw}`,'#3c4044',1.3)
  c.restore()
  // Wall sconces / torches beside gate
  for(const tx of [dx-7,dx+dw+7]){
   line(c,`M${tx} -16v-12`,'#4d3b2c',2)
   oval(c,tx,-30,2.8,3.8,'#ffaa3b')
   oval(c,tx,-30,7,7,'#ffbe5544')
  }
  for(const wx of [w*.12,w*.74])warmWindow(c,wx,-12,13,21,'martial',false,Math.round(wx))
 }else if(kind==='warehouse'){
  // Wide open cargo archway revealing stacked barrels, grain sacks, crates & overhead beams
  const dw=w*.42, dx=w*.29, dh=Math.min(h*.64,45)
  path(c,`M${dx} 0v-${dh}h${dw}v${dh}Z`,grad(c,dx,dx+dw,-dh,'#402d20','#6b482d','#2b1e16'),ink,1.4)
  c.save();c.clip(new Path2D(`M${dx} 0v-${dh}h${dw}v${dh}Z`))
  path(c,`M${dx} 0h${dw}l-6 -14h-${dw-12}Z`,'#7c6348','',0)
  // Warm interior hanging lamp
  line(c,`M${dx+dw*.5} -${dh}v10`,'#38281c',1)
  oval(c,dx+dw*.5,-dh+12,3.5,3.5,'#ffebb0')
  oval(c,dx+dw*.5,-dh+12,14,11,'#ffd27538')
  // Stacked barrels & crates inside
  path(c,`M${dx+5} -2v-15h13v15Z`,'#9d754a',ink,.8)
  line(c,`M${dx+5} -17l13 15M${dx+18} -17l-13 15`,'#6e4e2e',.9)
  path(c,`M${dx+21} -2v-17h12v17Z`,'#865c3a',ink,.8)
  line(c,`M${dx+21} -13h12M${dx+21} -7h12`,'#40403e',1.2)
  // Grain sacks
  oval(c,dx+dw-10,-7,7,6,'#ccb483')
  oval(c,dx+dw-12,-14,5.5,5,'#d9c395')
  c.restore()
  // Open double cargo doors folded outward cleanly clear of the beam
  path(c,`M${dx} 0v-${dh}l-12 -3v${dh}Z`,'#7a5436',ink,.95)
  line(c,`M${dx} -${dh}l-12 ${dh-3}M${dx} 0l-12 -${dh+3}`,'#503622',1.2)
  path(c,`M${dx+dw} 0v-${dh}l11 -3v${dh}Z`,'#66452c',ink,.95)
  line(c,`M${dx+dw} -${dh}l11 ${dh-3}`,'#442c1c',1.2)
 }else{
  // Lodge / Town-court: cozy half-open residential door with warm foyer, rug, stairs & flanking lit windows
  const dw=Math.max(18,w*.21), dx=w*.39, dh=Math.min(h*.48,42)
  const dOutline=`M${dx} 0v-${dh-dw*.44}q0 -${dw*.44} ${dw*.5} -${dw*.44}t${dw*.5} ${dw*.44}V0Z`
  path(c,`M${dx-2.5} 0v-${dh-dw*.44+1.5}q0 -${dw*.44+2.5} ${dw*.5+2.5} -${dw*.44+2.5}t${dw*.5+2.5} ${dw*.44+2.5}V0Z`,'#6d4d37',ink,1.1)
  path(c,dOutline,grad(c,dx,dx+dw,-dh,'#fce4a6','#cc8b47','#5b3822'),ink,1.2)
  c.save();c.clip(new Path2D(dOutline))
  // Foyer floor, woven rug & hearth glow
  path(c,`M${dx} 0h${dw}l-3 -10h-${dw-6}Z`,'#986e46','',0)
  path(c,`M${dx+5} -1h${dw-10}l-2 -7h-${dw-14}Z`,'#a34843','',0)
  // Interior staircase hint
  for(let s=0;s<4;s++)path(c,`M${dx+dw*.48} -${10+s*5}h${dw*.46}v3h-${dw*.46}Z`,'#6a4830','',0)
  // Ajar oak door leaf
  path(c,`M${dx} 0v-${dh-4}l${dw*.48} 4v${dh-8}Z`,'#64432e',ink,.9)
  for(let p=2;p<dw*.44;p+=3.2)line(c,`M${dx+p} -2v-${dh-8}`,'#956e48',.8)
  oval(c,dx+dw*.4,-dh*.42,1.1,1.1,'#ebd07f')
  c.restore()
  // Warm entry lantern & stone step
  path(c,`M${dx-3} 0h${dw+6}l-1 3.2h-${dw+4}Z`,'#a99e89',ink,.75)
  line(c,`M${dx+dw+3} -${dh-4}h5v5`,'#3b332d',1.3)
  oval(c,dx+dw+8,-dh+3,2.5,3,'#ffe596')
  oval(c,dx+dw+8,-dh+3,7,6,'#ffdc7a38')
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
   line(c,'M'+(a+.7)+' '+(bottom+1.2)+'q3 -1 '+Math.max(0,b-a-1.6)+' 0','#ecd2a475',.75)
  }
 }
 // Subtle ridge shading & eaves drip highlight
 path(c,'M0 0h'+width+'v4H0Z','#2b211b44','',0)
 c.restore()
}

export function quarterHouse(c:Pen,kind:string,seed:number){
 const plan=designs[kind];if(!plan)return
 // Generous architectural scale (+18% presence) with deeper roofs and visible interiors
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
  // Main plaster or stone wash with vertical depth gradient
  c.fillStyle=dark
   ? grad(c,0,0,-h,'#baa786','#cbb796','#a89678')
   : grad(c,0,0,-h,'#e6d0a4','#f3e0b8','#d8c092')
  c.fillRect(0,-h,n,h)
  // Stone plinth / full ashlar masonry
  c.fillStyle=dark?'#837a6b':'#a49a84'
  c.fillRect(0,-base,n,base)
  for(let row=0;row<base/6;row++)for(let x=-(row%2)*7;x<n;x+=14){
   const a=Math.max(0,x),b=Math.min(n,x+13.8),y=-row*6
   path(c,'M'+a+' '+y+'l.5 -5.6L'+(b-.6)+' '+(y-5.5)+'L'+b+' '+(y-.5)+'Z',(dark?['#8c8373','#968b78','#7d7669']:['#bfb39a','#cabfa4','#b2a68d'])[Math.floor(rand()*3)],'#635c4e',.38)
  }
  // Subtle plaster weathering / corner quoins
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
   // Floor belt course beam with cast shadow beneath
   const midY=-(variant%2?h*.54:h*.5)
   line(c,'M0 '+(midY+3)+'h'+n,'#3a2c2238',4)
   line(c,'M0 '+midY+'h'+n,oak,4.2)
   line(c,'M0 '+(midY-1)+'h'+n,oakHi,.9)
   line(c,'M0 -14h'+n,oak,3.4)
  }else{
   // Dressed stone quoins at wall corners & horizontal stringcourse
   for(let q=0;q<h;q+=12){
    const qw=(q/12)%2===0?8:5
    path(c,'M0 -'+q+'h'+qw+'v-10h-'+qw+'Z',dark?'#a29884':'#cfc3a8','#5d5648',.5)
    path(c,'M'+(n-qw)+' -'+q+'h'+qw+'v-10h-'+qw+'Z',dark?'#a29884':'#cfc3a8','#5d5648',.5)
   }
   line(c,'M0 -'+h*.52+'h'+n,dark?'#a99f89':'#dfd2b5',3.4)
   line(c,'M0 -'+(h*.52-2)+'h'+n,'#524a3d55',1.5)
  }
  // Eaves cast shadow across top of wall
  path(c,'M0 -'+h+'h'+n+'v10H0Z','#2b211a42','',0)

  // Upper floor warm windows with interior glow
  const upperCount=masonry?4:variant%3===0?3:4
  const winY=-h*.57
  for(let i=0;i<upperCount;i++){
   const wx=(i+.5)*n/upperCount-6.5
   warmWindow(c,wx,winY,masonry?12:13,Math.min(h*.31,26),winTone,!masonry&&!isFront,seed+i)
  }
  // Side ground floor windows (front ground floor has richGroundInterior!)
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
   // Gable triangle with timber framing & illuminated attic window
   path(c,'M0 -'+h+'L'+d*.5+' -'+(h+rise)+'L'+d+' -'+h+'Z',civic?'#c5b89a':'#d4c09c',ink,1.1)
   if(!fort&&!civic){
    line(c,'M2 -'+h+'h'+(d-4)+'m-'+d*.5+' 0v-'+rise,oak,3)
    line(c,'M'+d*.24+' -'+h+'l'+d*.26+' -'+rise*.52+'m'+d*.26+' '+rise*.52+'l-'+d*.26+' -'+rise*.52,oak,2.2)
   }
   warmWindow(c,d*.5-6.5,-h-6,13,Math.min(rise*.48,22),winTone,false,seed+99)
   // Heavy gable vergeboards
   line(c,'M-3 -'+(h-2)+'L'+d*.5+' -'+(h+rise+2)+'L'+(d+3)+' -'+(h-2),oak,4)
  })
 })

 layer(c,'Portal e interiores',()=>{
  front(()=>{
   richGroundInterior(c,kind,w,h,civic,fort)
   // Upper wooden balcony with balustrade on residential lodges
   if(kind==='lodge'||kind==='town-court'){
    const bx=w*.26, bw=w*.48, by=-h*.5
    path(c,'M'+bx+' '+by+'h'+bw+'v5h-'+bw+'Z','#6c4b34',ink,.9)
    path(c,'M'+(bx+1)+' '+(by-12)+'h'+(bw-2)+'v2.4h-'+(bw-2)+'Z','#8c6340',ink,.75)
    for(let rx=bx+4;rx<bx+bw-3;rx+=6.5)line(c,'M'+rx+' '+(by-10)+'v10','#5d3f2b',1.6)
   }
   // Barracks banners flanking gate
   if(kind==='barracks'||kind==='hall'){
    for(const x of [w*.16,w*.73]){
     line(c,'M'+x+' -48h16','#4c3d32',2.2)
     path(c,'M'+x+' -47h15v21l-7.5 5 -7.5 -5Z',kind==='hall'?'#8a3e44':'#475f74',ink,.9)
     line(c,'M'+(x+4.5)+' -40h6m-3 -2.5v10','#ebd084',1.2)
    }
   }
  })
 })

 layer(c,'Cobertura e cumeeira',()=>{
  // Back slope peak silhouette
  path(c,'M'+(ox+d*.5)+' '+(oy-h-rise-d*.23)+'l'+w+' '+w*.46+' '+(d*.5+4)+' '+(rise-d*.23+3)+' -'+w+' -'+w*.46+'Z',tiles[0],ink,1.1)
  roof(c,w,d,rise,h,ox,oy,seed,tiles)
  // Ridge cap tiles & gilded finial studs
  line(c,'M'+(ox+d*.5-3)+' '+(oy-h-rise-d*.23-1)+'l'+(w+6)+' '+(w+6)*.46,'#4b3d32',4.4)
  line(c,'M'+(ox+d*.5-2)+' '+(oy-h-rise-d*.23-2.5)+'l'+(w+4)+' '+(w+4)*.46,'#e4cfa888',1.3)
 })

 // Illuminated dormer window on pitched roofs
 if(halfTimber&&kind!=='forge'&&variant%2===0){
  layer(c,'Água-furtada',()=>{
   const x=ox+w*(variant%3===0?.3:.58), y=oy-h-rise*.52+w*.13
   path(c,'M'+(x-14)+' '+(y+2)+'l12 -22 22 10 -10 22Z',tiles[1],ink,1.3)
   path(c,'M'+(x-8)+' '+(y+1)+'l7 -13 12 5 -5 14Z','#d8c5a0',ink,1)
   path(c,'M'+(x-2)+' '+(y-1)+'v-9l7 3v9Z','#f4ca78',ink,.8)
   line(c,'M'+(x+1.5)+' '+(y-9)+'v9','#694b34',.9)
  })
 }

 layer(c,'Detalhes de distrito',()=>{
  front(()=>{
   // Hanging wrought-iron guild sign for shops/workshops
   if(shop&&kind!=='forge'){
    const sx=w*.83, sy=-h*.56
    line(c,'M'+sx+' '+sy+'h14m-14 4l6 -4','#3c342e',1.8)
    path(c,'M'+(sx+3)+' '+(sy+3)+'h11v12l-5.5 3 -5.5 -3Z',kind==='arms'?'#4e6b78':kind==='defense'?'#8a593f':'#9a6f45',ink,.9)
    oval(c,sx+8.5,sy+9,2.4,2.4,'#edd085')
   }
   // Civic banners
   if(civic){
    for(const x of [w*.12,w*.84]){
     line(c,'M'+x+' -'+(h*.58)+'v-'+(h*.22),'#6a5c46',2.2)
     path(c,'M'+x+' -'+(h*.8)+'q8 -3 13 1l-2 15 -11 -4Z','#944846',ink,.85)
     line(c,'M'+(x+4)+' -'+(h*.73)+'h5','#e5c77e',1.1)
    }
   }else if(!fort&&kind!=='forge'&&kind!=='warehouse'){
    // Lush window flowerboxes on upper floor
    for(const x of [w*.14,w*.76]){
     path(c,'M'+x+' -'+(h*.55)+'l18 0 -2 5.5 -14 0Z','#785239',ink,.8)
     for(let i=0;i<7;i++)oval(c,x+2+i*2.2,-h*.55-1-(i%2)*2.2,2.1,1.6,i%3?'#6c9154':'#cb7c78')
    }
   }
  })
 })

 layer(c,'Chaminé ou campanário',()=>{
  const x=ox+w*.72+d*.42, y=oy+w*.32-h-rise*.76
  if(fort||civic){
   // Proportional stone belfry/lantern spire integrated into roofline
   path(c,'M'+x+' '+y+'l-11 -5v-26l11 5 12 -6v26Z','#b8ac91',ink,1.1)
   path(c,'M'+(x-13)+' '+(y-30)+'l13 -24 14 23 -14 7Z',tiles[0],ink,1.1)
   path(c,'M'+(x-4)+' '+(y-11)+'v-10q4 -4 7 0v10Z','#f2ca78',ink,.7)
  }else{
   const chimney=kind==='forge'?42:22
   path(c,'M'+x+' '+y+'l-6 -2.5v-'+chimney+'l7 2.8 6 -2.8v'+chimney+'Z','#9d765c',ink,1.05)
   for(let j=4;j<chimney;j+=5)line(c,'M'+(x-5)+' '+(y-j)+'l6 2.5 5 -2.5','#685042',.8)
   path(c,'M'+(x-8)+' '+(y-chimney-3)+'l9 3.5 8 -3.5 -8 -3.5Z','#5f5146',ink,.9)
   // Subtle rising hearth/forge smoke wisps
   const smokeCount=kind==='forge'?5:3
   for(let s=0;s<smokeCount;s++){
    oval(c,x+2+s*4.5,y-chimney-9-s*7,4.5+s*2.1,3+s*1.2,kind==='forge'?'#c9bfb255':'#e5dfd244')
   }
  }
 })

 const elevated=kind==='bank'||kind==='congress'
 buildingAnnex(c,kind,ox+w*.31,oy+w*.31*.46)
 const markX=elevated?ox+w*.34+d*.5:kind==='forge'?ox+w*.04:ox+w*.16
 const markY=elevated?oy+w*.15-h-rise-d*.18:kind==='forge'?oy-h*.36:oy+w*.08
 landmark(c,kind,markX,markY)
}
