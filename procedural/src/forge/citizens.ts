import {garmentOutline,tailoring} from './citizen-tailoring'
import {gait} from './motion'
import {grad,line,oval,path,type Pen} from '../art'
import type {Action} from '../actors'
import {layer} from './layers'

export const trades=['Mestre de Habilidades','Capitã da Guarda','Arauto','Intendente','Emissária','Senescal','Tesoureira','Ferreiro','Armeira','Coureiro','Boticária','Banqueiro','Tratadora','Cuidadora','Pregoeiro','Chanceler','Escrivã','Guardiã','Gurgel','Guarda','Mercador']
const uniforms=['#5b687e','#657d84','#963e45','#9d7652','#688c88','#63576d','#856c89','#80513d','#53777d','#926546','#768459','#536477','#998665','#789182','#a8583f','#735a7b','#637a84','#5b7082','#a99161','#677d83','#955f46']
const female=new Set([1,4,6,8,10,12,13,16,17,20])
const military=new Set([0,1,8,17,19])
const robes=new Set([2,4,5,6,10,11,15,16])
const heavy=new Set([7,8,9,18])
const elder=new Set([0,5,11,15,18])
const skinTones=['#e6b38b','#bf886b','#9f6954','#db9a75','#bd8365']
const hairTones=['#5b3b2b','#3a302c','#8d6650','#6e4b35','#a18c72']

