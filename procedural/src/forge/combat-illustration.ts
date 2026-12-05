import {grad,graphic,line,oval,path,type Pen} from '../art'
import {layer} from './layers'
export type CombatMark='cut'|'critical'|'heavy'|'spin'|'charge'

export function drawCombatMark(c:Pen,mark:CombatMark){
 if(mark==='spin'||mark==='heavy'){
  layer(c,'Onda ao nível do solo',()=>{
   const loop=mark==='spin'
    ?'M-43 3C-47 -15 -9 -24 24 -15C53 -7 50 10 24 17Q-22 26 -43 3ZM-33 2Q-19 13 21 8Q43 2 18 -8Q-15 -16 -33 2Z'
    :'M-42 12Q-15 -19 38 -13Q2 -4 -14 18L-26 13L-29 19Z'
   const shape=new Path2D(loop)
   c.fillStyle=grad(c,-43,42,22,'#7c533830','#ea9f4cc0','#ffe69ec8','#80614f14')
   c.fill(shape,'evenodd')
   line(c,mark==='spin'?'M-40 6Q-10 23 27 12':'M-37 13Q-10 -14 31 -12','#fff3c8dc',1.6)
   if(mark==='heavy'){
    // Cracked impact core & radiating stone/spark splinters
    oval(c,4,-4,11,5,'#ffde8a55')
    for(const [x,y,dx,dy] of [[-12,-6,-10,-7],[12,-9,12,-6],[18,4,11,6],[-8,9,-9,6]]){
     path(c,`M${x} ${y}l${dx} ${dy} ${-dy*.28} ${dx*.22}Z`,'#ffe9a6cc','',0)
    }
   }
  })
 }else{
  const critical=mark==='critical',dust=mark==='charge'
  layer(c,'Rastro',()=>{
   const d=dust
    ?'M-42 13Q-21 -3 0 1Q14 -13 40 -7Q18 -2 8 11Q-11 6 -42 13Z'
    :critical
     ?'M-42 18Q-10 5 32 -23Q19 -1 0 10Q-26 26 -42 18Z'
     :'M-38 16Q-9 4 28 -21Q16 -2 -1 7Q-25 23 -38 16Z'
   path(c,d,grad(c,-40,30,-12,'#d8ab650c',critical?'#e06a34ee':'#ebb870a8','#fff7d6'),critical?'#ffdd94aa':'#eac48382',.65)
   line(c,dust?'M-28 8Q-11 3 6 5':'M-27 14Q0 4 26 -18',critical?'#ffffffef':'#fff4d0ea',critical?1.35:.95)
   if(critical){
    // Starburst impact flare at strike center
    oval(c,3,-4,12,8,'#ffcf6b42')
    path(c,'M3 -16L6 -6L16 -4L6 -1L3 9L0 -1L-10 -4L0 -6Z','#fff6d1dd','#e5893a',.5)
   }
  })
  layer(c,'Faíscas',()=>{
   for(const [i,x] of [-26,-15,-5,6,14,22,31].entries()){
    const y=(i%2?1:-1)*(4+i%3*4)
    const dx=4+i%4*2.2
    path(c,'M'+x+' '+y+'l'+dx+' -4.5 -'+(dx-2)+' 5.5Z',dust?'#b28f7098':critical?'#fff4b5':'#f9e2ab','',0)
   }
  })
 }
}
export function combatMark(mark:CombatMark){return graphic('reforged/combat/'+mark,100,58,c=>{c.translate(50,29);drawCombatMark(c,mark)},2)}
