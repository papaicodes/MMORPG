import {type Pen,path,line,oval,grad} from '../art'
import {layer} from './layers'
import type {Outfit} from '../gear'
type Face={skin:string,hair:string,beard:boolean,longHair:boolean,back:boolean,head:Outfit['head']}
export function drawFace(c:Pen,f:Face){
 layer(c,'cabeça',()=>path(c,'M-6 -11Q-7 -19 1 -19Q8 -19 7 -11L8 -8L6 -7Q6 -2 1 0L-4 -2Z',f.back?f.hair:grad(c,-6,6,3,'#e2bc99',f.skin,'#996f57')),0,-9)
 layer(c,'orelhas',()=>{oval(c,-4.8,-8.7,2.1,3.1,f.skin);line(c,'M-6 -10q3 -1 2 3','#9e715b',.65)},-5,-9)
 layer(c,'cabelo',()=>{path(c,'M-6 -8Q-10 -16 -5 -19L-7 -20Q-1 -23 4 -20L5 -21Q10 -18 8 -13L5 -14L3 -12L1 -14L-3 -9L-4 -12Z',f.hair);if(f.back||f.longHair)path(c,'M-6 -14Q0 -14 1 -9l-2 10 -5 2q-3 -8 0 -17Z',f.hair);line(c,'M-5 -16q3 -5 8 -3','#b496707a',.8)},0,-16)
 if(!f.back){layer(c,'sobrancelhas',()=>line(c,'M1 -12q3 -2 5 -.5','#63483b',1.1),3,-12);layer(c,'olhos',()=>{oval(c,4,-10.5,1.35,.8,'#d7c6ac');oval(c,4.6,-10.5,.7,.85,'#382f2b')},4,-10);layer(c,'nariz',()=>line(c,'M5 -10l1.7 3.7 -2 .6','#966b54',.8),5,-8);layer(c,'boca',()=>line(c,'M2 -4q1.5 .8 3 -.2','#88584c',.8),3,-4);if(f.beard)layer(c,'barba',()=>path(c,'M-5 -7q4 5 10 1l-2 5 -3 2 -5 -4Z',f.hair),0,-3)}
 if(f.head)layer(c,'cobertura',()=>{path(c,'M-8 -12Q-8 -24 2 -22Q9 -21 8 -15l3 3q-9 -3 -19 2Z',f.head!.color);line(c,'M-6 -13q7 -3 14 -1',f.head!.trim)},0,-16)
}
