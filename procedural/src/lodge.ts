import {grad,line,path,rng,type Pen} from './art'
type V=[number,number,number]
export function lodge(c:Pen,barn:boolean,seed:number){
 const rand=rng(seed),hall=seed%2===1,w=barn?65:hall?58:49,d=barn?39:34,h=barn?62:hall?77:56,rise=barn?42:37
 c.scale(barn?1.48:1.36,1.14);path(c,'M-36 -24L18 -38L68 -12L36 6L-9 3Z','#38413448','',0)
 const project=([x,y,z]:V)=>[x-y,(x+y)*.43-z-23]
 const face=(verts:V[],fill:string|CanvasGradient,edge='#40382f',weight=1)=>path(c,'M'+verts.map(v=>project(v).join(' ')).join('L')+'Z',fill,edge,weight)
 const stroke=(a:V,b:V,col:string,weight:number)=>line(c,'M'+project(a).join(' ')+'L'+project(b).join(' '),col,weight)
 function wall(length:number,side:boolean){const at=(u:number,z:number):V=>side?[w,u-d/2,z]:[u-w/2,d/2,z]
 const pt=(u:number,z:number):V=>side?[w/2,d/2-u,z]:at(u,z)
 const panel=(a:number,b:number,z:number,top:number,color:string)=>face([pt(a,z),pt(b,z),pt(b,top),pt(a,top)],color)
 panel(0,length,0,h,side?'#ad9475':barn?'#9d7052':'#ddc69f')
 for(let j=0;j<4;j++)for(let i=-1;i<length/9;i++){const a=Math.max(0,i*9+j%2*4),b=Math.min(length,i*9+j%2*4+8.8);if(b>a)panel(a,b,j*3,j*3+2.8,['#938777','#a39781','#a79c86'][Math.floor(rand()*3)])}
 for(let i=0;i<90;i++){const a=rand()*length,z=13+rand()*(h-14);stroke(pt(a,z),pt(Math.min(length,a+2),z+.4),'#7c624522',.65)}
 for(const z of [13,h*.56,h-2])stroke(pt(0,z),pt(length,z),'#584435',3)
 for(const u of [0,length*.5,length])stroke(pt(u,12),pt(u,h),'#574236',3)
 for(const u of [0,length*.5])stroke(pt(u+2,h*.57),pt(u+length*.45,h-3),'#795a40',2)
 stroke(pt(0,h-6),pt(length,h-6),'#493c3466',5)
 const opening=(u:number,z:number,width:number,height:number,door:boolean)=>{panel(u-1,u+width+1,z-1,z+height+2,'#85694c');panel(u,u+width,z,z+height,'#343938');if(door){for(let i=1;i<width;i+=3)panel(u+i,u+i+2.5,z,z+height-1,'#765238');stroke(pt(u+1,z+3),pt(u+width-1,z+height-5),'#ba9466',1.5)}else{stroke(pt(u+width/2,z),pt(u+width/2,z+height),'#baac88',1.6);stroke(pt(u,z+height*.55),pt(u+width,z+height*.55),'#baa883',1.4)}stroke(pt(u-2,z),pt(u+width+2,z),'#b9a080',2)}
 opening(length*.15,side?21:2,side?9:13,side?15:26,!side);opening(length*.64,h*.61,9,13,false)
 }
 wall(w,false);wall(d,true)
 const half=w/2+5,dep=d/2+5,top=h+rise
 for(const sign of [-1,1]){
 const roof=(x:number,t:number):V=>[x,sign*dep*t,top-rise*t]
 face([roof(-half,0),roof(half,0),roof(half,1),roof(-half,1)],'#69513f')
 const rows=8;for(let j=0;j<rows;j++)for(let k=-1;k<half/4+1;k++){const x=Math.max(-half,-half+k*8+(j%2)*4),end=Math.min(half,-half+k*8+(j%2)*4+8);if(end<=x)continue
 const t=j/rows,b=(j+1)/rows,v=rand();face([roof(x,t),roof(end,t),roof(end,b-.034),roof(end-1,b),roof(x+1,b+.008),roof(x,b-.02)],hall&&!barn?`hsl(185 12% ${32+v*12}%)`:`hsl(${12+v*6} 38% ${36+v*14}%)`,'#48392f',.55)}
 stroke(roof(-half,1),roof(half,1),'#4c392d',3)}
 face([[w/2,-d/2,h],[w/2,d/2,h],[w/2,0,top-3]],'#c8ab87')
 stroke([w/2,0,h],[w/2,0,top-4],'#634b37',3)
 const flue:V=[-w*.22,0,top-4];const [fx,fy]=project(flue);c.save();c.translate(fx,fy);path(c,'M-5 1v-19l8 2v20Z','#ab937c');path(c,'M3 4v-20l5 -3V1Z','#786a5b');line(c,'M-6 -19l9 3l6 -3','#594a40',3);c.restore()
}
