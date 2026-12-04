import {training} from './combat'
export const slots={head:'Cabeça',chest:'Peitoral',legs:'Pernas',hands:'Luvas',feet:'Botas',cape:'Capa',weapon:'Espadona',neck:'Colar',ring1:'Anel esquerdo',ring2:'Anel direito'} as const
export type Slot=keyof typeof slots
export type Family='linho'|'couro'|'ferro'
type Attributes={strength:number,dexterity:number,constitution:number,intelligence:number,attack:number,defense:number}
export type Item={id:string,name:string,description:string,category:string,rarity:string,level:number,slot:Slot|null,attributes:Partial<Attributes>,value:number,visual:{family:Family,color:string,trim:string},icon:string,limit:number}
export const catalog:Record<string,Item>={}
const styles={linho:['#a39470','#dbccaa'],couro:['#704735','#ca985d'],ferro:['#596d80','#d0b56c']}
const weapons=['Montante de vigília','Espadona do falcão','Flamberge da coroa']
for(const [rank,family] of (Object.keys(styles) as Family[]).entries())for(const slot of Object.keys(slots) as Slot[]){
 const id=family+'-'+slot,name=slot==='weapon'?weapons[rank]:slots[slot]+' de '+family
 const attributes:Partial<Attributes>=slot==='weapon'?{attack:4+rank*3,strength:rank}:slot==='neck'?{constitution:rank+1}:slot.startsWith('ring')?{dexterity:rank+1}:{defense:1+rank}
 catalog[id]={id,name,description:slot==='weapon'?'Espadona de duas mãos da guarda de Valen.':'Peça do conjunto de '+family+' confeccionada em Burgo.',category:slot==='weapon'?'Arma':'Equipamento',rarity:['Comum','Incomum','Raro'][rank],level:1,slot,attributes,value:4+rank*8,visual:{family,color:styles[family][0],trim:styles[family][1]},icon:slot,limit:1}
}
catalog.ligadura={id:'ligadura',name:'Ligadura de linho',description:'Tiras limpas de tecido.',category:'Material',rarity:'Comum',level:1,slot:null,attributes:{},value:1,visual:catalog['linho-chest'].visual,icon:'material',limit:20}
export type Stack={id:string,count:number}
export const bag:(Stack|null)[]=Array(40).fill(null), worn:Partial<Record<Slot,Stack>>={}
let i=0
for(const item of Object.values(catalog)){const stack={id:item.id,count:item.slot?1:7};if(item.slot&&item.visual.family==='linho')worn[item.slot]=stack;else bag[i++]=stack}
bag[i]={id:'ligadura',count:4}
export let revision=0
export function move(from:number,to:number){const a=bag[from],b=bag[to];if(!a||from===to||to<0||to>=40)return;if(b?.id===a.id&&catalog[a.id].limit>1){const n=Math.min(a.count,catalog[a.id].limit-b.count);b.count+=n;a.count-=n;if(!a.count)bag[from]=null}else{bag[from]=b;bag[to]=a}revision++}
export function wear(index:number){const a=bag[index];if(!a)return;const item=catalog[a.id];if(!item.slot||item.level>training.level)return;bag[index]=worn[item.slot]??null;worn[item.slot]=a;revision++}
export function remove(slot:Slot){const a=worn[slot],index=bag.indexOf(null);if(!a||index<0)return false;bag[index]=a;delete worn[slot];revision++;return true}
export const base:Attributes={strength:10,dexterity:8,constitution:10,intelligence:5,attack:0,defense:0}
export function attributes(modifiers:Partial<Attributes>={}){const growth=training.level-1;const a={...base,strength:base.strength+2*growth,constitution:base.constitution+growth,dexterity:base.dexterity+growth};for(const bonus of [...Object.values(worn).map(s=>catalog[s.id].attributes),modifiers])for(const k of Object.keys(bonus) as (keyof Attributes)[])a[k]+=bonus[k]??0
 return {...a,attack:a.strength+a.attack,defense:Math.floor(a.constitution/2)+a.defense,maxHp:10*a.constitution,speed:1+a.dexterity*.015,critical:a.dexterity*.4}}
export function visual(slot:Slot){const a=worn[slot];return a&&catalog[a.id].visual}

let lookRevision=-1,signature=''
export function equipmentKey(){if(lookRevision!==revision){signature=Object.values(worn).map(s=>s.id).sort().join(',');lookRevision=revision}return signature}
export function receive(id:string,count:number){const item=catalog[id];if(!item)return count;for(const s of bag){if(s?.id!==id)continue;const n=Math.min(count,item.limit-s.count);s.count+=n;count-=n;if(!count)break}
 while(count>0){const i=bag.indexOf(null);if(i<0)break;const n=Math.min(item.limit,count);bag[i]={id,count:n};count-=n}revision++;return count}
export function invalidate(){revision++}
for(const [id,name] of [['carne','Carne suína'],['pele','Couro simples'],['carne-javali','Carne de javali'],['presa','Presa'],['pele-lobo','Pele de lobo']])catalog[id]={...catalog.ligadura,id,name,description:'Material obtido na Fazenda Gurgel.'}
catalog['coroa-weapon']={...catalog['ferro-weapon'],id:'coroa-weapon',name:'Montante da Matilha',level:5,attributes:{attack:16,strength:4}}
