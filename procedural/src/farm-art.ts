import {understory} from './forge/understory'
import {groundPanel,type GroundKind} from './forge/ground-materials'
import {threshingBarn,splitRail} from './forge/regional-architecture'
import {fixture,fieldObjects} from './forge/fixtures'
import {soil} from './farm'
import {graphic,rng,path,line,oval} from './art'
import {prop} from './environment'
import {decor} from './scenery'
import {architecture} from './city-art'
import type {Site} from './city'
const farmGround:Record<string,GroundKind>={pond:'water',road:'gravel',field:'furrows',pen:'mud',grass:'orchard'}
export function farmTile(x:number,y:number){
 const kind=farmGround[soil(x,y)],seed=((x*17+y*3)%13+13)%13
 const edge=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].some(([dx,dy])=>farmGround[soil(x+dx,y+dy)]!==kind)
 return graphic('farm/ground/'+kind+'/'+seed+(edge?'/'+x+'/'+y:''),82,42,c=>{
  c.translate(41,21);c.transform(1,.5,-1,.5,0,-20)
  c.beginPath();c.rect(0,0,40.5,40.5);c.clip()
  groundPanel(c,kind,seed,[],edge?(u,v)=>{
   const a=x+(u-20)/40,b=y+(v-20)/40
   return farmGround[soil(a+Math.sin(a*2.38+b*4.23)*.10,b+Math.sin(b*2.7-a*4.1)*.12)]
  }:undefined)
 })
}
export function ruralArt(s:Site){if(s.kind==='shrub'){
 const nearWater=[[-1,0],[0,-1],[0,1],[1,0]].some(([x,y])=>soil(s.x+x,s.y+y)==='pond')
 const species=nearWater?'reeds':s.seed%4===1?'wildflowers':s.seed%3===0?'fern':'hawthorn'
 return graphic('field/understory/'+species+'/'+s.seed%8,220,220,c=>{c.translate(110,201);understory(c,species,s.seed%8)},2)
 }if(s.kind==='warehouse')return graphic('reforged/barn/'+s.seed,320,288,c=>{c.translate(160,236);threshingBarn(c,s.seed%2===0)},1.5);if(fieldObjects.some(k=>k===s.kind))return graphic('oficina/'+s.kind+s.seed,220,220,c=>{c.translate(110,201);fixture(c,s.kind,s.seed)},1.5);if(s.kind==='fence'||s.kind==='fenceY')return graphic('farm-palisade/'+s.kind,220,220,c=>{c.translate(110,201);c.scale(.51,.62);splitRail(c,s.kind==='fence')});if(!['tools','well','cart','shrub','fenceY'].includes(s.kind))return architecture(s)
 return graphic('rural/'+s.kind,220,220,c=>{c.translate(110,201);if(s.kind==='shrub'){for(let i=0;i<12;i++)oval(c,Math.sin(i*5)*12,-5-Math.cos(i)*4,7,5,['#6a7749','#87975f','#556a48'][i%3]);return}if(s.kind==='well'){for(let i=0;i<13;i++)oval(c,0,-i,15,7,i===12?'#484f49':'#a19a81');line(c,'M-13 -12v-24m26 24v-24M-15 -37h30','#684e36',3);line(c,'M2 -37v23','#b69761');return}if(s.kind==='cart'){prop(c,'crate',0,-8);prop(c,'sack',7,-15);line(c,'M-16 -4l38 -4','#674b38',4);oval(c,-6,-4,7,8,'#544738');oval(c,-6,-4,4,5,'#b59c75');return}if(s.kind==='tools'){for(const x of [-6,2,8])line(c,'M'+x+' 0l3 -28','#70573c',2);return}path(c,'M-20 5l40 -20v4L-20 9Z','#856746');line(c,'M-18 10v-24m36 8v-24','#67533d',4)})}
