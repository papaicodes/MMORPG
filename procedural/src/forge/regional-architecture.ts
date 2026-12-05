import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

export function gatePortal(c:Pen){
 const arch='M-37 -7V-51Q-39 -80 0 -115Q38 -80 37 -51V-7'
 layer(c,'Sombra',()=>path(c,'M-56 -2L18 -17L97 -37L112 -24L60 1L-30 13Z','#302d324e','',0))
 layer(c,'Embasamento',()=>{
  for(let i=0;i<4;i++)path(c,'M-59 '+(-i*4)+'l54 19 65 -20 -56 -19Z',i%2?'#827991':'#a89bb6')
 })
 layer(c,'Vão dimensional',()=>{
  path(c,arch+'Z',grad(c,-32,32,18,'#233548','#397476','#9de3bd','#335553'),'#483f56',2)
  for(let i=0;i<9;i++){const y=-12-i*8;line(c,'M'+(-30+i*2)+' '+y+'q16 -13 35 -6t10 -4',i%2?'#a8e4bb90':'#2f687b80',1.2)}
 })
 layer(c,'Cantaria e cunhas',()=>{
  line(c,arch,'#4a4253',17)
  line(c,arch,'#9990a0',12)
  line(c,'M-41 -7v-46Q-40 -81 0 -117Q30 -93 38 -69','#cbbac1',2.1)
  for(let i=0;i<6;i++)for(const x of [-42,34])line(c,'M'+x+' '+(-13-i*8)+'l9 -1','#605968',1.3)
  for(const x of [-23,-12,0,12,23]){
   const y=-112+Math.abs(x)*.92
   line(c,'M'+x+' '+y+'l'+(-x*.2)+' 8','#554c60',1.05)
  }
  path(c,'M-8 -110L0 -125L8 -111L0 -102Z','#bc9b60')
  path(c,'M-4 -112L0 -120L4 -113L0 -108Z','#9de0b2','',0)
 })
 for(const x of [-49,49])layer(c,'Pilar '+x,()=>{
  path(c,'M'+(x-7)+' -5v-44l7 -8 7 7v44l-7 4Z',grad(c,x-7,x+7,2,'#bfb2b6','#8b8094','#584e64'))
  path(c,'M'+(x-4)+' -43l4 -7 4 6 -4 7Z','#a8dfb8')
 })
}

