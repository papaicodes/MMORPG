import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

const ink='#3b2d24'

export function landmark(c:Pen,kind:string,x:number,y:number){
 if(kind!=='congress'&&kind!=='bank')return
 c.save()
 c.translate(x,y)
 layer(c,'Cúpula e coroamento',()=>{
  // Well-seated octagonal stone drum with warm arched clerestory windows & ribbed patinated copper dome
  const width=kind==='congress'?31:21
  // Broad dressed stone plinth seating the octagonal drum cleanly onto the pitched roof
  path(c,'M-'+(width+5)+' 7l'+(width+5)+' 12 '+(width+5)+' -11v-13l-'+(width+5)+' 11 -'+(width+5)+' -12Z','#a89b81',ink,1.05)
  path(c,'M-'+width+' 0l'+width+' 10 '+width+' -9v-23l-'+width+' 9 -'+width+' -9Z',grad(c,-width,width,0,'#e8dcc0','#b0a48a','#726b5e'),ink,1.05)
  // Pilasters & warm lit arched clerestory windows around the drum
  for(let i=-width+6;i<width-3;i+=8){
   path(c,'M'+i+' -16v11h4.4v-11q-2.2 -3.2 -4.4 0Z','#f7d27a',ink,.65)
   oval(c,i+2.2,-11,2.6,3.2,'#fff0b544')
  }
  // Carved cornice ring
  path(c,'M-'+(width+2.5)+' -22l'+(width+2.5)+' 9.5 '+(width+2.5)+' -9.5v-3.2l-'+(width+2.5)+' 9.5 -'+(width+2.5)+' -9.5Z','#dbd0b2',ink,.85)
  // Ribbed patinated copper dome
  path(c,'M-'+width+' -23Q-'+width+' -40 -8 -48Q-1 -52 0 -63Q1 -52 8 -48Q'+width+' -40 '+width+' -23Q0 -9 -'+width+' -23Z',grad(c,-width,width,0,'#6f9586','#b2cab2','#496e64','#2f4948'),ink,1.12)
  for(const i of [-1,-.48,0,.48,1])line(c,'M0 -55Q'+(i*width)+' -36 '+(i*width*.78)+' -20','#e2d9b896',1.05)
  // Gilded lantern finial & spire orb
  path(c,'M-3.2 -55h6.4l-1.5 -5h-3.4Z','#d8b35e',ink,.6)
  line(c,'M0 -60v-13','#7c5d3a',2.2)
  oval(c,0,-73,3.2,3.2,'#f4cf74')
  oval(c,-.8,-74,1.1,1.0,'#fff6d2')
 })
 c.restore()
}
