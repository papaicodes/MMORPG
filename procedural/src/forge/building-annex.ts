import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

const ink='#3b2d24'

export function buildingAnnex(c:Pen,kind:string,x:number,y:number){
 c.save();c.translate(x,y)
 const civic=['bank','congress','registry'].includes(kind)
 const military=['keep','hall'].includes(kind)
 layer(c,'Anexo e silhueta',()=>{
  if(civic){
   // Grand marble colonnade portico framing (never obstructing) the lit open grand entrance
   const w=kind==='congress'?68:kind==='bank'?54:44
   // Ground cast shadow
   path(c,'M-12 -2l'+(w+10)+' '+(w*.46+4)+' 24 -12 -'+(w+10)+' -'+(w*.46+4)+'Z','#342e2652','',0)
   // Broad marble steps ascending to the portico
   for(let i=0;i<3;i++){
    const sx=-11-i*3.2, sy=-8+i*4.2, sw=w+i*6.4
    path(c,'M'+sx+' '+sy+'l'+sw+' '+(sw*.46)+' 15 -7.5 -'+sw+' -'+(sw*.46)+'Z',i%2?'#dbd0b2':'#c4b696',ink,.8)
   }
   // Four fluted marble columns with wide central bay showcasing the open checkered hall
   for(const p of [0,w*.21,w*.79,w]){
    const v=p*.46
    path(c,'M'+(p-1.5)+' '+(v+1)+'h10v-4h-10Z','#a99c83',ink,.75)
    path(c,'M'+p+' '+(v-3)+'v-57h7v57Z',grad(c,p,p+7,0,'#f2e9ce','#c2b69b','#867e6e'),ink,.85)
    line(c,'M'+(p+2.4)+' '+(v-5)+'v-52','#fff8e692',.85)
    path(c,'M'+(p-2)+' '+(v-59)+'h11v-4.5h-11Z','#e2d4b4',ink,.8)
   }
   // Sculpted classical pediment with gilded Valen sun crest
   path(c,'M-8 -63l'+(w*.5+5)+' -18 '+(w*.5+10)+' '+(w*.46+20)+' -'+(w+15)+' -'+(w*.46)+'Z','#d9cca8',ink,1.15)
   path(c,'M-1 -64l'+(w*.5)+' -11 '+(w*.5+2)+' '+(w*.46+11)+'Z','#9b8e77',ink,.8)
   oval(c,w*.5,-64+w*.14,4.5,4.5,'#e9c46c')
   oval(c,w*.5-.8,-65+w*.14,1.6,1.4,'#fff4ce')
  }else if(military){
   // Imposing corner watchtower positioned at the fortress flank (keeps front gatehouse 100% clear!)
   const height=kind==='keep'?116:88
   // Ground contact shadow
   path(c,'M-24 6l30 14 26 -12 -30 -14Z','#2c292448','',0)
   // Tapered ashlar stone tower shaft
   path(c,'M-20 4l28 12 22 -11v-'+height+'l-22 10 -28 -12Z',grad(c,-20,30,0,'#cbbba0','#a1957e','#5e594f'),ink,1.15)
   for(let i=0;i<height;i+=8){
    line(c,'M-20 '+(4-i)+'l28 12 22 -11','#6e6557',.72)
    line(c,'M'+(-12+(i%12))+' '+(6-i)+'v-7','#796f5e',.65)
   }
   // Dressed stone corner quoins on front ridge
   for(let q=6;q<height-8;q+=14){
    path(c,'M4 '+(14-q)+'l4 2 4 -2v-8l-4 2 -4 -2Z','#d3c6ab','#655c4e',.45)
   }
   // Corbelled machicolation parapet ledge
   path(c,'M-24 '+(-height+4)+'l30 13 28 -12v-10l-28 12 -30 -13Z','#d0c2a6',ink,1.1)
   for(const i of [-21,-12,-3,8,18,27]){
    const top=-height-12+(i<6?(i+21)*.41:(32-i)*.42)
    path(c,'M'+i+' '+top+'l6 2.5v9l-6 -2.5Z','#d9ccb0',ink,.85)
   }
   // Warm torchlit arrowslits (upper & lower)
   for(const sy of [28,62]){
    if(sy<height-14){
     path(c,'M-6 '+(-height+sy)+'q2.5 -3.5 5 1v14l-5 -2Z','#f6c56a',ink,.75)
    }
   }
   // Single bold heraldic banner draped cleanly on the right flank of the tower
   path(c,'M11 '+(-height+46)+'l15 -7v32l-7.8 9.5 -7.2 -3.5Z',kind==='keep'?'#3b5770':'#8b3b42',ink,.95)
   line(c,'M18.5 '+(-height+46)+'v20m-4.5 -10 9 -3.6','#f0d588',1.6)
   // Pennant flagpole atop keep tower
   if(kind==='keep'){
    line(c,'M4 '+(-height-10)+'v-22','#5d4b37',2)
    path(c,'M5 '+(-height-31)+'q10 -3 18 2l-5 4 4 4 -17 -2Z','#3d5a74',ink,.75)
   }
  }else if(kind==='forge'){
   // Forecourt work props flanking the open smithy bay (clear of entrance!)
   path(c,'M54 19l18 -8 12 5v11l-12 6 -18 -8Z','#735339',ink,.9)
   for(let i=0;i<5;i++)oval(c,60+i*3.4,15-i*.9,3,2,'#2c2a29')
   // Outdoor quenching bucket on left corner
   path(c,'M-16 -2v-13h11v13Z','#744f34',ink,.85)
   oval(c,-10.5,-15,5.5,2,'#62999c')
   line(c,'M-16 -10h11M-16 -6h11','#393b3c',1)
  }else if(kind==='warehouse'){
   // Stacked crates & oak barrel neatly staged beside the wide open cargo bay
   for(const [cx,cy] of [[66,29],[79,35]]){
    path(c,'M'+cx+' '+cy+'l12 -5 10 4.5v12l-10 5 -12 -5Z','#9e764d',ink,.9)
    line(c,'M'+cx+' '+cy+'l10 4.5 12 -5M'+(cx+10)+' '+(cy+4.5)+'v12','#61442a',.9)
   }
   path(c,'M-26 -10v-15q6 -3 12 0v15q-6 3 -12 0Z','#875e3c',ink,.9)
   line(c,'M-26 -20q6 2 12 0M-26 -14q6 2 12 0','#3f403f',1.3)
  }else if(['shop','arms','defense','workshop'].includes(kind)){
   // Elevated striped canopy awning cleanly anchored at the first-floor belt beam
   // so it frames the illuminated open storefront BELOW instead of blocking it!
   const aw=70
   // Soft ground cast shadow
   path(c,'M-10 2l'+aw+' '+(aw*.46)+' 12 -6 -'+aw+' -'+(aw*.46)+'Z','#332c243c','',0)
   const stripeCol=kind==='arms'?'#496878':kind==='defense'?'#8b563c':'#567b5d'
   // Raised angled canopy (-52 -> -60) with crisp cast shadow beneath it
   path(c,'M-10 -50l'+aw+' '+(aw*.46)+' 0 5 -'+aw+' -'+(aw*.46)+'Z','#2c201738','',0)
   path(c,'M-10 -52l11 -9 '+aw+' '+(aw*.46)+' -11 9Z',stripeCol,ink,1.08)
   for(let i=0;i<8;i+=2){
    const sx=-8+i*(aw/8), sy=-51+i*(aw*.46/8)
    path(c,'M'+sx+' '+sy+'l11 -9 '+(aw/8)+' '+(aw*.46/8)+' -11 9Z','#ebd7ad','',0)
   }
   // Scalloped fabric trim along front valance
   for(let i=0;i<9;i++){
    const fx=-9.5+i*(aw/9), fy=-51.5+i*(aw*.46/9)
    path(c,'M'+fx+' '+fy+'v3.4q3.8 2.6 7.6 0v-3.4Z',i%2?'#ebd7ad':stripeCol,ink,.55)
   }
   // Angled wooden wall brackets supporting the raised awning (no posts blocking the counter!)
   line(c,'M-6 -49l9 -7M'+(aw-10)+' '+(aw*.46-49)+'l9 -7','#5b402c',2.4)
   // Compact forecourt display staged cleanly at the far left corner
   if(kind==='arms'){
    path(c,'M-24 1v-21h13v21Z','#6c4b33',ink,.85)
    for(let i=0;i<3;i++)line(c,'M'+(-21+i*3.8)+' -1v-24','#d2dade',1.6)
   }else if(kind==='defense'){
    for(let i=0;i<2;i++){
     const sx=-24+i*9.5, sy=-5+i*4.2
     path(c,'M'+sx+' '+sy+'v-12h8v12l-4 4Z',i?'#4e6879':'#8c4a40',ink,.85)
     line(c,'M'+(sx+4)+' '+(sy-11)+'v12','#e4c67a',1)
    }
   }else{
    path(c,'M-25 -2l10 -5 13 6 -10 5Z','#9a734c',ink,.8)
    oval(c,-14,-6,3.8,2.6,'#c8543d')
    oval(c,-8,-3,3.8,2.6,'#e3be60')
    oval(c,-19,-3,3.3,2.3,'#5e8658')
   }
  }
 })
 c.restore()
}
