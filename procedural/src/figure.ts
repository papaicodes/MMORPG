import {tradeDress} from './forge/tailoring'
import {drawFace} from './forge/face'
import {layer} from './forge/layers'
import {pose} from './poses'
import {visual} from './items'
import {grad,oval,path,line,materials,type Pen} from './art'
import {outfits,warriorOutfit,type Outfit} from './gear'
import type {Action} from './actors'
type Point=[number,number]
type Anatomy={skin:string,hair:string,height:number,width:number,muscle:number,beard:boolean,longHair:boolean}
export const anatomy:Record<'warrior'|'guard'|'merchant'|'farmer',Anatomy>={
 warrior:{skin:'#bb8867',hair:'#382c30',height:1,width:1.04,muscle:1.15,beard:true,longHair:false},
 guard:{skin:'#bf9274',hair:'#614838',height:1.04,width:1,muscle:1.08,beard:false,longHair:false},
 merchant:{skin:'#bd896a',hair:'#4a3031',height:.93,width:.97,muscle:.9,beard:false,longHair:true},
 farmer:{skin:'#bd9375',hair:'#8b806d',height:.96,width:1,muscle:1,beard:true,longHair:false}}
function segment(c:Pen,a:Point,b:Point,r:number,end:number,base:string,light:string){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
 c.save();c.translate(...a);c.rotate(Math.atan2(dy,dx)-Math.PI/2)
 path(c,`M${-r} 0Q${-r*1.24} ${len*.42} ${-end} ${len}Q0 ${len+2} ${end} ${len}Q${r*.7} ${len*.45} ${r} 0Q0 -3 ${-r} 0Z`,grad(c,-r,r,len*.15,light,base,'#453b38'),'#403838',.9);c.restore()
}
function swingAt(t:number,keys:number[]){const u=t*(keys.length-1),i=Math.min(keys.length-2,Math.floor(u)),v=u-i;return keys[i]+(keys[i+1]-keys[i])*v*v*(3-2*v)}
export function human(c:Pen,role:keyof typeof anatomy,dir:number,action:Action,frame:number,drawn:boolean,options:Partial<Anatomy>={},override?:Outfit,profession=-1){
 const gear:Outfit=override??(role==='warrior'?warriorOutfit():outfits[role]),ch=gear.chest,{skin,hair,height,width,muscle,beard,longHair}={...anatomy[role],...options}
 const t=frame/7,phase=frame*Math.PI/4,angle=dir*Math.PI/4,side=Math.abs(Math.cos(angle)),front=Math.sin(angle),back=front<-.3
 const swing=['heavy','slash','diagonal','spin','charge'].includes(action),force=swing?swingAt(t,[0,-1,.85,1,0]):0
 const stride=(action==='run'?10:action==='walk'?6:0)*Math.sin(phase)
 const stance=pose(action,t),flinch=(action==='hurt'||action==='stun')?Math.sin(Math.PI*t)*(action==='stun'?1.5:1):0;
 const drive=swing?Math.sin(Math.PI*t):0
 c.translate(action==='charge'?drive*9:0,drive*3);c.scale(width*.94*(action==='spin'?Math.cos(2*Math.PI*t):1),height*1.19)
 c.rotate(action==='diagonal'?drive*.24:action==='heavy'?-drive*.15:0)
 for(const leg of [-1,1]){
 const x=leg*(5-2*side),knee:Point=[x+stride*leg*.48+force*leg*2,-17+Math.abs(stride)*.14],ankle:Point=[x+leg*(stride+force*4),-4-Math.max(0,leg*stride)*.3]
 layer(c,'coxa '+leg,()=>{segment(c,[x,-34],knee,gear.legs.width+1,3.7,gear.legs.color,'#858179')},x,-34);;layer(c,'perna '+leg,()=>{segment(c,knee,ankle,gear.feet.width,3,gear.feet.color,gear.feet.trim)},...knee);
 layer(c,'joelheira '+leg,()=>{if(gear.legs.shape==='ferro'){oval(c,...knee,4.5,3.6,'#657786');line(c,'M'+(knee[0]-3)+' '+knee[1]+'q3 -3 6 0',gear.legs.trim)}},...knee);
 layer(c,'bota '+leg,()=>{if(gear.feet.shape==='couro'||gear.feet.shape==='ferro'){c.save();c.translate(...ankle);path(c,'M-4 -12l7 -2 1 3 -7 3Z',gear.feet.trim);c.restore()}
 c.save();c.translate(...ankle);path(c,'M-3 -2L3 -2Q5 0 7 1L8 3Q4 5 -4 3Z',gear.feet.color);c.restore()},...ankle)}
 c.translate((stance?.hip??force*3)-4*flinch,-Math.abs(stride)*.2+Math.sin(phase)*(action==='idle'?.7:0));c.rotate((stance?.lean??force*.14)-flinch*.14)
 layer(c,'capa',()=>{if(role==='warrior'&&visual('cape')){
 path(c,'M-7 -56Q-15 -49 -14 -39Q-15 -29 -20 -21L-12 -23L-9 -20L-3 -28L2 -50Z',grad(c,-18,2,-30,visual('cape')!.trim,visual('cape')!.color,'#382f3c'))
 line(c,'M-9 -50q-1 14 -7 26','#ba7358',1)
 }},-7,-55);
 const grip:Point=[6+side*4+force*8,-45-force*3];let bladeAngle=action==='heavy'?swingAt(t,[.4,-1.3,1.3,2,.4]):.52+force*1.5
 const reaching=action==='draw'||action==='sheathe';const equipped=reaching||drawn; if(reaching){const u=action==="draw"?t:1-t;const blend=u*u*(3-2*u);grip[0]=-6+(grip[0]+6)*blend;grip[1]=-55+(grip[1]+55)*blend-8*Math.sin(Math.PI*u);bladeAngle=-2.65+(bladeAngle+2.65)*blend}if(action==='charge')bladeAngle=1.48;if(action==='spin')bladeAngle=1.6+force*.65;if(action==='diagonal')bladeAngle-=.6;if(stance){bladeAngle=stance.blade;grip[0]+=stance.reach*.45;if(action==='heavy')grip[1]-=12*Math.sin(Math.PI*t)}
 const support=(gear.weapon?.shape==='ferro'?9:gear.weapon?.shape==='couro'?8:7)*(gear.weapon?.length??47)/47
 function blade(){const w=gear.weapon;if(!w)return;layer(c,'espadona',()=>{c.save();if(equipped){c.translate(...grip);c.rotate(bladeAngle)}else{c.translate(-6,-55);c.rotate(-2.65)}c.scale(w.width/4,w.length/47);path(c,w.shape==='ferro'?'M-2 -5Q-6 -14 -3 -20T-4 -33L0 -52Q5 -44 3 -36T4 -24Q1 -17 3 -11L2 -5Z':w.shape==='couro'?'M-2 -5L-5 -33L-6 -39L0 -51L5 -37L2 -5Z':'M-2 -5L-4 -38L0 -48L4 -38L2 -5Z',grad(c,-4,4,0,...materials[w.material]));path(c,'M0 -46L2 -37L1 -7H0Z',w.color,'',0);if(w.shape==='ferro')line(c,'M-11 -11q2 12 11 6q9 6 11 -6',w.trim,2);if(w.shape==='couro')line(c,'M-11 -3l5 -5h12l5 5',w.trim,2);path(c,'M-8 -7Q0 -4 8 -7L7 -3L2 -3V10H-2V-3L-7 -3Z',w.trim);line(c,'M0 -2v12','#654736',2.5);oval(c,0,11,2.6,2,w.trim);c.restore()},equipped?grip[0]:-6,equipped?grip[1]:-55)}
 function arm(sign:number){const shoulder:Point=[sign*(9-side*3),-54],holding=equipped&&gear.weapon
 const wrist:Point=holding?[grip[0]-(sign<0?support*Math.sin(bladeAngle):0),grip[1]+(sign<0?support*Math.cos(bladeAngle):0)]:[shoulder[0]+sign*3-legSwing(sign),-32]
 if(reaching&&!holding){wrist[1]-=15*Math.sin(Math.PI*t)}
 const dx=wrist[0]-shoulder[0],dy=wrist[1]-shoulder[1],d=Math.max(.01,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,14*14-d*d/4))
 const elbow:Point=[(wrist[0]+shoulder[0])/2+sign*dy*bend/d,(wrist[1]+shoulder[1])/2-sign*dx*bend/d]
 layer(c,'ombreira '+sign,()=>{if(ch.shape==='cuirass'){c.save();c.translate(...shoulder);path(c,'M-6 2q0 -7 6 -7q5 0 7 6l-2 3 -6 -1 -3 2Z',grad(c,-6,7,0,'#d4c9a8',ch.color,'#49515a'));line(c,'M-5 2q5 -2 11 0',ch.trim,1.1);c.restore()}},...shoulder);layer(c,'braço '+sign,()=>{segment(c,shoulder,elbow,(ch.shape==='plain'?4:4.6)*muscle,3,ch.color,ch.trim)},...shoulder);;layer(c,'antebraço '+sign,()=>{segment(c,elbow,wrist,gear.hands.width,2.5,gear.hands.color,gear.hands.trim)},...elbow);;layer(c,'mão '+sign,()=>{c.save();c.translate(...wrist);path(c,'M-2.5 -2q1 -2 3 -1l2 2 -.3 3 -1 1.3 -2 -.3 -1.5 -1 -1.4 -2Z',skin,'#5e4538',.75);line(c,'M.5 .7l-.3 2m1.6 -1.4l-.2 1.1','#986d50',.55);c.restore()},...wrist);;if(role==='warrior'&&visual(sign<0?'ring1':'ring2'))oval(c,wrist[0]+1,wrist[1]+1,1.4,1,visual(sign<0?'ring1':'ring2')!.trim)}
 function legSwing(sign:number){return stride*sign*.45}
 if(!equipped&&!back)blade();if(!equipped)arm(-1)
 c.save();c.scale(ch.width/12*(1-side*.22),ch.length/21);layer(c,'tronco',()=>{path(c,'M-9 -55Q-5 -60 0 -56Q5 -59 11 -54Q10 -46 6 -40L9 -29L0 -26L-10 -30L-6 -40Q-11 -48 -9 -55Z',grad(c,-12,9,-8,ch.trim,ch.color,'#403a38'))
 },0,-48);layer(c,'peitoral',()=>{if(ch.shape==='cuirass'||ch.shape==='brigandine'){path(c,'M-10 -53Q-5 -58 0 -54Q6 -57 10 -53L7 -46L0 -42L-7 -45Z',grad(c,-8,8,0,...materials[ch.material]));line(c,'M-7 -46l7 3l6 -4M-5 -39l5 2l5 -2',ch.trim);for(const x of [-6,6])oval(c,x,-51,1,1,ch.trim)}else{path(c,'M-9 -54l5 -3q3 5 6 4l5 -3 3 3q-5 3 -5 9l2 7 -12 2 2 -11Z',ch.trim,'#635545',.7);path(c,'M-6 -35q7 2 13 -1l3 9q-7 4 -21 0Z',ch.color);line(c,'M-5 -48l2 6m5 -5l-1 5M-5 -33l-2 5m9 -6l2 6','#77674f',.8);line(c,'M-8 -27q8 3 16 0',ch.trim,.8)}
 if(ch.shape==='cuirass'){for(let i=0;i<3;i++)path(c,'M-7 '+(-42+i*3)+'q7 4 14 -1v2q-7 5 -14 1Z',ch.color,ch.trim,.6)}
 if(ch.shape==='brigandine'){for(let i=0;i<3;i++)for(let j=0;j<3;j++)oval(c,-5+i*5,-49+j*4,1,.8,ch.trim)}
 },0,-48);layer(c,'cinto',()=>{line(c,'M-7 -36q6 2 14 -1','#513c30',4);oval(c,2,-35,2,1.5,ch.trim)},0,-35);if(role==='warrior'&&visual('neck')){line(c,'M-6 -54q5 13 13 0',visual('neck')!.trim,1.5);oval(c,1,-47,2,3,visual('neck')!.color)}if(role==='warrior'&&ch.shape==='cuirass'){path(c,'M-4 -34l8 -1l1 14l-5 4l-5 -4Z','#793c3e');line(c,'M-2 -32v11l2 2l2 -2v-11','#cca364',.8);line(c,'M-8 -52l7 5l8 -6','#e7d3a0',1.2)}c.restore()
 layer(c,'pescoço',()=>path(c,'M-4 -61l8 -1 1 7 -4 2 -6 -3Z',skin),0,-57)
 c.save();c.translate(0,-57);c.scale(.83,.56);drawFace(c,{skin,hair,beard,longHair,back,head:gear.head});c.restore()
 tradeDress(c,profession,back);if(equipped||back)blade();if(equipped)arm(-1);arm(1)
 if(stance&&gear.weapon&&frame>=3&&frame<=5){const weapon=gear.weapon;layer(c,'rastro',()=>{const prior=pose(action,Math.max(0,t-.18))!,len=weapon.length;c.save();c.translate(...grip);c.beginPath();c.arc(0,0,len,prior.blade-Math.PI/2,bladeAngle-Math.PI/2,prior.blade>bladeAngle);c.strokeStyle=action==='heavy'?'#ffe5a6cc':'#c4dde6aa';c.lineWidth=2.5;c.stroke();c.restore()},...grip)}
}
