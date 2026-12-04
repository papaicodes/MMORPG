import {graphic,line,path} from '../art'
export const waterShimmer=Array.from({length:6},(_,phase)=>()=>graphic('river-shimmer/'+phase,82,42,c=>{
 c.translate(41,21)
 c.transform(1,.5,-1,.5,0,-20)
 c.beginPath();c.rect(0,0,40,40);c.clip()
 for(let n=0;n<6;n++){
  const x=(n*17+phase*2)%40,y=(n*11+8)%40
  const trail='M'+x+' '+y+'q3 -1 7 -.6'
  line(c,trail,n%2?'#d3e1c14e':'#344f5470',.75)
 }
},1.5))
export function impactFlare(){return graphic('forge/impact-flare',52,40,c=>{
 c.translate(26,20)
 path(c,'M-2 -2L4 -17L4 -4L21 -9L8 1L16 8L3 5L-2 17L-4 6L-19 10L-9 1L-21 -5L-7 -4L-10 -14Z','#d38c43bf','',0)
 path(c,'M-2 -1L3 -10L3 -2L13 -5L5 2L8 6L1 4L-4 10L-3 3L-11 4Z','#ffe3a5','',0)
})}
