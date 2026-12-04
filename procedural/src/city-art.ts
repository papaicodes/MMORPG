import {groundPanel,type GroundKind} from './forge/ground-materials'
import {gatePortal} from './forge/regional-architecture'
import {fixture,fieldObjects} from './forge/fixtures'
import {quarterHouse} from './forge/quarter-house'
import {building,designs} from './forge/building'
import {crown,woodland} from './forge/gardens'
import {house} from './forge/house'
import {graphic,path,line,oval,rng,grad,type Pen} from './art'
import {masonry,tree,prop} from './environment'
import {decor} from './scenery'
import {surface,type Site} from './city'
const cityGround:Record<string,GroundKind>={garden:'meadow',water:'water',marble:'marble',border:'sett',street:'sett',bridge:'sett',court:'gravel'}
export function paving(x:number,y:number){
 const kind=cityGround[surface(x,y)],seed=((x*19+y*31)%13+13)%13
 const neighbors=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
 const borders=[surface(x-1,y),surface(x+1,y),surface(x,y-1),surface(x,y+1)].map(value=>cityGround[value])
 const softEdge=kind!=='water'&&surface(x,y)!=='bridge'&&neighbors.some(([dx,dy])=>{const other=cityGround[surface(x+dx,y+dy)];return other!==kind&&other!=='water'})
 return graphic('city/ground/'+kind+'/'+seed+'/'+borders.join('/')+(softEdge?'/'+x+'/'+y:''),82,42,c=>{
  c.translate(41,21);c.transform(1,.5,-1,.5,0,-20)
  c.beginPath();c.rect(0,0,40.5,40.5);c.clip()
  groundPanel(c,kind,seed,borders,softEdge?(u,v)=>{
   const a=x+(u-20)/40,b=y+(v-20)/40
   const next=cityGround[surface(a+Math.sin(a*2.38+b*4.23)*.09,b+Math.sin(b*2.7-a*4.1)*.09)]
   return next==='water'?kind:next
  }:undefined)
 })
}
function curtain(c:Pen,w:number,h:number,seed:number){c.save();c.transform(1,.5,0,1,-w/2,-w/4-h);masonry(c,w,h,seed);for(let i=0;i<w;i+=11){c.fillStyle='#a59983';c.fillRect(i,-7,7,8);c.fillStyle='#d3c6a8';c.fillRect(i,-8,7,2)}c.restore()}
function flag(c:Pen,x:number,y:number){line(c,'M'+x+' '+y+'v-37','#675340',2);c.save();c.translate(x,y-36);path(c,'M0 0q8 -3 17 0l-3 6 2 5q-9 -3 -16 0Z','#943e3f');line(c,'M2 3h9','#dabe6d',1.5);c.restore()}
function turret(c:Pen,x:number,y:number,h:number){c.save();c.translate(x,y);oval(c,0,0,19,8,'#645f53');c.fillStyle=grad(c,-18,18,0,'#bfb599','#aa9c83','#726e65');c.fillRect(-18,-h,36,h);for(let j=4;j<h;j+=7){line(c,'M-18 '+(-j)+'q17 6 36 0','#70685966');for(let i=-13+j%3;i<18;i+=11)line(c,'M'+i+' '+(-j+2)+'v5','#756a6044')}oval(c,0,-h,19,7,'#b6ab91');path(c,'M-21 '+(-h)+'Q-8 '+(-h-13)+' 0 '+(-h-38)+'Q6 '+(-h-15)+' 21 '+(-h)+'Q0 '+(-h+10)+' -21 '+(-h)+'Z',grad(c,-20,20,0,'#99664e','#985440','#653e37'));line(c,'M-1 '+(-h+13)+'v11','#373b38',4);flag(c,0,-h-37);c.restore()}
export function architecture(s:Site){const k=s.kind
 if(k==='portal')return graphic('reforged/portal',220,220,c=>{c.translate(110,201);gatePortal(c)},2)
 if(fieldObjects.some(id=>id===k))return graphic('oficina/'+k+s.seed,220,220,c=>{c.translate(110,201);fixture(c,k,s.seed)},1.5)
 if(designs[k])return graphic('facade/'+k+s.seed,320,288,c=>{c.translate(160,236);quarterHouse(c,k,s.seed)},1.5)
 if(k==='tree'||k==='fountain')return graphic('garden/'+k+s.seed,220,220,c=>{c.translate(110,201);if(k==='tree')woodland(c,s.seed);else crown(c)},2)
 if(k==='lodge')return graphic('townhouse/'+s.seed,220,220,c=>{c.translate(110,190);c.scale(1.15,1.15);house(c,s.seed,s.seed%3?'slate':'clay')})
 if(['market','lodge','warehouse','shop','arms','defense','forge'].includes(k)&&k!=='forge'&&k!=='arms'&&k!=='defense')return decor({kind:k==='market'?'stall':k==='warehouse'?'barn':'house',x:0,y:0,seed:s.seed})
 return graphic('capital/'+k+s.seed,220,220,c=>{c.translate(110,201);oval(c,5,-1,37,10,'#373b3344')
 if(k==='freight'){prop(c,'crate',-14,-5);prop(c,'barrel',5,-4);prop(c,'sack',20,0);return}
 if(k==='tree'){tree(c,s.seed);return}if(k==='bench'){prop(c,'bench',0,0);return}if(k==='banner'){flag(c,0,0);prop(c,'torch',6,1);return}
 if(k==='dummy'){line(c,'M0 0v-36M-12 -26h24','#6b5138',4);oval(c,0,-37,6,7,'#ba9766');return}
 if(k==='tower'){turret(c,0,-3,70);return}if(k.startsWith('wall')||k==='rail'){if(k!=='wallX')c.scale(-1,1);curtain(c,81,k==='rail'?14:41,3);return}
 if(k==='portal'||k==='fountain'){for(let i=0;i<4;i++)oval(c,0,-i*3,43-i*3,17-i,'#'+['797369','aca48b','777769','c5b99a'][i]);oval(c,0,-10,32,10,'#528f90')
 if(k==='portal'){c.lineWidth=8;c.strokeStyle='#8a816f';c.beginPath();c.ellipse(0,-44,21,35,-.13,0,7);c.stroke();oval(c,0,-43,16,29,'#72cfc49e');line(c,'M-8 -23q28 -30 7 -48','#d4ffe6',2)}
 else{for(const [y,w] of [[-15,10],[-28,22],[-42,6],[-50,14],[-58,4]]){c.fillStyle='#b8ad92';c.fillRect(-w/2,y,w,12);oval(c,0,y,w,4,'#d7c8a7')}for(const dir of [-1,1])line(c,'M0 -55q'+dir*22+' -12 '+dir*30+' 43','#c1eeee',1.8)}return}
 if(k==='congress'||k==='hall'||k==='bank'){for(const side of [-1,1]){c.save();c.translate(side*38,-18);curtain(c,54,52,s.seed);path(c,'M-31 -67l25 -22 39 18 -27 19Z','#627775');for(const x of [-16,-3,10])line(c,'M'+x+' '+(-43+x*.5)+'v14','#494b42',3);c.restore()}}
 if(k==='keep'||k==='hall'){turret(c,-42,-17,52);turret(c,39,-18,62)}
 for(const side of [-1,1]){c.save();c.transform(side,-.45,0,1,0,-71);masonry(c,49,70,s.seed+side);for(const x of [9,29]){path(c,'M'+x+' 34v-13q4 -10 8 0v13Z','#494c46');line(c,'M'+(x-2)+' 35h12','#d5c6aa',2)}c.restore()}
 path(c,'M-54 -94L-17 -123L23 -137L55 -95L0 -69Z',grad(c,-54,54,0,'#83928b','#667978','#455657'));line(c,'M-53 -94L0 -69L55 -95','#d5bc91',2)
 path(c,'M-11 -5v-27q10 -18 21 0v27l-10 5Z','#483b30');line(c,'M0 -30v27','#987b50')
 if(['congress','bank','registry'].includes(k)){for(let i=0;i<3;i++)path(c,'M-35 '+(-8+i*3)+'l30 14 39 -17 -5 -2 -35 14 -24 -12Z','#bcae91');for(const x of [-28,-16,14,28]){const y=-Math.abs(x)*.42;c.fillStyle='#c2b59b';c.fillRect(x-3,y-46,6,43);line(c,'M'+(x-4)+' '+(y-46)+'h9','#e2d0aa',3)}path(c,'M-35 -56L0 -84L36 -56L0 -42Z','#bcaa87');if(k==='congress'){oval(c,0,-112,23,17,'#718f86');turret(c,0,-123,9)}}
 if(k==='forge'){path(c,'M24 -11v-67h13v67Z','#826a5a');oval(c,25,-10,12,9,'#723929');oval(c,25,-10,7,6,'#f9a348');prop(c,'barrel',-26,-2)}
 if(k==='arms'||k==='defense'){for(let i=0;i<3;i++){if(k==='arms')line(c,'M'+(18+i*6)+' -5l4 -27','#ced0bc',2);else oval(c,17+i*8,-12,5,8,'#997455')}prop(c,'sign',-27,0)}
 flag(c,-35,-38);if(k==='keep')turret(c,39,-5,45)
 })}
