import {think} from './creature-ai'
import {animals,wild,herds,farmer,entry,farmPass,safe} from './farm'
import {load,write,drops,type Place} from './persistence'
import {receive} from './items'
import {current,journal,xpNeeded} from './quests'
import {training,skills,capacity,resolve,type Skill} from './combat'
import {worn,attributes} from './items'
import type {Role,Action} from './actors'
import {pass,services,exit} from './city'
export type NpcDialogue={name:string,service:string,dialog:string}
export type Entity={role:Role,x:number,y:number,sx:number,sy:number,hp:number,max:number,dir:number,state:Action,time:number,duration:number,hit:boolean,foe?:Entity,angry:boolean,drawn:boolean,skill?:Skill}
function spawn(role:Role,x:number,y:number,hp:number):Entity{return {role,x,y,sx:x,sy:y,hp,max:hp,dir:2,state:'idle',time:0,duration:0,hit:false,angry:false,drawn:false}}
const saved=load()
export const region:Place=saved?.map==='farm'?'farm':'burgo',farm=region==='farm'
const walkable=farm?farmPass:pass,start=farm?entry:{x:42,y:44}
export const hero=spawn('warrior',start.x,start.y,attributes().maxHp)
if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&walkable(saved.x,saved.y)){hero.x=saved.x;hero.y=saved.y;hero.hp=Math.min(hero.max,Math.max(0,saved.hp))}
export const entities=[hero,...(farm?[spawn('farmer',farmer.x,farmer.y,70),...herds.flatMap(([role,x,y,n])=>Array.from({length:n},(_,i)=>spawn(role,x+i%3*1.5,y+Math.floor(i/3)*1.2,animals[role].hp)))]:[...services.map(n=>spawn(n.recipe<6?'guard':'merchant',n.x,n.y,80)),spawn('guard',38,44,90),spawn('guard',42,10,90)])]
export const npcInfo=(e:Entity)=>farm?undefined:services[entities.indexOf(e)-1]
export const world={target:null as Entity|null,auto:false,coins:Number(saved?.coins??5),xp:Number(saved?.xp??0),message:farm?'Fazenda Gurgel · fale com o fazendeiro.':'Bem-vindo a Burgo.',damage:[] as {e:Entity,n:number,critical:boolean,effect:Skill}[]}
let leaving=false
export function save(){if(!leaving)write(region,hero.x,hero.y,hero.hp,world.coins,world.xp)}
window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
function travel(map:Place,x:number,y:number){if(leaving)return;if(!write(map,x,y,hero.hp,world.coins,world.xp)){world.message='Falha ao salvar a travessia.';return}leaving=true;document.body.style.transition='opacity .18s';document.body.style.opacity='.15';setTimeout(()=>location.reload(),180)}
export function revive(){if(hero.hp)return;hero.hp=hero.max;travel('burgo',42,44)}
function experience(amount:number){world.xp+=amount;while(training.level<6&&world.xp>=xpNeeded()){world.xp-=xpNeeded();training.level++;hero.max=attributes().maxHp;hero.hp=hero.max;training.energy=capacity();world.message='Nível '+training.level+' alcançado!'}}
export function contract(){const q=current();if(!hero.hp||!farm||Math.hypot(hero.x-farmer.x,hero.y-farmer.y)>2.3||!q||training.level<q.level)return;if(!journal.accepted){journal.accepted=true;journal.count=0}else if(journal.count>=q.count){if(receive(q.item,1)){world.message='Libere um espaço para receber o prêmio.';return}world.coins+=q.coins;experience(q.xp);journal.index++;journal.accepted=false;journal.count=0}save()}
const dist=(a:Entity,b:Entity)=>Math.hypot(a.x-b.x,a.y-b.y)
function set(e:Entity,state:Action,duration=0){if(e.state!==state||duration){Object.assign(e,{state,time:0,duration,hit:false})}}
function move(e:Entity,x:number,y:number,v:number){const d=Math.hypot(x,y);if(!d)return;const nx=e.x+x/d*v,ny=e.y+y/d*v;if(e===hero){if(!farm&&Math.abs(nx-exit.x)<2.6&&ny<1.3){travel('farm',entry.x,entry.y);return}if(farm&&Math.abs(nx-entry.x)<3&&ny>53.4){travel('burgo',40,2.5);return}}
 if(!walkable(nx,ny)||wild(e.role)&&safe(nx,ny)){const allowed=(a:number,b:number)=>walkable(a,b)&&(!wild(e.role)||!safe(a,b));if(allowed(nx,e.y))e.x=nx;else if(allowed(e.x,ny))e.y=ny;return}
 e.x=nx;e.y=ny;face(e,x,y)}
