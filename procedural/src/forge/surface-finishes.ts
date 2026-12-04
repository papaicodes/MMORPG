import {grad,line,path,rng,type Pen} from '../art'
import {layer} from './layers'
export const surfaceNames={
 oak:'Carvalho oleado', weathered:'Madeira envelhecida', limestone:'Cantaria', fieldstone:'Pedra bruta',
 marble:'Mármore', plaster:'Reboco', brick:'Tijolo cozido', slate:'Ardósia', clay:'Cerâmica',
 iron:'Ferro batido', steel:'Aço polido', bronze:'Bronze', gold:'Ouro',
 leather:'Couro curtido', linen:'Linho tecido',
}
export type SurfaceFinish=keyof typeof surfaceNames
const ramps:Record<SurfaceFinish,[string,string,string]>={
 oak:['#513225','#936541','#d3a575'],weathered:['#494638','#806b52','#ad9875'],
 limestone:['#716b60','#b6a990','#dcd0af'],fieldstone:['#50534c','#86847a','#ada693'],
 marble:['#8e8887','#cbc0a6','#efe7ce'],plaster:['#917551','#d6b990','#f2d6a3'],
 brick:['#663f33','#a45d46','#d08760'],slate:['#34464d','#627e84','#a2b7b8'],
 clay:['#603e35','#a5684e','#c79166'],iron:['#313536','#676a64','#a19f8b'],
 steel:['#313d49','#758894','#dae3dd'],bronze:['#504334','#9c7953','#dfba7c'],
 gold:['#72502d','#c6a454','#f2dd94'],leather:['#4d342e','#91624a','#c99b70'],
 linen:['#7b7057','#b4a280','#dbcda7'],
}
export function finishSurface(c:Pen,kind:SurfaceFinish,w:number,h:number,seed:number,tint?:string){
 const [shadow,color,highlight]=ramps[kind],random=rng(seed+403)
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
 layer(c,'Base e planos de luz',()=>{c.fillStyle=grad(c,0,w,h,highlight,tint??color,shadow);c.fillRect(0,0,w,h)})
 layer(c,'Estrutura e acabamento',()=>{
  if(kind==='oak'||kind==='weathered'){
   const rows=Math.max(4,Math.floor(h/3))
   for(let i=0;i<rows;i++){
    const y=(i+.5)*h/rows,warp=(random()-.5)*h*.38
    line(c,'M0 '+y+'Q'+w*.24+' '+(y+warp)+' '+w*.53+' '+(y-warp*.35)+'T'+w+' '+(y+warp*.2),(i%3?shadow:highlight)+'88',i%3?.65:1)
   }
   const x=w*.66,y=h*.58
   line(c,'M'+(x-w*.13)+' '+y+'q'+w*.15+' -'+h*.17+' '+w*.28+' 0q-'+w*.16+' '+h*.12+' -'+w*.28+' 0Z',shadow+'a0',.8)
  }else if(kind==='limestone'||kind==='brick'||kind==='fieldstone'||kind==='slate'||kind==='clay'){
   const rows=kind==='fieldstone'?3:5, step=h/rows,width=w/(kind==='brick'?4:3)
   for(let row=0;row<rows;row++)for(let col=-1;col<4;col++){
    const x=col*width+row%2*width*.5,y=row*step,slant=(random()-.5)*step*.24
    const d=kind==='fieldstone'
     ?'M'+(x+2)+' '+(y+step*.24)+'q'+width*.28+' -'+step*.40+' '+width*.54+' -'+step*.21+'l'+width*.32+' '+step*.27+' -.8 '+step*.4+' -'+width*.5+' '+step*.24+' -'+width*.26+' -'+step*.23+'Z'
     :kind==='clay'
     ?'M'+(x+1)+' '+y+'l'+(width-2)+' '+slant+'v'+(step*.68)+'q-'+(width*.27)+' '+(step*.42)+' -'+(width-2)+' 0Z'
     :'M'+x+' '+(y+1)+'l'+(width-2)+' '+slant+' 1 '+(step-3)+' -'+(width-1)+' '+(-slant)+'Z'
    path(c,d,[color,shadow,highlight][Math.floor(random()*3)]+(kind==='fieldstone'?'7a':'58'),shadow+'aa',.58)
    if(kind==='slate')line(c,'M'+(x+2)+' '+(y+step-2)+'l'+(width-4)+' '+slant,highlight+'9c',.85)
    if(kind==='limestone'||kind==='brick')line(c,'M'+(x+1)+' '+(y+1.8)+'l'+(width-3)+' '+slant,highlight+'81',.68)
   }
  }else if(kind==='marble'||kind==='plaster'){
   for(let i=0;i<11;i++){
    const y=random()*h,x=random()*w
    line(c,'M'+x+' '+y+'q'+w*.16+' -'+h*.14+' '+w*.24+' -'+h*.10+'t'+w*.16+' -'+h*.16,kind==='marble'?shadow+'66':highlight+'48',kind==='marble'?.85:1.1)
   }
  }else if(kind==='linen'||kind==='leather'){
   for(let i=0;i<16;i++){
    const x=random()*w,y=random()*h
    line(c,'M'+x+' '+y+(kind==='linen'?'l2 .5m-1 -1 .1 1.7':'q3 -1 5 0'),(i%2?highlight:shadow)+'86',.55)
   }
   if(kind==='linen')for(let x=1;x<w;x+=2)line(c,'M'+x+' 0v'+h,shadow+'2b',.4)
   for(let x=2;x<w-1;x+=3)line(c,'M'+x+' '+(h-3)+'l1 1',highlight,.62)
  }else{
   if(kind==='bronze'){
   for(let i=0;i<7;i++){const x=random()*w,y=random()*h
    path(c,'M'+x+' '+y+'q3 -5 9 -2l2 3 -6 3 -4 -2Z','#537b665d','',0)
   }
  }
  path(c,'M0 '+h*.66+'L'+w*.69+' 0H'+w*.83+'L'+w*.25+' '+h+'H0Z',highlight+'42','',0)
   for(let i=0;i<7;i++){
    const x=random()*w,y=random()*h
    line(c,'M'+x+' '+y+'l'+(2+random()*4)+' -1',i%3?highlight+'99':shadow+'8c',kind==='iron'?.85:.48)
   }
  }
 })
 c.restore()
}
