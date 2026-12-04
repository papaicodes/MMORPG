import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

export function buildingAnnex(c:Pen,kind:string,x:number,y:number){
 c.save();c.translate(x,y)
 const civic=['bank','congress','registry'].includes(kind)
 const military=['keep','hall'].includes(kind)
 layer(c,'Anexo e silhueta',()=>{
 if(civic){
  const w=kind==='congress'?58:kind==='bank'?45:34
  path(c,'M-8 -5l'+w+' 26 22 -11 -'+w+' -26Z','#3f382e54','',0)
  for(let i=0;i<3;i++)path(c,'M'+(-9-i*3)+' '+(-9+i*4)+'l'+(w+i*5)+' 25 13 -7 -'+(w+i*5)+' -25Z','#c9b896')
  for(const p of [0,w*.33,w*.67,w]){
   const v=p*.46
   path(c,'M'+p+' '+v+'v-52h7v52Z',grad(c,p,p+7,0,'#e4d9b8','#b2a68d','#81796c'))
   line(c,'M'+(p-1)+' '+(v-49)+'h9','#dfccb0',2.8)
  }
  path(c,'M-7 -51l'+(w*.55)+' -10 '+(w*.62)+' '+(w*.56)+' -'+(w+4)+' '+(-w*.44)+'Z','#c3b497')
  path(c,'M-4 -52l'+(w*.55)+' -5 '+(w*.49)+' '+(w*.50)+'Z','#857968')
 }else if(military){
  const height=kind==='keep'?96:68
  path(c,'M-14 0l23 10 19 -10v-'+height+'l-20 9 -22 -10Z',grad(c,-14,27,0,'#c0ad8d','#a2957e','#635f55'))
  for(let i=0;i<height;i+=7){line(c,'M-14 '+(-i)+'l23 10 19 -10','#766d60',.7);line(c,'M'+(-8+i%6)+' '+(-i+3)+'v-6','#807564',.6)}
  path(c,'M-17 '+(-height)+'l22 9 26 -10v-9l-26 10 -22 -9Z','#bfb395')
  for(const i of [-15,-7,1,12,23]){const top=-height-12+(i<6?(i+15)*.39:(29-i)*.42);path(c,'M'+i+' '+top+'l5 2v8l-5 -2Z','#c5b79a')}
  path(c,'M1 '+(-height+24)+'q3 -4 5 1v15l-5 -2Z','#404647')
  path(c,'M8 '+(-height+48)+'l15 -7v26l-8 9 -7 -3Z',kind==='keep'?'#40586d':'#853d43')
  line(c,'M15 '+(-height+48)+'v16m-4 -8 8 -3','#e3bc76',1.4)
 }else if(kind==='forge'||kind==='warehouse'){
  path(c,'M0 0l48 22 17 -8v-36l-17 8 -48 -22Z','#ad9576')
  path(c,'M-4 -31l19 -29 48 21 -13 32Z',grad(c,0,50,19,'#6d8085','#435757'))
  for(let i=0;i<6;i++)line(c,'M'+(i*3)+' '+(-34-i*4)+'l48 22','#9ba49a',.95)
  line(c,'M3 -24v25m44 -5v23','#654932',4)
  if(kind==='forge'){
   path(c,'M11 2v-11l9 -9 11 4 4 13 -11 7Z','#50413b')
   path(c,'M16 1q-5 -5 2 -11l2 5 4 -7 4 10 -4 6Z','#efac59')
  }else for(const i of [9,22,33])path(c,'M'+i+' '+(i*.46-9)+'l11 -5 9 4v11l-9 4 -11 -4Z','#957250')
 }else if(['shop','arms','defense'].includes(kind)){
  path(c,'M-5 -28l12 -10 55 25 -11 11Z','#6f806c')
  for(let i=1;i<7;i++)path(c,'M'+(i*8-4)+' '+(i*3.65-28)+'l12 -10 3 1 -11 11Z','#d4bb8a','',0)
  line(c,'M-4 -27v29m58 -4v31','#69513f',3.5)
  path(c,'M-4 -6l10 -5 45 21 -12 6Z','#ad875f')
  for(let i=0;i<7;i++)oval(c,i*6,i*2.7-9,3.2,2.3,['#a7543d','#6e8350','#d0a65b'][i%3])
 }
 })
 c.restore()
}
