import {citizen} from './forge/citizens'
import {quadruped} from './forge/herds'
import {champion} from './forge/champion'
import {warriorOutfit} from './gear'
import {equipmentKey} from './items'
import {forgetGraphic,graphic,path,oval} from './art'
export type Action='idle'|'walk'|'run'|'guard'|'draw'|'sheathe'|'slash'|'diagonal'|'spin'|'charge'|'stun'|'respawn'|'heavy'|'hurt'|'dead'
export const people={
 warrior:{coat:'#566d76',trim:'#bb9c5f',hair:'#48372f',armor:true},
 merchant:{coat:'#8f5143',trim:'#d8b780',hair:'#583f2d',armor:false},
 guard:{coat:'#54646c',trim:'#aa8a55',hair:'#413a31',armor:true},
 farmer:{coat:'#927954',trim:'#c7ae7e',hair:'#7f6751',armor:false}}
export type Role=keyof typeof people|'pig'|'wolf'|'boar'
const recentWarriorFrames=new Set<string>()
const warriorFrameBudget=144
const recentActorFrames=new Set<string>()
const actorFrameBudget=220

export function actor(role:Role,dir:number,action:Action,frame:number,drawn:boolean,seed=0,profession=-1){
 const key=[role,profession,dir,action,frame,drawn,seed,role==='warrior'?equipmentKey():''].join('/')
 if(role==='warrior'){
  recentWarriorFrames.delete(key)
  recentWarriorFrames.add(key)
  if(recentWarriorFrames.size>warriorFrameBudget){
   const oldest=recentWarriorFrames.values().next().value
   if(oldest!==undefined){recentWarriorFrames.delete(oldest);forgetGraphic(oldest)}
  }
 }else{
  recentActorFrames.delete(key)
  recentActorFrames.add(key)
  if(recentActorFrames.size>actorFrameBudget){
   const oldest=recentActorFrames.values().next().value
   if(oldest!==undefined){recentActorFrames.delete(oldest);forgetGraphic(oldest)}
  }
 }
 return graphic(key,150,150,c=>{
  c.translate(75,128)
  if(role==='warrior'){champion(c,dir,action,frame,drawn,warriorOutfit());return}
  const animal=role==='pig'||role==='wolf'||role==='boar'
  path(c,animal?'M-20 0q13 4 24 1l30 -10q8 -4 -3 -5l-25 4Z':'M-8 2l11 -2 13 -9 21 -8 6 -4 8 1 2 3 -7 4 -13 4 -18 13 -10 2Z','#36352f55','',0)
  oval(c,3,-1,role==='pig'?18:12,4,'#30322646')
  if(action==='respawn')c.globalAlpha=.35+.65*Math.min(1,frame/7)
  if(animal)quadruped(c,role,dir,action,frame,seed)
  else citizen(c,profession>=0?profession:role==='farmer'?18:role==='guard'?19:20,dir,action,frame)
 },role==='warrior'?2:1.5)
}
