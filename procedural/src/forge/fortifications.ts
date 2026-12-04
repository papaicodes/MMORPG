import {grad,line,path,rng,type Pen} from '../art'
import {layer} from './layers'

type StoneFace={start:number,end:number,lower:(x:number)=>number,light:boolean}
function ashlar(c:Pen,face:StoneFace,height:number,seed:number){
 const {start,end,lower,light}=face
 const random=rng(seed)
 const colors=light?['#a7a091','#b9ae99','#c3b69c','#a39883']:['#797a71','#8f8c7c','#96917e','#838376']
 for(let row=0;row<Math.ceil(height/7);row++){
  const bottom=-row*7,top=Math.max(-height,bottom-7)
  for(let x=start-(row%2)*6;x<end;x+=12){
   const a=Math.max(start,x),b=Math.min(end,x+12)
   if(b<=a)continue
   const ay=lower(a),by=lower(b)
   path(c,`M${a} ${ay+bottom}L${b} ${by+bottom}V${by+top}L${a} ${ay+top}Z`,colors[Math.floor(random()*colors.length)],'#544f476a',.6)
   if(b-a>6){
    line(c,`M${a+1} ${ay+top+1.2}L${b-1} ${by+top+1.2}`,light?'#e8d8b76b':'#c4bea44d',.55)
    if(random()>.66)line(c,`M${a+3} ${ay+bottom-2}l3 -1 2 .5`,'#60594d70',.55)
   }
  }
 }
}

export function curtainWall(c:Pen,kind:string,seed:number){
 const low=kind==='rail',height=low?18:48
 c.save()
 if(kind!=='wallX')c.scale(-1,1)
 const base=(x:number)=>x*.5
 layer(c,'Sombra da muralha',()=>path(c,`M-40 -20L40 20l${low?14:28} -${low?9:16} -80 -40Z`,'#352d373e','',0))
 layer(c,'Muralha de cantaria',()=>{
  ashlar(c,{start:-40,end:40,lower:base,light:kind==='wallX'},height,seed+72)
  path(c,`M40 20V${20-height}l6 -3v${height}Z`,'#726f64','#584f44',.7)
  if(!low)for(const x of [-23,2,26]){
   const y=base(x)-34
   path(c,`M${x} ${y}l3 1.5v9l-3 -1.5Z`,'#474947','#6c6757',1.3)
  }
 })
 layer(c,'Adarve e ameias',()=>{
  path(c,`M-41 ${-20-height}l7 -4 81 40 -7 4Z`,'#b6aa90','#665d4d',1)
  line(c,`M-39 ${-20-height+1}l78 39`,'#e3d6b4',1.15)
  for(let x=-39;x<39;x+=13){
   const y=base(x)-height,h=low?5:8
   path(c,`M${x} ${y}v-${h}l7 3.5v${h}Z`,'#b3a890','#776a56',.7)
   path(c,`M${x} ${y-h}l4 -3 7 3.5 -4 3Z`,'#d5c8aa','#776a56',.6)
   path(c,`M${x+7} ${y-h+3.5}l4 -3v${h}l-4 3Z`,'#807b6b','#776a56',.6)
  }
 })
 c.restore()
}

export function fortifiedTower(c:Pen,seed:number){
 const faces:StoneFace[]=[
  {start:-23,end:-10,lower:x=>(x+23)*.53-6,light:true},
  {start:-10,end:12,lower:x=>1-x*.06,light:true},
  {start:12,end:24,lower:x=>1-(x-12)*.75,light:false},
 ]
 layer(c,'Sombra projetada',()=>path(c,'M-25 -5L-12 10 19 7 71 -24 52 -40 31 -35Z','#3d354049','',0))
 layer(c,'Soco escalonado',()=>{
  path(c,'M-28 -4l17 11 26 -1 13 -11 -4 -6 -51 2Z','#6f6a5e')
  path(c,'M-26 -8l15 10 25 -2 13 -10 -14 -6 -26 1Z','#c4b699')
 })
 layer(c,'Fuste e seteiras',()=>{
  faces.forEach((face,i)=>ashlar(c,face,83,seed+13*i))
  for(const [x,y] of [[-18,-60],[-3,-67],[-3,-38],[16,-55]]){
   path(c,`M${x} ${y}l3 -3 3 2v12l-6 1Z`,'#4a4945','#b6a989',1.05)
   line(c,`M${x+3} ${y}v9`,'#363a3b',.9)
  }
  path(c,'M-10 -3v-14q2 -10 8 -9 7 1 7 10v14Z','#534e46','#d0bc9d',1.45)
  for(const x of [-8,-5,-2,1])line(c,`M${x} -4v-17`,'#967454',.7)
 })
 layer(c,'Cachorros e balcão',()=>{
  for(const x of [-21,-13,-4,6,15,22])path(c,`M${x} -78l4 -1v9l-3 4Z`,'#a8987c','#635e51',.75)
  path(c,'M-27 -84l16 10 25 -2 14 -12 -16 -9 -23 1Z','#c7b99b')
  line(c,'M-26 -82l15 9 24 -2 14 -11','#e5d1aa',1.25)
 })
 layer(c,'Cobertura de cobre e estandarte',()=>{
  const roof='M-28 -84Q-11 -99 0 -135Q12 -106 29 -89L15 -78L-11 -77Z'
  path(c,roof,grad(c,-25,27,-101,'#6f8d84','#4d6f70','#354d55'),'#394a4b',1.3)
  for(const d of ['M0 -134Q-1 -101 -11 -79','M0 -134Q7 -103 15 -80','M-22 -88Q0 -80 25 -88','M-16 -96Q0 -90 21 -96','M-11 -106Q0 -100 16 -105'])line(c,d,'#aac2ae85',.9)
  line(c,'M0 -134v-12','#554a3d',1.7)
  path(c,'M1 -145Q11 -151 22 -144l-5 3 3 4q-10 -3 -19 1Z','#8d474d')
  line(c,'M3 -143q9 -5 16 -2','#d39f71',.8)
 })
}
