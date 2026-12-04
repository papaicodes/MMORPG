import {buildingAnnex} from './building-annex'
import {landmark} from './landmark'
import {grad,line,path,oval,rng,type Pen} from '../art'
import {layer} from './layers'
import {designs} from './building'

const cream='#efdfba', oak='#5a3d31', shade='#645947'
function arch(c:Pen,x:number,y:number,w:number,h:number,door:boolean){
 c.save();c.translate(x,y)
 const outline='M0 0V-'+(h-w*.46)+'q0 -'+w*.46+' '+w*.5+' -'+w*.46+'t'+w*.5+' '+w*.46+'V0Z'
 path(c,outline,door?'#503b32':'#7d6956','#46382f',1.8)
 c.save();c.clip(new Path2D(outline))
 if(door){for(let i=2;i<w;i+=3.1)line(c,'M'+i+' 0v-'+h,'#a37b4d',1);for(const dy of [-4,-h*.6])line(c,'M0 '+dy+'q5 -1 8 0','#383937',2.2)}
 else{c.fillStyle=grad(c,0,w,h,'#99b6ad','#374f56','#263d43');c.fillRect(1,1-h,w-2,h-2);for(let i=-h;i<w+h;i+=7)line(c,'M'+i+' 0l'+h+' -'+h+'m-'+h+' 0l'+h+' '+h,'#ccb99799',.55);line(c,'M'+w*.5+' 0v-'+h,cream,1.2)}
 c.restore();path(c,'M-2 0h'+(w+4)+'l-1 2h-'+(w+2)+'Z',shade);c.restore()
}
function roof(c:Pen,w:number,d:number,rise:number,h:number,x:number,y:number,seed:number,tiles:string[]){
 c.save();c.transform(1,.46,d*.5/rise,-1-d*.23/rise,x-3,y-h+2)
 const rand=rng(seed+61),width=w+7
 path(c,'M0 0h'+width+'v'+rise+'H0Z',oak)
 for(let row=Math.ceil(rise/5)-1;row>=0;row--){const top=Math.min(rise,(row+1)*5);for(let i=-(row%2)*4;i<width;i+=8){
 const a=Math.max(0,i),b=Math.min(width,i+8),bottom=row*5
 path(c,'M'+a+' '+top+'H'+b+'V'+(bottom+1)+'q-2 -2 -'+(b-a)+' -1Z',tiles[Math.floor(rand()*tiles.length)],'#604c43',.45)
 line(c,'M'+(a+.7)+' '+(bottom+1)+'q3 -1 '+Math.max(0,b-a-1.6)+' 0','#e3c69477',.65)
 }}
 c.restore()
}
export function quarterHouse(c:Pen,kind:string,seed:number){
 const plan=designs[kind];if(!plan)return
 const {w,d,roof:tiles,use}=plan
 const fort=use==='fort',civic=use==='palace',shop=use==='trade'
 const variant=((seed%7)+7)%7,halfTimber=!fort&&!civic
 const h=plan.h*.81,rise=plan.rise*(kind==='warehouse'?.62:1.1),ox=-(w+d)/2,oy=-w*.23
 const front=(fn:()=>void)=>{c.save();c.transform(1,.46,0,1,ox,oy);fn();c.restore()}
 const end=(fn:()=>void)=>{c.save();c.transform(1,-.46,0,1,ox+w,oy+w*.46);fn();c.restore()}
 layer(c,'Sombra do volume',()=>path(c,'M'+ox+' '+oy+'l'+w+' '+w*.46+' '+d+' -'+d*.46+' '+h*.66+' -'+h*.27+' -'+(d+6)+' '+(d*.46+6)+' -'+(w+h*.72)+' -'+w*.35+'Z','#393a3552','',0))
 function wall(n:number,dark:boolean){
 const rand=rng(seed+Math.round(n)),masonry=fort||civic,base=masonry?h:12
 c.fillStyle=dark?'#bfac8c':'#edd7ac';c.fillRect(0,-h,n,h)
 c.fillStyle=dark?'#8c8373':'#a79d87';c.fillRect(0,-base,n,base)
 for(let row=0;row<base/6;row++)for(let x=-(row%2)*7;x<n;x+=14){
 const a=Math.max(0,x),b=Math.min(n,x+13.8),y=-row*6
 path(c,'M'+a+' '+y+'l.6 -5.6L'+(b-.7)+' '+(y-5.5)+'L'+b+' '+(y-.5)+'Z',(dark?['#928979','#9b907e','#847e70']:['#bcb097','#c5baa0','#b4a88e'])[Math.floor(rand()*3)],'#716a5b',.35)}
 if(!masonry){const bays=variant%3===0?3:4;for(let i=0;i<bays;i++){const x=i*n/bays;line(c,'M'+(x+2)+' -10v-'+(h-10),oak,3.8);line(c,'M'+(x+3)+' -12v-'+(h-15),'#987349',.8);if(variant%3===1)line(c,'M'+(x+3)+' -'+h*.56+'l'+(n/bays-5)+' -'+h*.34,oak,2.8);else if(variant%3===2)line(c,'M'+(x+3)+' -'+h*.89+'l'+(n/bays-5)+' '+h*.34,oak,2.8);else line(c,'M'+(x+3)+' -'+h*.55+'l'+(n/bays-5)+' -'+h*.29,oak,2.8)}
 line(c,'M0 -'+(variant%2?h*.56:h*.5)+'h'+n,oak,3)}
 const count=masonry?4:variant%3===0?3:4
 for(let i=0;i<count;i++){const x=(i+.5)*n/count-5.5;arch(c,x,-h*.58,masonry?10:variant%2?11:13,h*(variant%2?.28:.31),false)}
 }
 layer(c,'Alvenaria e enxaimel',()=>{front(()=>wall(w,false));end(()=>{wall(d,true);path(c,'M0 -'+h+'L'+d*.5+' -'+(h+rise)+'L'+d+' -'+h+'Z',civic?'#bcaf92':'#ceba98');line(c,'M1 -'+h+'h'+(d-2)+'m-'+d*.5+' 0v-'+rise,oak,2.6);arch(c,d*.43,-h-3,9,rise*.48,false)})})
 layer(c,'Portal e oficinas',()=>front(()=>{arch(c,w*.38,0,w*.19,Math.min(h*.57,39),true);for(const x of [w*.11,w*.74])arch(c,x,-12,13,19,false)
 if(shop){path(c,'M0 -34h'+w*.33+'l-5 13H-6Z',kind==='forge'?'#735643':'#73897c');for(let x=1;x<w*.3;x+=7)line(c,'M'+x+' -33l-5 12','#dcc398',2.2);line(c,'M-5 -20V0','#65503b',2)}
 if(kind==='barracks'){for(const x of [w*.15,w*.72]){line(c,'M'+x+' -41h15','#54453b',2);path(c,'M'+x+' -40h14v17l-7 4 -7 -4Z','#4d6274');line(c,'M'+(x+4)+' -34h6m-3 -2v8','#e2be78',.8)}}
 if(civic){for(const x of [w*.31,w*.64]){path(c,'M'+x+' 0v-43h5V0Z','#d4c7a9');line(c,'M'+(x-2)+' -42h9','#94866d',4)}path(c,'M'+w*.27+' -43l'+w*.21+' -12 '+w*.22+' 12Z',cream)}
 }))
 if(halfTimber&&variant%3!==0)layer(c,'Volume anexo',()=>front(()=>{
  const x=variant%2?w*.7:w*.05,span=w*.24
  path(c,'M'+x+' 0v-25l'+span+' 0v25Z','#ad9877','#5e4b3a',1.2)
  for(let j=1;j<4;j++)line(c,'M'+(x+j*span/4)+' -24v23','#6b503b',1.3)
  path(c,'M'+(x-5)+' -25l'+(span*.5)+' -18 '+(span*.5+7)+' 19 -'+span+' 2Z',tiles[(variant+1)%tiles.length],'#4b4039',1.6)
  line(c,'M'+(x-3)+' -26l'+span+' 1','#e5cdab88',1)
 }))
 layer(c,'Cobertura e cumeeira',()=>{path(c,'M'+(ox+d*.5)+' '+(oy-h-rise-d*.23)+'l'+w+' '+w*.46+' '+d*.5+' '+(rise-d*.23)+' -'+w+' -'+w*.46+'Z',tiles[0]);roof(c,w,d,rise,h,ox,oy,seed,tiles);line(c,'M'+(ox+d*.5)+' '+(oy-h-rise-d*.23)+'l'+w+' '+w*.46,'#554638',3);line(c,'M'+(ox+d*.5)+' '+(oy-h-rise-d*.23-2)+'l'+w+' '+w*.46,'#d4c1a16b',1.1)})
 if(halfTimber&&variant%2===0)layer(c,'Água-furtada',()=>{const x=ox+w*(variant%3===0?.29:.61),y=oy-h-rise*.53+w*.13
  path(c,'M'+(x-12)+' '+y+'l10 -19 19 8 -9 20Z','#7c837d','#4e493e',1.3)
  path(c,'M'+(x-7)+' '+(y-1)+'l6 -11 10 4 -4 12Z','#b5a58b','#564a40',1)
  path(c,'M'+(x-2)+' '+(y-3)+'v-7l6 2v7Z','#455c5a')
  line(c,'M'+(x+1)+' '+(y-9)+'v7','#d9d3af',.8)
 })
 layer(c,'Detalhes de distrito',()=>front(()=>{if(shop){path(c,'M'+(w*.72)+' -'+(h*.5)+'l12 -5 16 5 -12 6Z',kind==='arms'?'#607c87':kind==='defense'?'#8b5f46':'#a1784f');line(c,'M'+(w*.72+12)+' -'+(h*.5-5)+'v18','#5b4735',1.7)}else if(kind==='barracks'){for(const x of [w*.15,w*.72]){line(c,'M'+x+' -41h15','#54453b',2);path(c,'M'+x+' -40h14v17l-7 4 -7 -4Z','#4d6274');line(c,'M'+(x+4)+' -34h6m-3 -2v8','#e2be78',.8)}}
 if(civic){for(const x of [w*.13,w*.85]){line(c,'M'+x+' -'+(h*.6)+'v-'+(h*.2),'#75674e',2);path(c,'M'+x+' -'+(h*.8)+'q7 -3 11 1l-2 12 -9 -3Z','#91524f')}}else if(!fort){for(const x of [w*.14,w*.79]){path(c,'M'+x+' -'+(h*.39)+'l16 0 -2 5 -13 0Z','#825d42');for(let i=0;i<6;i++)oval(c,x+2+i*2,-h*.39-1-(i%2)*2,1.7,1.3,i%3?'#70915a':'#b88178')}}}))
 layer(c,'Chaminé ou campanário',()=>{const x=ox+w*.74+d*.42,y=oy+w*.33-h-rise*.76
 if(fort||civic){path(c,'M'+x+' '+y+'l-12 -5v-27l12 5 13 -6v27Z','#b5a98e');path(c,'M'+(x-14)+' '+(y-31)+'l14 -27 15 25 -15 7Z',tiles[0]);line(c,'M'+(x-5)+' '+(y-22)+'v9','#484c45',3)}
 else{const chimney=kind==='forge'?33:18;path(c,'M'+x+' '+y+'l-5 -2v-'+chimney+'l6 2 5 -2v'+chimney+'Z','#aa856a');for(let j=3;j<chimney;j+=5)line(c,'M'+(x-4)+' '+(y-j)+'l5 2 4 -2','#755e50',.8);line(c,'M'+(x-6)+' '+(y-chimney-2)+'l7 2 6 -2','#61554a',3)}})
 const elevated=kind==='bank'||kind==='congress'
 buildingAnnex(c,kind,ox+w*.31,oy+w*.31*.46)
 landmark(c,kind,elevated?ox+w*.36+d*.5:ox+w*.18,elevated?oy+w*.16-h-rise-d*.18:oy+w*.09)

}
