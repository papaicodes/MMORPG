import {grad,line,path,type Pen} from '../art'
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
 layer(c,'Sombra',()=>path(c,'M-101 -14l112 52 104 -46 49 -24 -19 -6 -64 17 -110 -3Z','#43392d45','',0))
 layer(c,'Fundação e piso',()=>path(c,'M-101 -16l110 51 102 -47 -107 -49Z','#918571'))
 layer(c,'Tábuas e esteios',()=>{
  path(c,'M-99 -16v-77L10 -43v78Z',grad(c,-100,10,34,'#c49e69','#8d603e','#785339'))
  path(c,'M10 35v-78l101 -47v78Z','#684a37')
  for(let i=0;i<=12;i++){
   const x=-99+i*9,y=-93+i*4.13
   line(c,'M'+x+' '+y+'v75',i%3?'#644733':'#c99a62',i%3?.8:1.35)
  }
  for(let i=1;i<16;i++){
   const x=10+i*6,y=35-i*2.79
   line(c,'M'+x+' '+y+'v-77',i%2?'#886448':'#50392d',.7)
   line(c,'M'+(x-1)+' '+(y-16)+'q2 -8 1 -21','#c0936655',.9)
  }
  path(c,'M15 29l92 -42v6L15 36Z','#a48f70')
  for(let i=0;i<7;i++)line(c,'M'+(16+i*13)+' '+(29-i*5.9)+'v5','#605c51',.9)
  for(const x of [36,78]){
   const y=35-(x-10)*.46
   path(c,'M'+x+' '+(y-36)+'v-18l17 -8v18Z','#392d2a')
   line(c,'M'+(x-2)+' '+(y-35)+'l21 -10','#c09165',2)
   for(let i=4;i<=12;i+=4)line(c,'M'+(x+i)+' '+(y-38-i*.46)+'v-15','#836043',1)
  }
  for(const [x,y] of [[-99,-16],[-67,-1],[-28,17],[10,35],[51,16],[111,-12]])line(c,'M'+x+' '+y+'v-78','#563e31',4)
 })
 layer(c,'Acesso e carga',()=>{
  path(c,'M-70 -2v-43l61 28v43Z',open?'#3f3028':'#805234')
  if(open){
   path(c,'M-49 7v-15l24 11v15Z','#b39258')
   for(let j=0;j<6;j++)line(c,'M'+(-47+j*4)+' '+(-6+j*1.82)+'v13','#d3af66',.8)
   line(c,'M-59 -5l30 14','#cfb179',2)
  }else{
   for(let j=0;j<8;j++)line(c,'M'+(-67+j*7.5)+' '+(-43+j*3.45)+'v42','#563e31',.9)
   line(c,'M-69 -2l60 -14M-69 -42l60 68','#b38455',3)
  }
 })
 layer(c,'Cobertura de madeira fendilhada',()=>{
  path(c,'M-105 -92l51 -66 113 52 -46 67Z','#806c4d')
  path(c,'M13 -39l46 -67 56 16Z','#a27c54')
  for(let row=0;row<10;row++){
   const x=-104+row*5,y=-92-row*6.5
   line(c,'M'+x+' '+y+'l115 53','#624d39',1.3)
   for(let col=0;col<10;col++){
    const a=x+col*11+(row%2?5:0)
    line(c,'M'+a+' '+(y+(a-x)*.46)+'l4 -5',col%3?'#ab9066':'#c2a378',.8)
   }
  }
  line(c,'M-53 -158l112 52 55 16M-104 -91l117 53','#584130',3.2)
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
