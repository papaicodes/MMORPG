import {path,line,oval,grad,rng,type Pen} from '../art'
import {layer} from './layers'
import {daylight} from './illustration'
export function crown(c:Pen){layer(c,'bacia',()=>{path(c,'M-47 0l29 -13 42 4 52 -11 15 5 -54 26 -52 1Z',daylight.shade,'',0)
 for(const [y,w,h,col] of [[1,48,19,'#756e60'],[-2,47,18,'#c1af90'],[-5,43,16,'#908776'],[-8,43,16,'#d5c6a6'],[-9,36,12,'#518782']] as const)oval(c,0,y,w,h,col);for(let i=0;i<20;i++){const a=i*.314;line(c,'M'+(44*Math.cos(a))+' '+(-6+16*Math.sin(a))+'l'+(3*Math.cos(a))+' '+(2*Math.sin(a)),'#766f60',.8)}})
 layer(c,'agulhas',()=>{for(const [x,y] of [[0,-17],[-20,-7],[19,-6]]){c.save();c.translate(x,y);path(c,'M-9 0q9 -9 7 -34l-5 -13q13 5 12 19l-1 17 5 12 -9 4Z',grad(c,-8,8,0,'#dad0af','#a09176','#5f655d'));line(c,'M-5 -1q8 -14 5 -36','#ddd3b2',1.1);c.restore()}path(c,'M0 -75l8 15 -8 15 -7 -16Z',grad(c,-7,8,0,'#295955','#87d4bb','#386c67'));line(c,'M0 -74v27','#b7efcc',1.2)})
 layer(c,'água',()=>{for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*31,y=Math.sin(a)*9;line(c,'M0 -38Q'+x+' -53 '+x+' '+(-9+y),'#d1e6d7a8',.9);oval(c,x,-9+y,3,1,'#c6e7d3')}})}
export function foliage(c:Pen,seed:number){const r=rng(seed+24),bare=seed%11===9;path(c,'M-6 0q25 -13 50 -16q22 -5 28 1q7 8 -9 10q-25 11 -60 9Z',daylight.shade,'',0)
 layer(c,'ramagem',()=>{path(c,'M-11 2q9 -5 9 -29l-4 -25 5 7 4 14 7 -30 1 13 -6 29q-2 14 6 20l-8 -2 -6 3 1 -5Z',grad(c,-6,7,0,'#907758','#65513c','#494937'));for(let j=0;j<15;j++){const x=(r()-.5)*58,y=-50-r()*41;line(c,'M1 -31Q'+(x*.2)+' '+(y+15)+' '+x+' '+y,'#67573e',1.6)}})
 if(!bare){layer(c,'copas',()=>{for(let j=0;j<32;j++){const a=r()*6.28,rad=Math.sqrt(r()),x=Math.cos(a)*rad*32,y=-68+Math.sin(a)*rad*23;const col=y< -68?['#7b8647','#879451','#98a058']:['#5b6d40','#657644','#728048'];c.save();c.translate(x,y);c.beginPath();for(let n=0;n<=24;n++){const t=n*Math.PI/12,rr=10+Math.sin(7*t+j)*1.7+r()*1.8;const px=Math.cos(t)*rr,py=Math.sin(t)*rr*.8;if(n)c.lineTo(px,py);else c.moveTo(px,py)}c.fillStyle=col[j%3];c.closePath();c.fill();c.strokeStyle='#4c58384d';c.lineWidth=.9;c.stroke();for(let n=0;n<6;n++)oval(c,r()*12-7,-r()*6,1.8,1.15,'#b4b67975');c.restore()}});layer(c,'bordas de folhas',()=>{for(let i=0;i<36;i++){const x=(r()-.5)*58,y=-69+(r()-.5)*40;const size=1.7+r()*2.4;path(c,'M'+x+' '+y+'q'+size+' -'+size*2+' '+size*2+' -'+size+'q-'+size*.7+' '+size+' -'+size*2+' '+size+'Z',i%5===0?'#b9bb7f':'#7f9559','',0)}})}
}

