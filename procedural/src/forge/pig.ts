import type {Pen} from '../art'
import type {Action} from '../actors'
import {quadruped} from './herds'

/** Compatibility with Forge's original pig entry point. */
export function pig(c:Pen,dir:number,action:Action,frame:number,seed:number,_coat='#c99781'){
 quadruped(c,'pig',dir,action,frame,seed)
}
