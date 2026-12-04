import {grad,line,path,rng,type Pen} from '../art'
import {layer} from './layers'

export const terrainKinds=['sett','marble','gravel','meadow','orchard','furrows','mud','water'] as const
export type GroundKind=typeof terrainKinds[number]
const tones:Record<GroundKind,[string,string,string]>={
 sett:['#817565','#b4a78f','#c9b897'],marble:['#aaa094','#d5c6ab','#e8d9bc'],
 gravel:['#82705a','#a08b68','#b19b76'],meadow:['#596a40','#768756','#93a267'],
 orchard:['#536747','#748954','#8f9b64'],furrows:['#5f4c3b','#796044','#a08259'],
 mud:['#675847','#7c684f','#928068'],water:['#365659','#547777','#7c9a89'],
}
const size=40
const seedPhase=(seed:number,salt:number)=>(Math.imul(seed+8,1103515245+2*salt)>>>11)%97/97
export function groundPanel(c:Pen,kind:GroundKind,seed:number,borders:readonly GroundKind[]=[],sample?:(x:number,y:number)=>GroundKind){
 const r=rng(seed*1219+88),[dark,mid,light]=tones[kind]
 const point=(x:number,y:number)=>x.toFixed(2)+' '+y.toFixed(2)
 layer(c,'Leito e planos de cor',()=>{
  c.fillStyle=mid;c.fillRect(0,0,size+.5,size+.5)
  for(let i=0;i<5;i++){
   const w=3+r()*9,x=2+r()*(36-w),y=4+r()*31
   path(c,'M'+point(x,y)+'q'+w+' -3 '+w+' 3q-3 4 -'+w+' 0Z',i%2?'#fff0b117':'#3f473625','',0)
  }
 })
 if(kind==='sett'||kind==='marble')layer(c,'Juntas, faces e bordas',()=>{
  const isMarble=kind==='marble',dx=isMarble?20:10,dy=isMarble?10:5
  const phaseX=0,phaseY=0
  for(let y=-dy+phaseY,row=0;y<40;y+=dy,row++)for(let x=-dx+phaseX+(row%2?dx*.48:0);x<40;x+=dx){
   const w=dx-.9+r()*.65,h=dy-.6+r()*.4,slant=(r()-.5)*1.1
   const outline='M'+point(x+1,y)+'l'+(w-1.4)+' '+slant+' 1 1.2 -.55 '+(h-2)+' -1 1 -'+(w-1.8)+' -.3 -.7 -1Z'
   const fill=c.createLinearGradient(x,y,x+w*.34,y+h)
   fill.addColorStop(0,light);fill.addColorStop(.38,mid);fill.addColorStop(1,r()>.62?dark:mid)
   path(c,outline,fill,'#544e427e',.45)
   line(c,'M'+point(x+1,y+1)+'l'+(w-3)+' '+slant,'#fff3cf74',.62)
   if(isMarble&&r()>.45)line(c,'M'+point(x+3,y+3)+'q4 1 7 5l5 2','#84796e52',.55)
   if(!isMarble&&r()>.76)line(c,'M'+point(x+2,y+h-1.3)+'l1 -2 2 .2','#53544769',.48)
  }
 })
 else if(kind==='meadow'||kind==='orchard')layer(c,'Gramíneas, folhas e flores',()=>{
  for(let i=0;i<20;i++){
   const x=r()*41,y=r()*41,h=1+r()*3.1
   path(c,'M'+point(x,y)+'q-1 -'+h+' -3 -'+h+'q1 1 2 3q1 -3 3 -4q-1 2 -1 4Z',i%3===0?'#a6b86baa':'#4d6744a3','',0)
   if(i%7===0){path(c,'M'+point(x,y-h)+'q-2 -2 -2 0q1 2 2 0q2 1 2 -1q-1 -1 -2 1Z',kind==='orchard'?'#d5a5a7':'#dcc778','',0)}
  }
 })
 else if(kind==='furrows')layer(c,'Camalhões, talos e espigas',()=>{
  for(let x=2;x<40;x+=8){
   path(c,'M'+x+' 0q3 8 1 21l1 19h-4q1 -16 0 -40Z','#51432f')
   line(c,'M'+(x+2)+' 0q1 20 2 41','#deb6767e',.72)
   for(let y=3+(seed%4);y<42;y+=5){
    const x0=x+3,h=3+r()*2
    line(c,'M'+point(x0,y)+'q-2 -2 -4 -2m4 2v-'+h+'m0 3q2 -3 3 -2','#84975b',.86)
    path(c,'M'+point(x0,y-h)+'q-2 -2 0 -3q2 1 0 3Z','#cdb476','',0)
   }
  }
 })
 else if(kind==='water')layer(c,'Refração e ondulações',()=>{
  for(let i=0;i<14;i++){
   const x=r()*42,y=r()*41,w=2+r()*8
   line(c,'M'+point(x,y)+'q'+w*.5+' -1.1 '+w+' -.1',i%3?'#baccab6a':'#254d5b91',.6+i%2*.25)
  }
 })
 else layer(c,'Terrões e cascalho',()=>{
  for(let i=0;i<28;i++){
   const x=r()*41,y=r()*41,w=.5+r()*2.5
   path(c,'M'+point(x,y)+'l1.2 -1 '+w+' .1 .5 .8 -'+(w+1.2)+' .6Z',i%3===0?'#d6be927c':'#594e4259','',0)
   if(kind==='mud'&&i%3===0)line(c,'M'+point(x,y)+'q2 2 4 1','#c4a58195',.61)
  }
 })
 if(sample){
  const patches=new Map<GroundKind,Path2D>()
  for(let y=0;y<40;y+=2)for(let x=0;x<40;x+=2){
   const next=sample(x+1,y+1)
   if(next===kind)continue
   let clipping=patches.get(next)
   if(!clipping){clipping=new Path2D();patches.set(next,clipping)}
   clipping.rect(x,y,2.08,2.08)
  }
  layer(c,'Margens contínuas',()=>{
   for(const [next,clipping] of patches){
    c.save();c.clip(clipping);groundPanel(c,next,seed);c.restore()
   }
  })
 }
 if(borders.length&&!sample)layer(c,'Transições orgânicas',()=>{
  for(const [side,next] of borders.entries()){
   if(next===kind)continue
   const shoreline=next==='water'||kind==='water', green=next==='meadow'||next==='orchard'
   const paint=tones[next]
   c.save()
   if(side===1){c.translate(40,40);c.rotate(Math.PI)}
   if(side===2){c.translate(40,0);c.rotate(Math.PI/2)}
   if(side===3){c.translate(0,40);c.rotate(-Math.PI/2)}
   const phase=seedPhase(seed,7+side)*6.283
   const contour=(y:number)=>2.3+Math.sin(y*.26+phase)*1.1+Math.sin(y*.72+phase)*.55
   let border='M0 0'
   for(let y=0;y<=40;y+=2)border+='L'+point(contour(y),y)
   path(c,border+'L0 40Z',shoreline?'#7f8b72':green?paint[1]:'#8e7f62','',0)
   for(let j=1;j<40;j+=3){
    const d=contour(j)
    line(c,'M'+point(d,j)+(green?'q2 -2 3 -2':'q1 1 2 0'),shoreline?'#c6c3a292':green?'#829660':'#c9b4948e',.68)
   }
   c.restore()
  }
 })
}
