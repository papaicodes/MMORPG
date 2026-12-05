import {grad,line,oval,path,type Pen} from '../art'
import {layer} from './layers'

const ink='#3b2d24'

export function buildingAnnex(c:Pen,kind:string,x:number,y:number){
 c.save();c.translate(x,y)
 const civic=['bank','congress','registry'].includes(kind)
 const military=['keep','hall'].includes(kind)
 layer(c,'Anexo e silhueta',()=>{
  if(civic){
   // Grand marble colonnade portico framing (not obstructing!) the lit open entrance
   const w=kind==='congress'?68:kind==='bank'?54:42
   // Ground cast shadow
   path(c,'M-12 -2l'+(w+10)+' '+(w*.46+4)+' 24 -12 -'+(w+10)+' -'+(w*.46+4)+'Z','#342e2652','',0)
   // Broad marble steps ascending to the portico
   for(let i=0;i<3;i++){
    const sx=-11-i*3.2, sy=-8+i*4.2, sw=w+i*6.4
    path(c,'M'+sx+' '+sy+'l'+sw+' '+(sw*.46)+' 15 -7.5 -'+sw+' -'+(sw*.46)+'Z',i%2?'#d6c8a8':'#c2b393',ink,.8)
   }
   // Four fluted marble columns with capitals & plinths (wide center gap to show open lit foyer!)
   for(const p of [0,w*.24,w*.76,w]){
    const v=p*.46
    path(c,'M'+(p-1.5)+' '+(v+1)+'h10v-4h-10Z','#a99c83',ink,.75)
    path(c,'M'+p+' '+(v-3)+'v-56h7v56Z',grad(c,p,p+7,0,'#efe5c8','#beb297','#867e6e'),ink,.85)
    line(c,'M'+(p+2.4)+' '+(v-5)+'v-51','#fff7e288',.8)
    path(c,'M'+(p-2)+' '+(v-58)+'h11v-4.5h-11Z','#dfd0b0',ink,.8)
   }
   // Sculpted classical pediment with golden Valen crest
   path(c,'M-8 -62l'+(w*.5+5)+' -18 '+(w*.5+10)+' '+(w*.46+20)+' -'+(w+15)+' -'+(w*.46)+'Z','#d5c7a8',ink,1.15)
   path(c,'M-1 -63l'+(w*.5)+' -11 '+(w*.5+2)+' '+(w*.46+11)+'Z','#9b8e77',ink,.8)
   oval(c,w*.5,-63+w*.14,4.2,4.2,'#e3be69')
  }else if(military){
   // Imposing corner watchtower with crenellated parapet, torchlight arrowslits & heraldic banner
   const height=kind==='keep'?112:82
   path(c,'M-20 4l28 12 22 -11v-'+height+'l-22 10 -28 -12Z',grad(c,-20,30,0,'#c6b595','#9e927c','#605b51'),ink,1.15)
   for(let i=0;i<height;i+=8){
    line(c,'M-20 '+(4-i)+'l28 12 22 -11','#6e6557',.72)
    line(c,'M'+(-12+(i%12))+' '+(6-i)+'v-7','#796f5e',.65)
   }
   // Corbelled machicolation ledge
   path(c,'M-24 '+(-height+4)+'l30 13 28 -12v-10l-28 12 -30 -13Z','#cabca0',ink,1.1)
   for(const i of [-21,-12,-3,8,18,27]){
    const top=-height-12+(i<6?(i+21)*.41:(32-i)*.42)
    path(c,'M'+i+' '+top+'l6 2.5v9l-6 -2.5Z','#d4c7aa',ink,.85)
   }
   // Warm lit arrowslit
   path(c,'M0 '+(-height+28)+'q3 -4 6 1v16l-6 -2.5Z','#f2be64',ink,.8)
   // Heraldic banner
   path(c,'M10 '+(-height+52)+'l16 -7.5v29l-8.5 9.5 -7.5 -3.5Z',kind==='keep'?'#3d576e':'#8a3c42',ink,.9)
   line(c,'M18 '+(-height+52)+'v18m-4.5 -9 9 -3.5','#ecd083',1.5)
  }else if(kind==='forge'){
   // Forecourt outdoor work area complementing the open interior smithy: weapon rack & coal bin (no duplicate furnace!)
   // Coal & iron ingot crib on right edge
   path(c,'M48 16l18 -8 12 5v11l-12 6 -18 -8Z','#735339',ink,.9)
   for(let i=0;i<5;i++)oval(c,54+i*3.4,12-i*.9,3,2,'#2e2c2b')
   // Outdoor quenching bucket & horseshoe rack on left
   path(c,'M-12 -1v-13h11v13Z','#744f34',ink,.85)
   oval(c,-6.5,-14,5.5,2,'#62999c')
   line(c,'M-12 -9h11M-12 -5h11','#393b3c',1)
  }else if(kind==='warehouse'){
   // Stacked crates & oak barrel set beside the open cargo portal (never blocking the interior view!)
   for(const [cx,cy] of [[60,26],[73,32]]){
    path(c,'M'+cx+' '+cy+'l12 -5 10 4.5v12l-10 5 -12 -5Z','#9c744c',ink,.9)
    line(c,'M'+cx+' '+cy+'l10 4.5 12 -5M'+(cx+10)+' '+(cy+4.5)+'v12','#61442a',.9)
   }
   // Oak barrel
   path(c,'M-22 -8v-15q6 -3 12 0v15q-6 3 -12 0Z','#875e3c',ink,.9)
   line(c,'M-22 -18q6 2 12 0M-22 -12q6 2 12 0','#3f403f',1.3)
  }else if(['shop','arms','defense','workshop'].includes(kind)){
   // Striped fabric awning jutting out above the open shop arcade + rich forecourt display stall
   const aw=74
   // Cast awning shadow on ground
   path(c,'M-14 0l'+aw+' '+(aw*.46)+' 12 -6 -'+aw+' -'+(aw*.46)+'Z','#332c2444','',0)
   // Angled striped canopy
   const stripeCol=kind==='arms'?'#4f6e7c':kind==='defense'?'#8a573e':'#5e7f63'
   path(c,'M-14 -44l12 -10 '+aw+' '+(aw*.46)+' -12 10Z',stripeCol,ink,1.1)
   for(let i=0;i<8;i+=2){
    const sx=-12+i*(aw/8), sy=-43+i*(aw*.46/8)
    path(c,'M'+sx+' '+sy+'l12 -10 '+(aw/8)+' '+(aw*.46/8)+' -12 10Z','#e8d3a8','',0)
   }
   // Scalloped fabric fringe along awning front
   for(let i=0;i<9;i++){
    const fx=-13+i*(aw/9), fy=-43.5+i*(aw*.46/9)
    path(c,'M'+fx+' '+fy+'v4q4 3 8 0v-4Z',i%2?'#e8d3a8':stripeCol,ink,.6)
   }
   // Timber awning posts
   line(c,'M-12 -40v40M'+(aw-15)+' '+(aw*.46-40)+'v40','#5f432f',3.4)
   // Rich outdoor wares display beside doorway (crates, armor stand, or fabric bolts)
   if(kind==='arms'){
    // Weapon rack with upright swords/spears
    path(c,'M-22 2v-22h14v22Z','#6c4b33',ink,.85)
    for(let i=0;i<3;i++)line(c,'M'+(-19+i*4)+' 0v-26','#cfd7da',1.6)
   }else if(kind==='defense'){
    // Displayed kite shields
    for(let i=0;i<2;i++){
     const sx=-22+i*10, sy=-6+i*4.5
     path(c,'M'+sx+' '+sy+'v-12h8v12l-4 4Z',i?'#4e6879':'#8c4a40',ink,.85)
     line(c,'M'+(sx+4)+' '+(sy-11)+'v12','#e2c278',1)
    }
   }else{
    // Spice baskets & rolled dyed cloth bolts
    path(c,'M-22 -2l10 -5 14 6.5 -10 5Z','#9a734c',ink,.8)
    oval(c,-11,-6,4,2.8,'#c8543d')
    oval(c,-4,-3,4,2.8,'#dfba5d')
    oval(c,-17,-3,3.5,2.5,'#5e8658')
   }
  }
 })
 c.restore()
}
