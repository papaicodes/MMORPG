import {bag,worn,catalog,invalidate,slots,type Stack,type Slot} from './items'
import {training,skills} from './combat'
import {journal} from './quests'
const key='valen.adventure.v1'
export type Place='burgo'|'farm'
export type Drop={x:number,y:number,items:Stack[]}
export const drops:Drop[]=[]
export function load(){try{const s=JSON.parse(localStorage.getItem(key)??'null');if(s?.version!==1||!Array.isArray(s.bag)||s.bag.length!==40)return null
 const stack=(v:Stack|null)=>v&&catalog[v.id]&&Number.isInteger(v.count)&&v.count>0&&v.count<=catalog[v.id].limit?v:null
 bag.splice(0,40,...s.bag.map(stack));for(const k of Object.keys(slots) as Slot[]){delete worn[k];const a=stack(s.worn[k]);if(a&&catalog[a.id].slot===k)worn[k]=a}invalidate()
 training.level=Math.max(1,Math.min(6,s.level|0));training.energy=Math.max(0,Number(s.energy)||0);training.known=s.known.filter((id:string)=>id in skills);training.bar=Array.from({length:8},(_,i)=>training.known.includes(s.bar[i])?s.bar[i]:null);Object.assign(journal,s.journal);drops.push(...(s.drops??[]));return s
 }catch(e){console.warn('Falha ao restaurar personagem',e);return null}}
export function write(map:Place,x:number,y:number,hp:number,coins:number,xp:number){try{localStorage.setItem(key,JSON.stringify({version:1,map,x,y,hp,coins,xp,level:training.level,energy:training.energy,known:training.known,bar:training.bar,bag,worn,journal,drops}));return true}catch(e){console.error('Falha ao salvar personagem',e);return false}}