/** Profession anatomy is independently rigged: none of the citizen silhouettes inherit the hero's sword. */
export function citizen(c:Pen,id:number,dir:number,action:Action,frame:number){
 id=((Math.floor(id)%trades.length)+trades.length)%trades.length
 const a=dir*Math.PI/4,front=Math.sin(a),side=Math.cos(a),profile=Math.abs(side),back=front<-.18
 const fit=tailoring[id]
 const woman=female.has(id),armored=military.has(id),robe=robes.has(id),work=heavy.has(id)
 const guard=id===1||id===17||id===19,merchant=id===20||id===3
 const old=elder.has(id)
 const tone=skinTones[(id*3+2)%skinTones.length],hair=hairTones[(id*7+1)%hairTones.length],cloth=uniforms[id],trim=armored?'#d4b16e':'#d2b28b'
 const phase=frame*Math.PI/4,t=frame/7,moving=action==='walk'||action==='run',stride=moving?Math.sin(phase)*(action==='run'?8:5):0
 const hurt=action==='hurt'||action==='stun',attack=['slash','heavy','diagonal','charge'].includes(action)
 const bodyHeight=fit.stature
 const bodyWidth=woman?.93:1
 const project=(x:number,y:number,z:number)=>({x:x*front+z*side,y:-y+(z*front-x*side)*.32})
 const drawAt=(x:number,y:number,z:number,draw:()=>void)=>{const p=project(x,y,z);c.save();c.translate(p.x,p.y);draw();c.restore()}
 const polygon=(d:string,color:string|CanvasGradient,w=.7)=>path(c,d,color,'#463831',w)
 const segment=(name:string,ax:number,ay:number,az:number,bx:number,by:number,bz:number,width:number,color:string,highlight:string)=>{
  const p=project(ax,ay,az),q=project(bx,by,bz),len=Math.hypot(q.x-p.x,q.y-p.y)
  layer(c,name,()=>{c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x)-Math.PI/2)
   polygon(`M${-width} -1Q0 -3 ${width} -1L${width*.82} ${len}Q0 ${len+2} ${-width*.85} ${len}Z`,grad(c,-width,width,7,highlight,color,'#554538'))
   line(c,`M${-width*.6} 2Q${-width} ${len*.5} ${-width*.55} ${len-1}`,'#f2ccaa70',.6)
  },p.x,p.y)
 }
 c.save();c.scale(bodyWidth*(side<0?-1:1),bodyHeight)
 if(action==='dead'){c.translate(0,10);c.rotate(-1.35)}
 else if(hurt)c.rotate(-.24*Math.sin(Math.PI*t))
 const bounce=moving?Math.abs(Math.sin(phase))*1.3:Math.sin(phase)*.45
 const heel=(s:number)=>{const step=moving?gait(phase,s,action==='run'):{forward:0,lift:0};return {x:s*fit.waist*.54,y:4+step.lift,z:step.forward+s*2}}
 const leg=(s:number)=>{const h=heel(s),kneeZ=h.z*.44+1+h.y*.17
  segment('Calça '+s,s*fit.waist*.55,40+bounce,0,s*fit.waist*.59,22+h.y*.32,kneeZ,3.8,id===18?'#776846':'#5a514c','#9d866f')
  segment('Bota '+s,s*fit.waist*.59,22+h.y*.32,kneeZ,h.x,h.y,h.z,3.3,'#644b3c','#947051')
  layer(c,'Sapato '+s,()=>drawAt(h.x,h.y,h.z,()=>polygon('M-3 -1L3 -2L6 1Q7 4 2 4L-4 3Z','#573e33')))
 }
 const gesturing=action==='idle'||action==='guard'
 const working=id===7||id===8||id===9
 const reading=[4,5,6,11,15,16].includes(id)
 const wave=Math.sin(phase)
 function wrist(lane:number){
  const swing=moving?-lane*stride*.7:attack?Math.sin(Math.PI*t)*7:0
  const gesture=gesturing&&lane===1?(working?2+wave*2.8:id===14?3+wave*3.3:reading?4+wave*.65:id===10?3+wave*1.5:wave*.8):0
  return {x:lane*(fit.shoulder+1.9)-lane*gesture*.32,y:42+bounce+gesture+swing*.24,z:swing+Math.max(0,gesture)*1.12}
 }
 const arm=(s:number)=>{
  const hand=wrist(s)
  const sh=s*(fit.shoulder-1),el=s*(fit.shoulder+1.4),elbowZ=hand.z*.32
  segment('Manga '+s,sh,65+bounce,fit.lean,el,51+bounce,elbowZ,guard?5.1:merchant?4.8:3.7,guard?'#52636c':cloth,trim)
  if(guard)layer(c,'Ombreira '+s,()=>drawAt(sh,65+bounce,fit.lean,()=>{
   const metal=grad(c,-7,7,6,'#c0c2b1','#748591','#434c56')
   polygon(id===1?'M-7 -4Q0 -11 9 -4L10 4L5 9L-8 5Z':'M-6 -4Q0 -8 6 -4L8 3L5 7L-7 4Z',metal)
   line(c,'M-5 -3Q0 -6 6 -3',trim,1.25)
  }))
  segment('Antebraço '+s,el,51+bounce,elbowZ,hand.x,hand.y,hand.z,2.8,work?'#74563f':tone,work?'#a17d53':'#f1c39c')
 }
 const hand=(lane:number)=>{const w=wrist(lane)
  layer(c,'Mão '+lane,()=>drawAt(w.x,w.y,w.z,()=>{
   polygon('M-2.1 -1.4Q.5 -2.5 2.3 -1L3.2 1.4Q2.9 2.8 1.7 2.6L.9 4.1Q-1.4 4.8 -2.5 2.7Z',tone,.62)
   line(c,'M-.9 2l-.1 1.4M.4 1.9v1.1','#805444',.38)
  }))
 }
 const torso=()=>layer(c,'Traje do ofício',()=>drawAt(0,66+bounce,fit.lean,()=>{
  c.scale(.65+Math.abs(front)*.35,1)
  const outline=garmentOutline(fit)
  polygon(outline,grad(c,-fit.shoulder,fit.shoulder,fit.length*.65,'#e4c698',cloth,'#473b3b'))
  c.save();c.clip(new Path2D(outline))
  const folds=fit.cut==='plate'?2:fit.cut==='robe'?5:4
  for(let i=0;i<folds;i++){
   const x=(i-(folds-1)/2)*fit.hem*.36
   const hem=x*1.17, bottom=fit.length-2
   path(c,`M${x} 15Q${x-2} 24 ${hem-2} ${bottom}L${hem+1} ${bottom}Q${x+.8} 25 ${x} 15Z`,'#3024264b','',0)
   line(c,`M${x+1.3} 18Q${x+2} 27 ${hem+.8} ${bottom-2}`,'#f6d9aa48',.7)
  }
  if(!back&&fit.cut==='vest'){
   polygon('M-8 0L-4 -2L1 10L-4 6L-6 10Z','#493733',.5)
   polygon('M7 0L4 -2L0 10L4 6L6 10Z','#80644b',.5)
   for(let y=11;y<fit.length-4;y+=4)oval(c,0,y,.65,.55,trim)
  }
  if(!back&&fit.cut==='coat')line(c,`M-1 3Q2 14 0 ${fit.length-1}`,trim,1)
  if(fit.cut==='apron')line(c,`M-5 -1Q-5 13 -9 ${fit.length-4}M5 -1Q5 13 9 ${fit.length-4}`,'#e9bd826c',.7)
  c.restore()
  if(merchant){polygon('M-3 0L4 -1L2 18L7 41L0 35L-5 41L-2 18Z','#dfbb83');line(c,'M-11 15L-9 39M11 15L12 39','#e5c68d',1.4);for(let y=8;y<=22;y+=7)oval(c,3,y,.8,.8,'#f2d9a0')}
  if(robe){polygon('M-6 17Q0 20 6 17L10 40L-10 40Z',cloth);line(c,'M-7 31Q-1 34 7 31',trim,1)}
  if(woman&&!robe&&!guard&&!merchant){polygon('M-7 19Q0 23 7 19L12 39Q0 46 -12 39Z',cloth);line(c,'M-9 36Q0 41 9 36',trim,.9)}
  else if(work){polygon('M-7 12Q0 16 8 12L10 29L-10 29Z',id===7?'#bd8a5d':'#a77852');line(c,'M-3 14v12M4 14v12','#e2b98a',.8)}
  if(id===1){
   polygon('M-12 -1Q0 -5 12 -1L11 15Q6 22 0 24L-11 17Z',grad(c,-12,12,11,'#b6b7aa','#788692','#475566'))
   polygon('M-7 3L0 -1L7 3L5 12L0 17L-5 12Z','#594859',.65)
   line(c,'M-9 5l-.5 9 9.5 7 9 -6 1 -10m-14 9 4 -7 4 7',trim,1.18)
  }
  else if(id===17){
   polygon('M-8 -2Q0 -6 8 -2L11 10L9 18L0 22L-9 18L-11 10Z',grad(c,-10,10,14,'#adb9bd','#61798a','#433f58'))
   polygon('M-2 3L0 -.5L2 3L1 8L0 9L-1 8Z','#70b7c1',.76)
   for(const x of [-5,5])line(c,`M${x} 1l${x*.24} 8l${-x} 9`,trim,.88)
  }
  else if(armored){polygon(guard?'M-12 0L12 0L13 15L0 23L-13 15Z':'M-8 1L8 1L10 15L0 20L-9 14Z','#68747a');polygon('M-7 1L0 0L5 16L0 18Z','#a2a6a0');line(c,'M-9 5l18 0M-8 11l16 1',trim,1.35);if(guard)polygon('M-5 2L0 -2L5 2L4 13L0 17L-4 13Z','#c7a35d')}
  else {line(c,back?'M-6 1L5 18':'M6 1L-5 18','#e1c39c',1.15);if(!robe)line(c,'M-6 18q6 3 12 0','#70533f',1.4)}
  if(id===11||id===6){polygon('M-8 16L-3 13L5 15L9 23L-8 23Z','#9c815a');line(c,'M0 14v8',trim,.9)}
 }))
 const face=()=>layer(c,'Cabeça e cabelo',()=>drawAt(0,77+bounce,fit.lean,()=>{
  const jaw=fit.chin,nose=fit.nose,eye=profile>.64?1.85:0
  const faceOutline=profile>.67
   ?`M-5.4 -4.5Q-6 -10 -1 -10Q4 -10 4.3 -4L${4.2+nose} -.2L4.4 1.6L4.2 4Q3.6 ${jaw+1.6} -.4 ${jaw+2}Q-4 4 -5.4 .9Z`
   :`M-5 -5Q-6 -10 0 -10Q6 -10 5.6 -4L5.1 3Q3.8 ${jaw+2} 0 ${jaw+2}Q-3 ${jaw+2} -5.1 3Z`
  polygon(faceOutline,grad(c,-5,5,2,'#f4c599',tone,back?hair:'#945f4d'))
  if(!back){
   const blinking=gesturing&&frame===(id*5+3)%8
   polygon('M-5 -3Q-7 -3 -6 1Q-5 2 -4.4 .7Z',tone,.4)
   path(c,'M-4 1Q-2 2 -1 4l2 2Q-2 7 -4 4Z','#8d5b4c56','',0)
   for(const x of profile>.66?[eye]:[-2,2]){
    line(c,`M${x-1} -3.2q1.1 -.54 2 .08`,hair,.52)
    line(c,`M${x-.9} -1.9q1 ${blinking?.24:-.63} 1.8 .05`,'#3e302e',.54)
    if(!blinking)oval(c,x+.18,-1.87,.42,.58,'#403632')
   }
   line(c,`M${eye-.2} -.64l${nose*.52} 1.8 -.7 .35 M${eye-.9} 3.6q1.6 .45 2.8 -.1`,'#89584e',.45)
   if(old&&id!==11){path(c,'M-3 3Q0 7 3 3L2 9L0 12L-2 9Z',hair,'#5d493d',.45);line(c,'M-2 6l1 3m1.7 -3 .1 2','#c3a58a75',.5)}
  }else path(c,'M-5 -4Q-7 -11 0 -12Q6 -11 5.5 -4L4 4Q0 5 -4 4Z',hair,'#4c3a33',.65)
  if(woman){polygon('M-6 -2Q-10 -15 -2 -14Q8 -17 8 -5L6 3L4 -7Q1 -4 -3 -6L-5 4Z',hair);if(id%3!==0)path(c,'M-6 -7Q-11 1 -9 12L-4 13L-3 0Z',hair,'#594334',.5);if(merchant)path(c,'M4 -5Q11 0 9 15L5 20L3 13Z',hair,'#594334',.75)}
  else if(!old||id===0){polygon('M-6 -3Q-8 -12 -2 -12Q4 -15 7 -7L6 -3L4 -6Q-1 -4 -3 -7L-5 -2Z',hair)}
  if(id===7||id===18){
   polygon(id===7?'M-7 -6L7 -6L7 -3L-7 -3Z':'M-8 -6Q-4 -13 4 -12L7 -6L11 -4L-11 -4Z',id===7?'#716955':'#aa9468')
   if(id===18)line(c,'M-8 -6q8 -2 16 0','#dbbd83',.85)
  }
  if(id===15||id===5){
   polygon(id===15?'M-6 -8L-4 -16L4 -16L7 -8Z':'M-6 -8Q-6 -14 0 -14Q6 -14 6 -8Z',cloth)
   line(c,'M-6 -8q6 -1 12 0',trim,.9)
  }
  if(id===10)polygon('M-6 -6Q-9 -13 -4 -15Q2 -18 7 -10L7 -5L4 -7Q3 -12 -2 -11L-5 -4Z',cloth)
  if(id===13||id===12)path(c,'M-7 -7Q-6 -14 1 -14Q8 -12 6 -5L3 -8Q0 -12 -4 -8Z',cloth,'#53443a',.68)
  if(id===20&&back)line(c,'M-4 2Q-5 9 -2 11t-2 8','#a37b58',.9)
  if(armored&&id!==0){polygon(guard?'M-8 -4Q-9 -16 0 -17Q9 -15 9 -4L7 0L-7 0Z':'M-7 -4Q-8 -13 0 -13Q8 -12 8 -4L5 -2L-6 -2Z','#778187');line(c,'M-6 -6q6 -4 12 0',trim,1.3);if(guard){
   if(id===1)polygon('M-3 -15Q-7 -28 2 -23Q9 -26 8 -18L3 -15Z','#a04a4d')
   else if(id===17)polygon('M-4 -15L0 -21L4 -15L0 -13Z','#80bbc1')
   else polygon('M-1 -16L2 -20L5 -15Z','#b69a5c')
   polygon('M-8 -4L-10 4L-6 5L-4 0ZM8 -4L10 4L6 5L4 0Z','#53636c')}}
  if(merchant){polygon('M-12 -9Q0 -16 12 -9L16 -5L-16 -5Z','#74513e');polygon('M-5 -15L5 -15L8 -10L-8 -10Z','#9a7551');line(c,'M-10 -8H10','#d2b17b',1.3)}
 }))
 const tool=()=>layer(c,'Ferramenta profissional',()=>{
  const w=wrist(1),p=project(w.x,w.y,w.z)
  c.translate(p.x,p.y)
  c.rotate(working?(gesturing?wave*.25:0):id===14?.28:0)
  if(reading&&!back){c.rotate(-.15);polygon('M-8 -5Q-3 -7 0 -4Q3 -7 9 -5L8 4Q3 3 0 6Q-4 4 -8 5Z','#e3ca99');line(c,'M0 -4v9m2 -7 4 -1m-4 4 4 -1m-12 -3 4 1','#9f815d',.52);return}
  if(id===7||id===8||id===9){line(c,'M0 12L3 -17','#75523b',2.4);polygon(id===9?'M-3 -18L8 -18L9 -12L-4 -12Z':'M-4 -19L9 -19L9 -12L-4 -12Z','#a6aaa6');line(c,'M-2 -17h8','#ede6cc',.9)}
  else if(guard){line(c,'M0 24L2 -32','#694b36',3);polygon('M-5 -30L2 -42L9 -30L4 -26L-3 -26Z','#cad5d1');line(c,'M-3 -29L2 -38L6 -29','#f5e2b1',1)}
  else if(armored){line(c,'M0 11L2 -23','#694b36',2);polygon('M-4 -22L2 -35L7 -21Z','#b6bab2')}
  else if(id===18||id===12||id===13){line(c,'M1 10L2 -25','#705239',2.4);if(id===18)path(c,'M-5 -25Q2 -31 9 -24L8 -18L-5 -19Z','#b0a083');else path(c,'M-4 -23L8 -23L9 -19L-4 -18Z','#8a724e')}
  else if(id===2||id===14){line(c,'M1 12L3 -15','#9d8159',1.6);polygon('M-6 -17L5 -20L6 -13L-5 -10Z','#d4b982')}
  else if(id===10){polygon('M-3 -10L5 -10L7 6Q1 10 -5 6Z','#8ca67b');line(c,'M-3 -11L5 -11','#f0d5a7',1.1)}
  else if(merchant){polygon('M-8 -12Q0 -17 8 -12L10 7Q0 13 -10 7Z','#9d6a40');polygon('M-8 -5H9L8 4Q0 8 -8 4Z','#d2af72');line(c,'M-5 -3H5M-5 0H5','#6e523a',1.1)}
  else {polygon('M-7 -8Q0 -11 7 -8L7 5Q0 9 -7 5Z','#ddc49c');line(c,'M-4 -4h8M-4 -1h7M-4 2h5','#a48b6c',.8)}
 })
 const far=side>=0?1:-1
 if(guard)layer(c,'Manto da guarda',()=>drawAt(0,68+bounce,-2,()=>{
  c.scale(.72+Math.abs(front)*.28,1)
  polygon('M-12 -4Q-6 1 0 -2Q7 0 12 -4L17 27L11 34L1 29L-9 34L-17 27Z',id===1?'#7d3640':'#42586a')
  line(c,'M-11 0Q-15 18 -13 29M11 0Q15 18 13 29',trim,.9)
 }))
 leg(far);leg(-far);arm(far);hand(far)
 if(far===1)tool()
 torso();face();arm(-far)
 if(far!==1)tool()
 hand(-far)
 if(guard)layer(c,'Escudo da guarda',()=>{
  const w=wrist(-1),p=project(w.x,w.y,w.z)
  c.translate(p.x,p.y)
  c.scale(.78+profile*.22,1)
  const shield=id===17?'M-10 -6Q-10 -15 0 -15Q10 -14 10 -6L9 6Q7 12 0 13Q-9 11 -10 2Z':id===1?'M-10 -15Q0 -18 10 -15L10 1Q8 10 0 19Q-8 11 -10 1Z':'M-8 -14L8 -14L10 0Q7 11 0 16Q-9 11 -10 0Z'
  polygon(shield,grad(c,-10,10,7,'#d1c3a2','#647989','#354951'),1.15)
  c.save();c.clip(new Path2D(shield))
  line(c,'M-7 -11Q0 -13 7 -11L7 1Q4 9 0 12Q-5 9 -7 1Z','#adbdc0',1.15)
  if(id===17){line(c,'M-7 3Q0 0 7 -3M-3 -9Q1 3 2 9','#85c4c7',1.7);polygon('M0 -5L4 0L0 5L-4 0Z','#accdca')}
  else polygon(id===1?'M-5 2L0 -8L5 2L2 4L0 2L-2 4Z':'M-3 -8H3V6L0 9L-3 6Z',trim)
  c.restore()
 })
 if(id===7||id===18||id===11||id===10)layer(c,'Insígnias do ofício',()=>drawAt(0,57+bounce,3,()=>{
  if(back)return
  const emblem=id===7?'M-4 -2h8v3h-3v4h-2v-4h-3Z':id===18?'M-3 4l4 -7 2 1 -4 7Z':id===11?'M-4 -3h8v6h-8Z':'M-1 -4h2v3l3 5h-8l3 -5Z'
  polygon(emblem,id===7?'#b8a99b':id===18?'#ccaa62':id===11?'#e0ba67':'#96bd85')
  line(c,'M-2 0h4','#564536',.65)
 }))
 if(merchant)layer(c,'Alforje comercial',()=>{
  c.translate((side<0?1:-1)*15,-34)
  polygon('M-11 -13L9 -13Q13 -10 12 -3L11 9Q0 15 -11 9Z','#8f5c35',1.4)
  polygon('M-11 -13L10 -13L9 -4L-10 -4Z','#d3ac71',.8)
  line(c,'M-9 -13Q-17 -33 -2 -43','#d7b587',2)
  oval(c,1,-5,2,2,'#d2c08b')
 })
 c.restore()
}
