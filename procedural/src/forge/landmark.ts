import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

export function landmark(c:Pen,kind:string,x:number,y:number){
 c.save()
 c.translate(x,y)
 layer(c,'Volume e identidade do edifício',()=>{
  if(kind==='congress'||kind==='bank'){
   const width=kind==='congress'?25:15
   path(c,'M-'+width+' 0l'+width+' 9 '+width+' -8v-19l-'+width+' 8 -'+width+' -8Z',grad(c,-width,width,0,'#ded2b3','#a4977c','#6d695e'))
   for(let i=-width+5;i<width;i+=7)line(c,'M'+i+' -12v10','#4d554f',2.6)
   path(c,'M-'+width+' -18Q-'+width+' -30 -7 -37Q-1 -40 0 -49Q1 -40 7 -37Q'+width+' -30 '+width+' -18Q0 -5 -'+width+' -18Z',grad(c,-width,width,0,'#68867b','#a2b5a0','#476860','#354e4e'))
   for(const i of [-1,0,1])line(c,'M0 -42Q'+(i*width)+' -28 '+(i*width*.75)+' -17','#d1c8a5',1)
   line(c,'M0 -46v-10','#6a5339',2);oval(c,0,-56,2,2,'#e6bd69')
  }else if(kind==='forge'){
   path(c,'M-20 0v-20l8 -11 13 -2 12 7 5 24 -21 9Z','#8a7361')
   path(c,'M-14 -2q1 -18 11 -17 10 0 11 15Z','#382e2c')
   path(c,'M-10 -3q-2 -5 3 -11 0 5 3 5l3 -7q0 7 5 10l2 5Z','#db7838')
   path(c,'M-7 -3l4 -7 2 5 2 -2 1 5Z','#ffd588')
   line(c,'M-18 0l16 5 17 -6','#c3a38a',2)
  }else if(kind==='hall'||kind==='keep'){
   for(const dx of [-14,10]){
    line(c,'M'+(dx+1)+' -32h11','#665643',2)
    path(c,'M'+dx+' -31h12v23l-6 6 -6 -5Z',kind==='keep'?'#45627b':'#864049')
    line(c,'M'+(dx+6)+' -27v15m-3 -10h6','#e0c184',1.2)
   }
  }else if(['shop','arms','defense','lodge'].includes(kind)){
   line(c,'M-8 -26v-18h20m-20 6 8 -6','#514137',1.9)
   line(c,'M4 -44v5m7 -5v5','#7a725d',1)
   path(c,'M0 -38q6 -3 15 0v10l-7 3 -8 -4Z','#805c3a')
   path(c,kind==='arms'?'M5 -29l5 -8 1 1 -4 8Z':kind==='defense'?'M4 -36h7v5l-3 3 -4 -4Z':'M3 -31q4 -6 9 -5 -1 5 -9 5Z','#e1c584','',0)
  }
 })
 c.restore()
}