export function threshingBarn(c:Pen,open:boolean){
 const ink='#3a2b22'
 layer(c,'Sombra',()=>path(c,'M-112 -14l124 58 114 -50 54 -26 -20 -8 -70 18 -120 -3Z','#3c33274a','',0))
 layer(c,'Fundação e piso',()=>{
  path(c,'M-110 -17l120 55 112 -51 -118 -53Z','#978a75',ink,1.1)
  // Stone plinth foundation courses along bottom
  path(c,'M-108 -16v-8L11 31v8Z','#7d7362',ink,.8)
  path(c,'M11 39v-8l110 -51v8Z','#685f51',ink,.8)
 })
 layer(c,'Tábuas e esteios',()=>{
  // Front sunny wall (left) & shaded gable wall (right)
  path(c,'M-108 -23v-82L11 -50v82Z',grad(c,-110,12,38,'#cfa872','#966844','#7c5539'),ink,1.1)
  path(c,'M11 32v-82l110 -51v82Z',grad(c,11,121,0,'#7c5940','#644633'),ink,1.1)
  // Vertical planks with hand-painted woodgrain & weathered plank contrast
  for(let i=0;i<=13;i++){
   const x=-108+i*9.15, y=-105+i*4.22
   line(c,'M'+x+' '+y+'v81',i%3?'#5e412e':'#d9ab6e',i%3?.85:1.4)
   if(i<13)line(c,'M'+(x+4.2)+' '+(y+10)+'q1.5 18 -1 42','#4f362538',.95)
  }
  // Damp weathered base plank darkening along bottom edge
  path(c,'M-108 -23L11 32v-14L-108 -37Z','#3a291e36','',0)
  for(let i=1;i<18;i++){
   const x=11+i*6.1, y=32-i*2.83
   line(c,'M'+x+' '+y+'v-81',i%2?'#8f6a4b':'#4a3427',.78)
   line(c,'M'+(x-1)+' '+(y-18)+'q2 -8 1 -22','#cfa16e62',.95)
  }
  // Rustic wooden cartwheel resting cleanly on the ground line against the shaded right barn wall
  const wx=94,wy=-20
  oval(c,wx+1,wy+11.5,9.5,3.2,'#2d241c48')
  oval(c,wx,wy,9.0,11.5,'#5e402b')
  oval(c,wx,wy,6.8,8.8,'#7c5940')
  oval(c,wx,wy,2.1,2.6,'#483122')
  for(let sp=0;sp<6;sp++){
   const a=sp*Math.PI/3
   line(c,`M${wx} ${wy}l${Math.cos(a)*7.6} ${Math.sin(a)*9.8}`,'#563a27',1.25)
  }
  // Eaves cast shadow under roof overhang
  path(c,'M-108 -105L11 -50v10L-108 -95Z','#2d201846','',0)
  path(c,'M11 -50l110 -51v10L11 -40Z','#24191340','',0)
  // Side stone base plinth trim
  path(c,'M16 26l100 -46v7L16 33Z','#a79374',ink,.7)
  for(let i=0;i<8;i++)line(c,'M'+(18+i*13)+' '+(26-i*5.95)+'v6','#5e594d',.9)
  // Warm illuminated side barn windows with wooden mullions & cross-bars
  for(const x of [38,83]){
   const y=32-(x-11)*.464
   path(c,'M'+x+' '+(y-38)+'v-20l20 -9v20Z',grad(c,x,x+20,y-48,'#f7cf7e','#b87537','#492e1d'),ink,1)
   // Hay / beams glimpsed inside side window
   path(c,'M'+(x+2)+' '+(y-40)+'l16 -7v-5l-16 7Z','#d9b15e88','',0)
   line(c,'M'+(x-2)+' '+(y-37)+'l24 -11','#c8996b',2.2)
   for(let i=5;i<=15;i+=5)line(c,'M'+(x+i)+' '+(y-40-i*.46)+'v-17','#684933',1.1)
  }
  // Heavy vertical timber posts
  for(const [x,y] of [[-108,-23],[-73,-7],[-31,13],[11,32],[58,10],[121,-19]])line(c,'M'+x+' '+y+'v-82','#523a2c',4.3)
 })
 layer(c,'Acesso e interior do celeiro',()=>{
  // Large wide barn bay (isometric front plane)
  const bx=-80, by=-6, bw=74, bh=54
  const openingPath=`M${bx} ${by}v-${bh}l${bw} ${bw*.464}v${bh}Z`
  if(open){
   // Deep rich warmly lit barn interior!
   path(c,openingPath,grad(c,bx,bx+bw,by-bh,'#352319','#5a3a24','#2c1d15'),ink,1.35)
   c.save();c.clip(new Path2D(openingPath))
   // Perspective interior plank & straw-strewn floor
   path(c,`M${bx} ${by}l${bw} ${bw*.464} 0 -18 -${bw} -${bw*.464}Z`,grad(c,bx,bx+bw,by,'#8d6942','#b88c52','#694b30'),'',0)
   // Interior timber stalls & roof truss beams receding inward
   for(let i=1;i<4;i++){
    const px=bx+i*18, py=by+i*8.4
    line(c,`M${px} ${py-8}v-${bh}`,'#493121',2.6)
   }
   line(c,`M${bx} ${by-bh+10}l${bw} ${bw*.464}`,'#4f3524',3.2)
   // Hanging warm barn lantern casting richer golden sunbeam & pool over hay & sacks
   const lx=bx+bw*.48, ly=by-bh+22+bw*.22
   line(c,`M${lx} ${ly-14}v12`,'#3a291f',1.2)
   oval(c,lx,ly,4.2,4.6,'#fff6c4')
   oval(c,lx,ly+3,28,22,'#ffd16644')
   // Diagonal sun/hayloft light ray across the interior
   path(c,`M${bx+8} ${by-bh+6}l26 12 22 46 -28 -13Z`,'#ffe9a61e','',0)
   // Layered golden hay bales stacked inside with wispy straw highlights
   path(c,`M${bx+10} ${by-4}v-18l24 11v18Z`,'#cfa456',ink,.9)
   path(c,`M${bx+10} ${by-22}l11 -6 24 11 -11 6Z`,'#e8c373',ink,.8)
   for(let j=0;j<6;j++)line(c,`M${bx+13+j*3.8} ${by-20+j*1.75}v16`,'#a67d38',.85)
   // Loose straw wisps scattered on floor
   for(const [sx,sy] of [[bx+8,by-2],[bx+24,by+6],[bx+34,by+12],[bx+46,by+16]]){
    line(c,`M${sx} ${sy}l5 1.8m-3 -2.6l5 3.2`,'#e4c06e',.9)
   }
   // Second bale stacked atop
   path(c,`M${bx+16} ${by-20}v-13l18 8.5v13Z`,'#d6ad5e',ink,.85)
   path(c,`M${bx+16} ${by-33}l9 -5 18 8.5 -9 5Z`,'#edd085',ink,.75)
   // Grain sacks & oak barrel on right inside bay
   oval(c,bx+52,by+12,7.5,8.5,'#cbb382')
   oval(c,bx+60,by+17,7,8,'#d7c294')
   path(c,`M${bx+41} ${by+12}v-15q5 -3 10 0v15q-5 3 -10 0Z`,'#845a38',ink,.85)
   line(c,`M${bx+41} ${by+2}q5 2 10 0M${bx+41} ${by+7}q5 2 10 0`,'#3d3d3b',1.2)
   // Wooden pitchfork leaning against hay
   line(c,`M${bx+37} ${by+9}l6 -28`,'#6e4e32',1.6)
   line(c,`M${bx+41} ${by-19}l4 -6m-2 6l1 -7m2 7l4 -5`,'#8b9296',1.1)
   c.restore()
   // Warm golden light spilling onto barnyard floor outside
   path(c,`M${bx} ${by}l${bw} ${bw*.464} -14 14 -${bw} -${bw*.464}Z`,'#ffcf6e26','',0)
   // Heavy double barn doors swung wide open outward with iron strap hinges!
   path(c,`M${bx} ${by}v-${bh}l-18 11v${bh}Z`,'#825636',ink,1.1)
   line(c,`M${bx} ${by-bh}l-18 ${bh+11}M${bx} ${by}l-18 -${bh-11}`,'#543722',2)
   line(c,`M${bx} ${by-bh*.75}l-15 9M${bx} ${by-bh*.25}l-15 9`,'#343534',2.1)
   path(c,`M${bx+bw} ${by+bw*.464}v-${bh}l15 -9v${bh}Z`,'#6c462c',ink,1.1)
   line(c,`M${bx+bw} ${by+bw*.464-bh}l15 ${bh-9}`,'#472e1c',2)
   line(c,`M${bx+bw} ${by+bw*.464-bh*.75}l13 -7.5M${bx+bw} ${by+bw*.464-bh*.25}l13 -7.5`,'#343534',2)
  }else{
   // Closed reinforced double barn doors with X-bracing, iron hinges & hanging exterior lantern
   path(c,openingPath,'#855636',ink,1.2)
   for(let j=0;j<10;j++)line(c,`M${bx+3+j*7.2} ${by-bh+j*3.35}v${bh}`,'#563b2a',.9)
   line(c,`M${bx+bw*.5} ${by+bw*.232-bh}v${bh}`,'#3e291e',2.2)
   line(c,`M${bx} ${by}l${bw*.5} ${bw*.232-bh}M${bx} ${by-bh}l${bw*.5} ${bw*.232+bh}`,'#b98958',2.8)
   line(c,`M${bx+bw*.5} ${by+bw*.232}l${bw*.5} ${bw*.232-bh}M${bx+bw*.5} ${by+bw*.232-bh}l${bw*.5} ${bw*.232+bh}`,'#b98958',2.8)
   for(const fy of [-bh*.72,-bh*.26]){
    line(c,`M${bx} ${by+fy}l12 5.5M${bx+bw} ${by+bw*.464+fy}l-12 -5.5`,'#353635',2.3)
   }
   // Warm lantern above closed portal
   oval(c,bx+bw*.5,by+bw*.232-bh-6,3.5,4,'#ffe79e')
   oval(c,bx+bw*.5,by+bw*.232-bh-6,11,9,'#ffcb6134')
  }
 })
 layer(c,'Cobertura de madeira fendilhada',()=>{
  path(c,'M-116 -104l57 -73 125 57 -51 74Z',grad(c,-116,66,-177,'#9c7e54','#7e6443','#654f36'),ink,1.2)
  path(c,'M15 -46l51 -74 62 20Z','#9b744c',ink,1.15)
  const shingleTones=['#a78758','#8c6e49','#b69362','#7a6445','#8b7b52']
  for(let row=0;row<11;row++){
   const x=-114+row*5.2, y=-104-row*6.7
   line(c,'M'+x+' '+y+'l126 58','#4f3b2a',1.35)
   for(let col=0;col<11;col++){
    const a=x+col*11.2+(row%2?5:0), ay=y+(a-x)*.46
    const tone=shingleTones[(row*7+col*3)%shingleTones.length]
    path(c,`M${a} ${ay}l10 4.6 4.4 -5.8 -10 -4.6Z`,tone,'#4e3c2b55',.45)
    line(c,`M${a+1.5} ${ay-1}l4.2 -5.2`,col%3?'#c8ab7b80':'#dec19088',.8)
   }
  }
  // Ridge cap & heavy roof vergeboards
  line(c,'M-59 -177l125 57 62 20M-116 -104l131 58','#4e3828',4.0)
  line(c,'M-58 -178.5l124 56.5','#e7cca090',1.3)
 })
 layer(c,'Frontão e sótão de feno',()=>{
  // Gable triangle (right wall) drawn OVER roof base with timber planks, open hayloft window & hoist pulley beam!
  const gablePath='M15 -46L66 -120L128 -100Z'
  c.save();c.clip(new Path2D(gablePath))
  for(let i=1;i<12;i++){
   const gx=15+i*9.8
   line(c,'M'+gx+' -45V-122','#6b4c32',.88)
   line(c,'M'+(gx+1.5)+' -48V-118','#c59b6a48',.7)
  }
  // Eaves cast shadow along upper diagonal gable edges
  line(c,'M15 -46L66 -120L128 -100','#34241955',5.5)
  c.restore()
  // Open hayloft door with golden hay bales peeking out
  path(c,'M60 -68v-21l18 -8.2v21Z','#3a261a',ink,1)
  path(c,'M62 -69l14 -6.4v-8.5l-14 6.4Z','#dfb760','',0)
  line(c,'M62 -73l14 -6.4M66 -70v-8M72 -73v-8','#b68a3d',.8)
  // Timber sill & frame around hayloft
  line(c,'M58 -67l22 -10','#543a29',2.2)
  // Hoist beam jutting out above loft + iron pulley wheel + hanging rope
  line(c,'M66 -102l16 7.2','#4e3626',3.4)
  line(c,'M66 -95l10 -4','#5e412e',1.8)
  oval(c,80,-94,3.1,3.1,'#3f3d3b')
  oval(c,80,-94,1.1,1.1,'#8f8b85')
  line(c,'M80 -91v29','#ccb07a',1.35)
  // Heavy gable tie beam & vergeboards
  line(c,'M15 -46L128 -100','#543a29',3.2)
  line(c,'M15 -46L66 -120L128 -100','#4e3828',2.8)
 })
}

