import {animals,safe,wild} from './farm'
import type {Entity} from './sim'
type Mode='idle'|'patrol'|'alert'|'chase'|'attack'|'recover'|'return'
const minds=new WeakMap<Entity,{mode:Mode,wait:number}>()
export function think(e:Entity,hero:Entity,dt:number,time:number,move:(e:Entity,x:number,y:number,v:number)=>void,pose:(e:Entity,state:Entity['state'])=>void,strike:(e:Entity,t:Entity)=>void){
 if(!wild(e.role))return
 const d=animals[e.role],range=Math.hypot(e.x-hero.x,e.y-hero.y),home=Math.hypot(hero.x-e.sx,hero.y-e.sy),offset=Math.hypot(e.x-e.sx,e.y-e.sy)
 let mind=minds.get(e);if(!mind){mind={mode:'idle',wait:0};minds.set(e,mind)}
 const lost=!hero.hp||safe(hero.x,hero.y)||home>d.leash
 if(lost&&(e.angry||mind.mode==='chase')){mind.mode='return';e.angry=false;e.foe=undefined}
 if(mind.mode==='return'){
  if(offset>.45){move(e,e.sx-e.x,e.sy-e.y,d.speed*dt);pose(e,'walk');return}
  e.hp=e.max;mind.mode='idle';mind.wait=.5;pose(e,'idle');return
 }
 if(range>24&&!e.angry)return
 if(!lost&&!e.angry&&range<d.radius&&(e.role!=='boar'||home<=d.radius)){e.angry=true;mind.mode='alert';mind.wait=.38}
 if(e.angry){
  if(mind.mode==='alert'||mind.mode==='recover'){mind.wait-=dt;if(mind.wait>0){pose(e,'idle');return}}
  if(range>1.35){mind.mode='chase';move(e,hero.x-e.x,hero.y-e.y,dt*d.speed*(e.role==='boar'&&range>2?1.55:1));pose(e,'run')}
  else{mind.mode='attack';strike(e,hero);mind.mode='recover';mind.wait=.28}
  return
 }
 // Smooth patrol with hysteresis + dwell cooldown to prevent walk/idle & heading jitter
 const phase=time*.42+e.sx,x=e.sx+Math.sin(phase)*1.45,y=e.sy+Math.cos(phase*.78)*1.15
 const dist=Math.hypot(x-e.x,y-e.y)
 if(mind.wait>0){mind.wait-=dt;pose(e,'idle');return}
 if(mind.mode==='patrol'){
  if(dist>.22){move(e,x-e.x,y-e.y,dt*.62);pose(e,'walk')}
  else{mind.mode='idle';mind.wait=.45;pose(e,'idle')}
 }else{
  if(dist>.72){mind.mode='patrol';move(e,x-e.x,y-e.y,dt*.62);pose(e,'walk')}
  else pose(e,'idle')
 }
}
