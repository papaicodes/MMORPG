import {type Pen,path,line,oval,grad} from '../art'
import {layer} from './layers'
export function tradeDress(c:Pen,profession:number,back:boolean){if(profession<0)return
 const crafting=[3,7,8,9].includes(profession),official=[4,5,6,11,15,16].includes(profession)
 if(crafting)layer(c,'avental de ofício',()=>{path(c,'M-7 -52l4 -1 1 9 6 -1 1 -9 3 1 -1 15 4 16q-8 4 -19 1l4 -18Z',grad(c,-9,9,0,'#a47b51','#75503a','#523a2e'));line(c,'M-7 -23q8 2 15 -1M-5 -34l6 1 1 5 -6 -1Z','#c29667',.7);if(!back){line(c,'M5 -30l3 -9','#baa06b',2);line(c,'M5 -39l6 2','#68706c',2.4)}})
 if(official)layer(c,'sobreveste de conselho',()=>{path(c,'M-9 -53l6 -3 4 6 5 -6 4 3 -4 13 5 19 -7 3 -4 -5 -4 4 -7 -4 6 -19Z',profession===15?'#66475a':'#495c60');line(c,'M-4 -55l5 8 5 -8M1 -47v22M-9 -24l6 2m7 0 5 -2','#c1a168',1.2);oval(c,1,-44,1.5,2,'#e4c98d')})
 if(profession===0||profession===1)layer(c,'baldric',()=>{path(c,'M-10 -54l3 -3 14 23 -3 2Z','#784f39');line(c,'M-6 -52l3 -2 3 5 -3 2Z','#cfb36f',1.1)})
}
