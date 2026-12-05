import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

const ink='#3b2d24'

export function landmark(c:Pen,kind:string,x:number,y:number){
 c.save()
 c.translate(x,y)
 layer(c,'Volume e identidade do edifício',()=>{
  if(kind==='congress'||kind==='bank'){
   // Well-seated octagonal stone drum with warm arched clerestory windows & ribbed patinated copper dome
   const width=kind==='congress'?29:19
   // Square plinth seating the drum cleanly onto the pitched roof
   path(c,'M-'+(width+4)+' 6l'+(width+4)+' 11 '+(width+4)+' -10v-12l-'+(width+4)+' 10 -'+(width+4)+' -11Z','#a89b81',ink,1)
   path(c,'M-'+width+' 0l'+width+' 10 '+width+' -9v-22l-'+width+' 9 -'+width+' -9Z',grad(c,-width,width,0,'#e4d8ba','#aca086','#706a5e'),ink,1.05)
   // Warm lit clerestory windows around the drum
   for(let i=-width+6;i<width-3;i+=8){
    path(c,'M'+i+' -15v10h4.2v-10q-2.1 -3 -4.2 0Z','#f3cd79',ink,.65)
   }
   // Cornice ring
   path(c,'M-'+(width+2)+' -21l'+(width+2)+' 9 '+(width+2)+' -9v-3l-'+(width+2)+' 9 -'+(width+2)+' -9Z','#d4c7a9',ink,.85)
   // Ribbed copper dome
   path(c,'M-'+width+' -22Q-'+width+' -38 -8 -46Q-1 -50 0 -60Q1 -50 8 -46Q'+width+' -38 '+width+' -22Q0 -8 -'+width+' -22Z',grad(c,-width,width,0,'#6e9083','#aac0aa','#486b62','#314a49'),ink,1.1)
   for(const i of [-1,-.45,0,.45,1])line(c,'M0 -52Q'+(i*width)+' -35 '+(i*width*.78)+' -20','#d9d0ae88',1)
   // Gilded spire & finial orb
   line(c,'M0 -56v-13','#7c5d3a',2.2)
   oval(c,0,-69,3,3,'#f0c970')
  }else if(kind==='forge'){
   // Wrought-iron blacksmith guild sign & hanging horseshoe banner (furnace is now cleanly inside the open smithy!)
   line(c,'M-12 -32v-22h24m-24 7l9 -7','#42362e',2.2)
   path(c,'M-2 -47h16v13l-8 4 -8 -4Z','#5c4334',ink,.95)
   // Glowing anvil emblem on sign
   path(c,'M1 -40h10l-2 4h-6Z','#ebb764','',0)
   line(c,'M4 -36v3m4 -3v3','#ebb764',1.2)
  }else if(kind==='hall'||kind==='keep'){
   for(const dx of [-16,12]){
    line(c,'M'+(dx+1)+' -36h13','#5c4c3b',2.2)
    path(c,'M'+dx+' -35h14v26l-7 7 -7 -6Z',kind==='keep'?'#425e78':'#8a3e47',ink,.95)
    line(c,'M'+(dx+7)+' -30v17m-3.5 -11h7','#ead08e',1.35)
   }
  }else if(['shop','arms','defense','lodge'].includes(kind)){
   line(c,'M-10 -30v-20h22m-22 6l9 -6','#483930',2)
   line(c,'M3 -50v5m8 -5v5','#7a705b',1)
   path(c,'M-1 -44q7 -3 17 0v12l-8 4 -9 -5Z','#7c5838',ink,.9)
   path(c,kind==='arms'?'M5 -34l6 -9 1.5 1 -5 9Z':kind==='defense'?'M4 -41h8v6l-4 3.5 -4 -4Z':'M3 -36q5 -6 10 -5 -1 6 -10 5Z','#edd188','',0)
  }
 })
 c.restore()
}
