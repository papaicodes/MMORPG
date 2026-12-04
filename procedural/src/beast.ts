import type {Pen} from './art'
import {quadruped} from './forge/herds'

/** Legacy animation adapter: shared four-legged anatomy, including impact and recoil. */
export function beast(c:Pen,wolf:boolean,frame:number,moving:boolean,_stride:number,attack:boolean,hurt:boolean,seed:number,side:number){
 quadruped(c,wolf?'wolf':'boar',side<0?4:0,hurt?'hurt':attack?'slash':moving?'walk':'idle',frame,seed)
}