function face(e:Entity,x:number,y:number){e.dir=(Math.round(Math.atan2((x+y)*.5,x-y)*4/Math.PI*(e.role==='warrior'?4:1))/(e.role==='warrior'?4:1)+8)%8}
export function cycle(){const pigs=entities.filter(e=>wild(e.role)&&e.hp>0).sort((a,b)=>dist(a,hero)-dist(b,hero));world.target=pigs[(pigs.indexOf(world.target!)+1)%pigs.length]??null}
export function interact(){if(!hero.hp)return;const drop=farm&&drops.find(d=>Math.hypot(d.x-hero.x,d.y-hero.y)<2);if(drop){for(const it of drop.items)it.count=receive(it.id,it.count);drop.items=drop.items.filter(it=>it.count);if(!drop.items.length)drops.splice(drops.indexOf(drop),1);world.message=drop.items.length?'Mochila cheia · saque permanece no chão.':'Saque recolhido.';save();return}
 const npc=entities.find(e=>e!==hero&&!wild(e.role)&&dist(e,hero)<2.3),info=npc&&npcInfo(npc);if(npc?.role==='farmer')window.dispatchEvent(new Event('quest-dialog'));if(info?.name==='Mestre de Habilidades')window.dispatchEvent(new Event('trainer'));else if(info)window.dispatchEvent(new CustomEvent<NpcDialogue>('npc-dialog',{detail:{name:info.name,service:info.service,dialog:info.dialog}}));world.message=info?info.name+': '+info.dialog:npc?'Um momento, viajante.':'Aproxime-se para interagir.'}
export function equip(){if(worn.weapon&&!hero.duration)set(hero,hero.drawn?'sheathe':'draw',.45)}
let combo=0,pending:Skill|null=null
export function cancel(){pending=null;world.auto=false;if(hero.hp&&hero.skill){hero.foe=undefined;hero.skill=undefined;set(hero,'idle')}}
export function learn(id:Skill){const d=skills[id];if(!entities.some(e=>npcInfo(e)?.name==='Mestre de Habilidades'&&dist(hero,e)<2.3)||training.known.includes(id)||training.level<d.level||world.coins<d.price)return false
 world.coins-=d.price;training.known.push(id);const i=training.bar.indexOf(null);if(i>=0)training.bar[i]=id;return true}
export function cast(id:Skill){if(!training.known.includes(id)||training.cool[id]>0||training.energy<skills[id].cost||!worn.weapon||!hero.hp){world.message='Habilidade indisponível.';return}
 if(!world.target?.hp||!wild(world.target.role)||safe(hero.x,hero.y)){world.message='Selecione uma criatura em uma região de combate.';return}pending=id}
