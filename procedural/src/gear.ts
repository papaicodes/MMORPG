import {materials} from './art'
export type Slot='head'|'chest'|'hands'|'legs'|'feet'|'weapon'|'cape'|'neck'|'ring1'|'ring2'
type Piece={shape:string,material:keyof typeof materials,color:string,width:number,length:number,trim:string}
function piece(shape:string,material:Piece['material'],color:string,width:number,length:number,trim:string):Piece{return {shape,material,color,width,length,trim}}
const boots=piece('turned boot','leather','#63402f',4,12,'#aa8052')
const trousers=piece('breeches','cloth','#52575b',4,16,'#69675d')
const sword=piece('greatsword','iron','#bac9c6',4,47,'#d2ab65')
const gloves=piece('bracer','leather','#624539',4,9,'#b79564')
const plate=piece('cuirass','steel','#556777',13,21,'#caa969')
const vest=piece('brigandine','leather','#715340',12,21,'#ac8d58')
const apron=piece('apron','cloth','#8a4e46',10,25,'#dbba89')
const tunic=piece('tunic','cloth','#94805d',12,24,'#c3b181')
const cap=piece('coif','cloth','#987151',8,5,'#b99b69')
const helm=piece('helm','iron','#697981',8,8,'#c9ae79')
export type Outfit=Partial<Record<Slot,Piece>>&{chest:Piece,hands:Piece,legs:Piece,feet:Piece}
const cloak=piece('cloak','cloth','#594357',16,42,'#c1a47b')
const pendant=piece('pendant','steel','#69908a',4,8,'#d4b377')
const ring=piece('ring','steel','#728b85',2,2,'#d4b377')
const common={hands:gloves,legs:trousers,feet:boots}
export const outfits={warrior:{...common,chest:plate,weapon:sword},guard:{...common,chest:vest,weapon:sword,head:helm},merchant:{...common,chest:apron},farmer:{...common,chest:tunic,head:cap}} satisfies Record<string,Outfit>

import {visual,revision,type Slot as EquipmentSlot} from './items'
let last=-1, appearance:Outfit
export function warriorOutfit(){if(last===revision)return appearance
 const part=(slot:EquipmentSlot,base:Piece)=>{const v=visual(slot);if(!v)return {...base,color:'#9e8067',trim:'#bc9b80',width:base.width*.82,shape:'plain',material:'cloth' as const}
 const material=v.family==='ferro'?'steel':v.family==='couro'?'leather':'cloth'
 return {...base,...v,material,width:base.width*(v.family==='ferro'?1.12:v.family==='linho'?.9:1),shape:slot==='chest'?{ferro:'cuirass',couro:'brigandine',linho:'tunic'}[v.family]:v.family} satisfies Piece}
 appearance={chest:part('chest',plate),legs:part('legs',trousers),feet:part('feet',boots),hands:part('hands',gloves),head:visual('head')?part('head',helm):undefined,weapon:visual('weapon')?part('weapon',sword):undefined,cape:visual('cape')?part('cape',cloak):undefined,neck:visual('neck')?part('neck',pendant):undefined,ring1:visual('ring1')?part('ring1',ring):undefined,ring2:visual('ring2')?part('ring2',ring):undefined};last=revision;return appearance}
