import {grad,graphic,line,path,type Pen} from '../art'
import {layer} from './layers'
export type CombatMark='cut'|'critical'|'heavy'|'spin'|'charge'

export function drawCombatMark(c:Pen,mark:CombatMark){
 if(mark==='spin'||mark==='heavy'){
  layer(c,'Onda ao nível do solo',()=>{
   const loop=mark==='spin'?'M-40 3C-45 -13 -9 -22 22 -14C51 -7 48 9 23 15Q-20 24 -40 3ZM-32 2Q-19 12 20 7Q42 2 18 -8Q-15 -16 -32 2Z':'M-39 10Q-14 -17 35 -12Q1 -4 -14 16L-24 12L-27 17Z'
   const shape=new Path2D(loop)
   c.fillStyle=grad(c,-40,39,21,'#805c4636','#e5ac65a0','#f9dc9780','#80614f16')
   c.fill(shape,'evenodd')
   line(c,mark==='spin'?'M-38 6Q-10 22 25 12':'M-35 12Q-10 -12 28 -11','#ffe9afbd',1.2)
  })
 }else{
  const critical=mark==='critical',dust=mark==='charge'
  layer(c,'Rastro',()=>{
   const d=dust?'M-40 12Q-21 -2 0 1Q13 -12 37 -6Q16 -3 7 10Q-11 5 -40 12Z':'M-38 16Q-9 4 26 -21Q15 -2 -1 7Q-25 23 -38 16Z'
   path(c,d,grad(c,-38,26,-10,'#d8ab6510',critical?'#d47c46df':'#e6b6759c','#fff3cb'),'#eac4837a',.55)
   line(c,dust?'M-26 7Q-11 3 4 5':'M-25 13Q0 4 23 -17','#fff1cbe6',.8)
  })
  layer(c,'Faíscas',()=>{
   for(const [i,x] of [-24,-13,-5,6,13,20,28].entries()){
    const y=(i%2?1:-1)*(3+i%3*4)
    const dx=3+i%4*2
    path(c,'M'+x+' '+y+'l'+dx+' -4 -'+(dx-2)+' 5Z',dust?'#aa896c8c':critical?'#fff0a8':'#f7dea4','',0)
   }
  })
 }
}
export function combatMark(mark:CombatMark){return graphic('reforged/combat/'+mark,100,58,c=>{c.translate(50,29);drawCombatMark(c,mark)},2)}
