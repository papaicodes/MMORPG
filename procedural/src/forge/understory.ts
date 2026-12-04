import {grad,line,oval,path,rng,type Pen} from '../art'
import {layer} from './layers'

export const understoryKinds=['hawthorn','fern','reeds','wildflowers'] as const
export type UnderstoryKind=typeof understoryKinds[number]
export function understory(c:Pen,kind:UnderstoryKind,seed:number){
 const r=rng(seed*97+38)
 layer(c,'Sombra de contato',()=>path(c,'M-18 1Q4 -8 28 -4Q36 -2 34 1Q22 6 -12 6Z','#303b344f','',0))
 if(kind==='hawthorn'){
  layer(c,'Estrutura lenhosa',()=>{for(let i=0;i<5;i++)line(c,'M0 2Q'+(i*4-10)+' -5 '+(i*8-16)+' -16','#63523c',1.45)})
  layer(c,'Folhas e frutos',()=>{
   for(let i=0;i<40;i++){
    const x=(r()-.5)*36,y=-3-r()*15-Math.sqrt(Math.max(0,1-(x/20)**2))*5
    const mirror=x<0?-1:1
    c.save();c.translate(x,y);c.scale(mirror,1)
    path(c,'M0 2Q-4 2 -3 -2Q-2 -4 1 -3L3 -5Q4 -1 2 0Z',grad(c,-3,4,4,i%2?'#a5ae71':'#808e54','#455c43'),'#46513a',.48)
    if(i%9===0){oval(c,1,1,1.25,1.15,'#a75b4f');oval(c,.55,.72,.38,.35,'#d99173')}
    c.restore()
   }
  })
 }else if(kind==='fern'){
  layer(c,'Frondes',()=>{
   for(const slope of [-1,-.63,-.28,.24,.62,1]){
    const reach=slope*(14+r()*6),rise=13+r()*7
    line(c,'M0 2Q'+reach*.34+' '+(-rise*.9)+' '+reach+' '+(-rise),'#6b824d',1.09)
    for(let j=1;j<7;j++){
     const t=j/7,x=reach*t*t,y=-rise*(2*t-t*t),w=2.7*(1.15-t)
     for(const s of [-1,1])path(c,'M'+x+' '+y+'q'+(s*w)+' -3 '+(s*w*2)+' -2q'+(-s*w)+' 2 '+(-s*w*2)+' 2Z',s<0?'#91a363':'#597746','#516e47',.38)
    }
   }
  })
 }else{
  layer(c,kind==='reeds'?'Hastes e espigas':'Hastes e pétalas',()=>{
   for(let i=0;i<16;i++){
    const x=(r()-.5)*29,y=(r()-.5)*6,h=kind==='reeds'?10+r()*18:4+r()*9,dx=(r()-.5)*9
    line(c,'M'+x+' '+y+'q'+dx*.36+' '+(-h*.35)+' '+dx+' '+(-h),'#768b56',.9)
    path(c,'M'+x+' '+y+'q-6 -7 -5 -12q4 5 5 12Z',i%2?'#698452':'#9caa66','',0)
    if(kind==='reeds'&&i%3===0)oval(c,x+dx,y-h,1,3,'#a18358')
    else if(kind==='wildflowers'){
     for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])oval(c,x+dx+a,y-h+b,1.12,.9,i%3?'#dfccaa':'#c88d92')
     oval(c,x+dx,y-h,.65,.6,'#cba652')
    }
   }
  })
 }
}