export function attack(e:Entity,t:Entity|null,heavy=false){if(e===hero){cast(heavy?'heavy':'cut');return}if(!t?.hp||e.duration||dist(e,t)>1.7)return;face(e,t.x-e.x,t.y-e.y);e.foe=t;set(e,'slash',wild(e.role)?animals[e.role].interval:1.2)}
function perform(dt:number){const t=world.target,id=pending??(world.auto?'cut':null);if(!id||!t?.hp||!wild(t.role)||safe(hero.x,hero.y)||!hero.hp||!worn.weapon)return
 const d=skills[id],r=dist(hero,t);if(training.cool[id]>0||training.energy<d.cost)return
 if(!hero.drawn){equip();return}
 if(id==='charge'&&r>d.reach&&!world.auto){pending=null;world.message='Investida fora de alcance.';return}
 if(r>(id==='charge'?1.6:d.reach)){world.message='Alvo fora de alcance · aproximando';move(hero,t.x-hero.x,t.y-hero.y,dt*(id==='charge'&&r<=d.reach?10:3.8));set(hero,'run');return}
 pending=null;hero.skill=id;hero.foe=t;face(hero,t.x-hero.x,t.y-hero.y);training.energy-=d.cost;training.cool[id]=d.cd;set(hero,id==='cut'&&combo++%2?'diagonal':d.anim,(id==='heavy'?1.2:.85)/attributes().speed)}
function damage(e:Entity,t:Entity){if(!farm||safe(hero.x,hero.y)||!hero.hp)return;const a=attributes();const {n,critical}=resolve(e===hero?skills[e.skill??'cut'].power:1,wild(e.role)?animals[e.role].attack:a.attack,wild(t.role)?animals[t.role].defense:a.defense,e===hero?a.critical:2);t.hp=Math.max(0,t.hp-n);world.damage.push({e:t,n,critical,effect:e.skill??'cut'});if(!t.hp){set(t,'dead',wild(t.role)?animals[t.role].respawn:1);t.skill=undefined;t.angry=false;t.foe=undefined
 if(t===hero){cancel();world.target=null;hero.time=0;hero.state='dead';window.dispatchEvent(new Event('defeat'))}else if(wild(t.role)){const d=animals[t.role];experience(d.xp);if(journal.accepted&&current()?.species===t.role)journal.count=Math.min(current().count,journal.count+1);const items=d.loot.filter(([,chance])=>Math.random()<chance).map(([id])=>({id,count:1}));if(items.length)drops.push({x:t.x,y:t.y,items});if(world.target===t){world.target=null;pending=null;world.auto=false}}save();return}
 if(wild(t.role)){t.angry=true;t.foe=e}
 const interrupt=critical||e.skill==='heavy'
 if(!t.duration||(wild(t.role)&&interrupt&&t.state!=='dead'&&t.state!=='respawn'))set(t,interrupt?'stun':'hurt',critical?.46:e.skill==='heavy'?.38:.26)}
let clock=0
export function step(dt:number,dx:number,dy:number,run:boolean){if(leaving)return;clock+=dt;training.energy=Math.min(capacity(),training.energy+dt*training.regen);for(const id of Object.keys(skills) as Skill[])training.cool[id]=Math.max(0,training.cool[id]-dt);for(const e of entities){e.time+=dt;if(e===hero&&!e.hp)continue;if(e.duration){if(!e.hit&&e.time>=e.duration*(e.skill?skills[e.skill].impact:.5)){e.hit=true;if(e.state==='draw'||e.state==='sheathe')e.drawn=e.state==='draw';if(e.hp&&e.foe?.hp&&(e.skill||e.state==='slash')){if(e.skill==='spin'){for(const t of entities)if(wild(t.role)&&t.hp&&dist(e,t)<=skills.spin.area)damage(e,t)}else if(dist(e,e.foe)<1.9)damage(e,e.foe)}}
 if(e.time>=e.duration){if(e.state==='dead'){e.hp=e.max;e.x=e.sx;e.y=e.sy;e.foe=undefined;set(e,'respawn',.45);continue}e.skill=undefined;set(e,e===hero&&e.drawn?'guard':'idle')}continue}
 if(e===hero){if(dx||dy){move(e,dx+dy,dy-dx,dt*(run?5:3));set(e,run?'run':'walk')}else set(e,e.drawn?'guard':'idle');if(dx||dy)pending=null;else perform(dt)}
 else if(wild(e.role))think(e,hero,dt,clock,move,set,attack)
 }}
