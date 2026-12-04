import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

export const workshopFixtures=['well','cart','freight','market','bench'] as const
export type WorkshopFixture=typeof workshopFixtures[number]

const oak='#785638', iron='#4b4c4a', light='#d8be8d'
function plank(c:Pen,d:string){path(c,d,grad(c,-21,23,0,'#bf9768','#8d643f','#725134'),'#544031',.85)}
function crate(c:Pen,x:number,y:number){
 c.save();c.translate(x,y)
 path(c,'M-11 -14L0 -19L12 -14L1 -9Z','#ab8050')
 plank(c,'M-11 -14L1 -9V7L-11 1Z')
 path(c,'M1 -9l11 -5V2L1 7Z','#846347')
 line(c,'M-10 -12l9 16M-10 -5l10 5M2 5l8 -16M2 -1l9 -4',light,.55)
 for(const [a,b] of [[-9,-11],[-2,-8],[-9,0],[-2,3],[3,-8],[10,-11],[3,4],[10,0]])oval(c,a,b,.6,.6,iron)
 c.restore()
}
function barrel(c:Pen,x:number,y:number){
 c.save();c.translate(x,y)
 path(c,'M-8 -17Q-13 -6 -8 3Q0 8 8 3Q13 -6 8 -17Z',grad(c,-10,9,5,'#c28e56','#a2774b','#624832'))
 oval(c,0,-17,8.1,3.8,'#a37a4c')
 line(c,'M-7 -17q7 5 14 0M-5 -19l10 3M-3 -15Q-6 -6 -3 4M3 -15Q6 -6 3 4',light,.7)
 for(const dy of [-11,-1]){line(c,`M-9 ${dy}q9 5 18 0`,iron,1.9);line(c,`M-8 ${dy-.6}q8 5 16 0`,'#a8a093',.45)}
 c.restore()
}
function wheel(c:Pen,x:number,y:number,r:number){
 c.save();c.translate(x,y)
 oval(c,0,0,r,r*1.16,'#423932');oval(c,0,0,r-2,r*1.16-2,'#8e7457')
 for(let i=0;i<4;i++){const a=i*Math.PI/4,dx=Math.cos(a)*(r-2),dy=Math.sin(a)*(r-2)*1.16;line(c,`M${-dx} ${-dy}L${dx} ${dy}`,'#5d4634',1.5)}
 oval(c,0,0,2.1,2.4,'#888581')
 c.restore()
}
function well(c:Pen){
 layer(c,'Alvenaria do poço',()=>{
  path(c,'M-20 -12Q0 -21 20 -12v12Q0 13 -20 0Z',grad(c,-20,20,9,'#cabd9f','#a69d8a','#74756d'))
  for(const y of [-8,-2]){line(c,`M-20 ${y}q20 13 40 0`,'#776f60');for(let i=0;i<6;i++){const x=-17+i*6.5;line(c,`M${x+(y+8)*.4} ${y+(1-(x/20)**2)*6}v4`,'#898170',.6)}}
  oval(c,0,-12,20,8,'#c6bca1');oval(c,0,-12,15,5.2,'#495351');line(c,'M-14 -11q16 -6 28 0','#6d8986',1)
 })
 layer(c,'Moenda e balde',()=>{
  for(const x of [-16,16]){line(c,`M${x} -10v-36`,oak,4.2);line(c,`M${x-1} -13v-30`,light,.8)}
  line(c,'M-17 -31l34 -2 5 3v6',iron,1.8)
  for(let i=0;i<4;i++)line(c,`M${i-2} -34v5`,'#b39666',1)
  line(c,'M1 -30v13','#b39666')
  path(c,'M-3 -16h8l-1 6h-6Z','#85684a')
 })
 layer(c,'Telhas do poço',()=>{
  path(c,'M-25 -43L-11 -58 12 -59 27 -44 14 -38Z',grad(c,-26,28,-26,'#b9865e','#92583f','#613e36'))
  for(let j=0;j<4;j++)line(c,`M${-23+j*3.3} ${-43-j*3.2}l${39-j*4} 3`,'#704433',.65)
  line(c,'M-11 -57l24 15','#d5a579',1.2)
 })
}
function market(c:Pen,seed:number){
 const fabric=['#8d4e49','#4f716e','#7c7256'][seed%3]
 layer(c,'Estrado e travessas',()=>{
  for(const [x,y] of [[-25,-3],[18,6],[-14,-13],[27,-4]]){line(c,`M${x} ${y}v-39`,oak,2.8);line(c,`M${x-.6} ${y-2}v-35`,light,.6)}
  plank(c,'M-28 -9l12 -6 45 9 -12 7Z');plank(c,'M-25 1l41 8 11 -6 -42 -8Z')
  line(c,'M-24 4l38 8M-22 -33l13 25M16 -22l7 18','#654a38',1.2)
 })
 layer(c,'Mercadoria',()=>{
  crate(c,-4,-5);barrel(c,24,-1)
  for(let i=0;i<7;i++){const x=-23+i*4,y=-10+i*.5;oval(c,x,y,2,1.65,['#af6247','#93a768','#d4ad67'][i%3]);oval(c,x-.6,y-.5,.65,.45,'#e7d09ba0')}
 })
 layer(c,'Lona e costura',()=>{
  path(c,'M-29 -37l10 -13 49 11 -12 16Z',fabric)
  for(let i=0;i<6;i++){
   const x=-28+i*7.5,y=-37+i*2
   path(c,`M${x} ${y}l10 -13 3 .6 -10 14Z`,'#d2b989','',0)
   path(c,`M${x} ${y}q2 6 6 3l1 -2Z`,i%2?'#b99365':fabric)
  }
  line(c,'M-28 -37L18 -23 29 -39','#493e39',1.3)
 })
}
export function workshopFixture(c:Pen,kind:WorkshopFixture,seed:number){
 layer(c,'Sombra projetada',()=>path(c,'M-32 1L-15 11 21 8 47 -6 40 -13 12 -5Z','#4236384f','',0))
 if(kind==='market'){market(c,seed);return}
 if(kind==='well'){well(c);return}
 if(kind==='cart'){
  layer(c,'Roda distante',()=>wheel(c,18,-6,8))
  layer(c,'Carroceria e varais',()=>{
   plank(c,'M-22 -20L0 -30 22 -21L1 -10Z');plank(c,'M-22 -20l23 10V3l-23 -8Z')
   path(c,'M1 -10l21 -11v13L1 3Z','#765335')
   line(c,'M-20 -14l19 8M-19 -10l19 8M17 -7l28 -13m-24 19 26 -14','#5f4938',2)
   line(c,'M-22 -20l22 10 22 -11',light,1.1)
  })
  layer(c,'Carga',()=>{crate(c,-8,-16);barrel(c,11,-15)})
  layer(c,'Roda próxima',()=>wheel(c,-14,-1,9))
  return
 }
 if(kind==='freight'){
  layer(c,'Caixotes',()=>{crate(c,-15,-2);crate(c,-9,-16);crate(c,1,2)})
  layer(c,'Barris e lona',()=>{barrel(c,16,-4);path(c,'M10 5q-2 -8 5 -10 10 -1 13 8L26 8Q17 10 10 5Z','#baa479');line(c,'M12 6q8 -1 13 1','#e0c69b',.9)})
  return
 }
 layer(c,'Pés de ferro',()=>{
  for(const [x,y] of [[-19,0],[14,10]]){line(c,`M${x} ${y}q-3 -4 0 -9l4 -4`,iron,2.5);line(c,`M${x+1} ${y-2}l2 -4`,'#a39982',.7)}
 })
 layer(c,'Assento e espaldar',()=>{
  plank(c,'M-24 -10l10 -5 36 13 -10 5Z');plank(c,'M-21 -20l36 13v5l-36 -13Z')
  line(c,'M-22 -9L12 2M-18 -17L13 -6',light,.78)
  for(const [x,y] of [[-19,-18],[12,-7],[-18,-9],[12,1]])oval(c,x,y,.65,.7,iron)
 })
}