export function woodland(c:Pen,seed:number){
 const random=rng(seed+189),cypress=seed%5===2,apple=seed%4===1
 if(seed%11===9){foliage(c,seed);return}
 layer(c,'Sombra e raízes',()=>{
  path(c,'M-13 3Q-5 -5 16 -4Q37 -13 50 -16Q71 -21 87 -15Q89 -10 70 -3Q42 8 4 6Z','#34372d55','',0)
  path(c,'M-13 3Q-3 -2 -4 -28Q-7 -41 -13 -53L-8 -55Q0 -40 2 -36Q7 -51 16 -63L19 -60Q7 -41 7 -23Q4 -6 14 2L6 2 2 5 -3 2Z',grad(c,-12,13,8,'#9a805b','#6c543e','#493c35'))
  line(c,'M-6 0Q2 -11 0 -28t-6 -21M5 -10q-2 -14 4 -24','#bd97676d',1.1)
 })
 layer(c,'Galhos',()=>{for(let i=0;i<11;i++){const x=(random()-.5)*(cypress?25:65),y=-48-random()*43;line(c,'M3 -28Q'+x*.55+' '+(y+16)+' '+x+' '+y,'#5b4937',1.6)}})
 const clusters=cypress?[
  {x:1,y:-97,w:10,h:21},{x:-3,y:-78,w:14,h:22},{x:3,y:-59,w:18,h:19},
 ]:apple?[
  {x:-17,y:-68,w:25,h:20},{x:17,y:-68,w:25,h:20},{x:-5,y:-86,w:24,h:16},{x:11,y:-54,w:23,h:15},
 ]:[
  {x:0,y:-69,w:44,h:27},{x:-25,y:-74,w:23,h:19},{x:20,y:-82,w:26,h:20},{x:-4,y:-93,w:28,h:18},
 ]
 function crownOutline(w:number,h:number){
  const rim=Array.from({length:16},(_,i)=>{
   const a=i*Math.PI/8
   const bump=.81+random()*.19
   return {x:Math.cos(a)*w*bump,y:Math.sin(a)*h*bump}
  })
  const outline=new Path2D()
  const last=rim[rim.length-1],first=rim[0]
  outline.moveTo((last.x+first.x)/2,(last.y+first.y)/2)
  rim.forEach((a,i)=>{
   const b=rim[(i+1)%rim.length]
   outline.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)
  })
  outline.closePath()
  return outline
 }
 layer(c,'Copas, oclusão e folhas',()=>{
  for(const [index,cluster] of clusters.entries()){
   const {x,y,w,h}=cluster
   c.save();c.translate(x,y)
   const silhouette=crownOutline(w,h)
   const lights=apple?['#c6b974','#9a9e57','#626a3c','#3f573b']:cypress?['#a6ac71','#788b56','#4a6346','#344a3c']:['#b6b36b','#929850','#5d7845','#3c563c']
   const foliage=c.createLinearGradient(-w*.45,-h*.72,w*.72,h*.82)
   lights.forEach((tone,n)=>foliage.addColorStop(n/(lights.length-1),tone))
   c.fillStyle=foliage;c.fill(silhouette)
   c.strokeStyle='#3c4f38';c.lineWidth=1;c.stroke(silhouette)
   c.clip(silhouette)
   for(let j=0;j<(cypress?22:32);j++){
    const a=(random()-.5)*w*1.72,b=(random()-.5)*h*1.76
    const shade=j%5===0?'#3b563a75':j%3?'#b9be7678':'#d0c0859c'
    c.save();c.translate(a,b);c.rotate((random()-.5)*1.2)
    path(c,'M0 3Q-5 1 -3 -3Q0 -2 1 1Q1 -3 5 -4Q6 0 1 3Z',shade,'',0)
    c.restore()
    if(apple&&j%6===0){oval(c,a+1,b+1,1.45,1.38,'#aa5545');oval(c,a+.55,b+.43,.50,.42,'#eeab6b')}
   }
   if(index===0)line(c,'M'+(-w*.7)+' '+(h*.44)+'q'+(w*.68)+' '+(h*.42)+' '+(w*1.42)+' 0','#35473766',1.15)
   c.restore()
  }
 })
}