export function splitRail(c:Pen,mirror=false){
 c.save();c.scale(mirror?-1:1,1)
 layer(c,'Sombra das estacas',()=>path(c,'M-39 18l70 -35 20 -3 4 4 -79 38Z','#3b392f50','',0))
 layer(c,'Travessas',()=>{
  path(c,'M-41 8l80 -40 1 5 -79 42Z','#906b46')
  path(c,'M-39 -3l78 -40 1 6 -79 39Z','#ac8150')
  line(c,'M-39 -2l77 -40M-37 10l75 -38','#d0aa72',.85)
 })
 layer(c,'Estacas e ferragens',()=>{
  for(let i=0;i<9;i++){
   const x=-39+i*9.8,y=20-i*4.9,h=i%4===0?32:25+(i%3)*1.5
   path(c,'M'+x+' '+y+'v-'+(h-3)+'l2 -3 3 1 1 '+(h-1)+'Z',grad(c,x,x+6,0,'#aa8053','#78583d','#594639'))
   line(c,'M'+(x+1.3)+' '+(y-4)+'q1 -9 .5 -17','#cc9d695d',.66)
   if(i%2===0)for(const p of [10,21])path(c,'M'+(x+2)+' '+(y-p)+'l1 -.6 1 1 -1 .7Z','#4d4c42','',0)
  }
 })
 c.restore()
}
