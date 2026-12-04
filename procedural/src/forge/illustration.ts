import {path,line,oval,rng,type Pen} from '../art'
export const daylight={shade:'#35322f45',ink:'#483d31',rim:'#ece1c2'}
export function blocks(c:Pen,w:number,h:number,seed:number,light:boolean,pavement=false){const r=rng(seed+109);c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.fillStyle=light?'#776d59':'#57584c';c.fillRect(0,0,w,h)
 if(pavement){
  // A mixture of irregular flagstones and small setts, with broken joints and no tile-wide grid.
  const setts=seed%4===0,step=setts?6.5:8.7,base=setts?9:13
  for(let row=-1;row<h/step+1;row++){let x=-(row%3)*base*.37-r()*base*.5,y=row*step
   while(x<w){const width=base*(.72+r()*.72),height=step*(.78+r()*.38),jitter=(r()-.5)*1.9,tone=Math.floor(r()*29),warm=seed%5===1
    const rr=(warm?149:155)+tone,gg=(warm?137:148)+tone,bb=(warm?113:132)+tone
    const col='rgb('+rr+' '+gg+' '+bb+')',a=x+.7,b=y+jitter+.8
    path(c,'M'+a+' '+b+'l'+(width-2.1)+' '+(r()-.5)*1.5+' '+(r()-.5)*1.4+' '+(height-2.4)+' -'+(width-2.3)+' '+(r()-.5)*1.2+' -1.2 -'+(height-3.4)+'Z',col,'#625e5369',.65)
    line(c,'M'+(a+1)+' '+(b+1)+'l'+(width-4)+' -.3','#efe4c064',.7)
    if(r()>.72)line(c,'M'+(a+width*.35)+' '+(b+height*.6)+'l'+(width*.2)+' 1 -1 1','#68645355',.6)
    x+=width
   }
  }
  for(let i=0;i<Math.max(4,w*h/180);i++){const x=r()*w,y=r()*h;oval(c,x,y,.7+r()*1.5,.5,'#655f505a')}
 }else{
  const step=7,bw=14
  for(let j=0;j<h/step;j++)for(let i=-1;i<w/bw;i++){const x=i*bw+(j%2)*bw/2,y=j*step,a=.6+r(),b=.6+r(),tone=Math.floor(r()*22);c.fillStyle='rgb('+[(light?175:133)+tone,(light?161:126)+tone,(light?137:108)+tone]+')';path(c,'M'+(x+a)+' '+(y+1)+'l'+(bw-3)+' -.3 1.3 1.2 -.4 '+(step-4)+' -1.4 1.1 -'+(bw-4)+' -.3 -1.4 -1Z',c.fillStyle,'',0);line(c,'M'+(x+b)+' '+(y+step-2)+'V'+(y+2)+'l'+(bw-4)+' -.5','#f2e6c270',.8);line(c,'M'+(x+3)+' '+(y+step-1.4)+'h'+(bw-5),'#514e424a',1);if(r()>.45)line(c,'M'+(x+3+r()*5)+' '+(y+3)+'l4 1 2 -1','#f6e6c83c',.7)}
 }
 c.restore()}
export function timber(c:Pen,x:number,y:number,w:number,h:number,seed:number){const r=rng(seed+3);c.fillStyle='#554033';c.fillRect(x,y,w,h);c.fillStyle='#836446';c.fillRect(x+1,y+1,w-2,h-2);for(let i=0;i<4;i++){const f=r();line(c,w>h?'M'+x+' '+(y+f*h)+'q'+w*.4+' -2 '+w+' 0':'M'+(x+w*f)+' '+y+'q-1 '+h*.5+' 0 '+h,i%2?'#c599685c':'#47392d80',.65)}}
export function meadow(c:Pen,w:number,h:number,seed:number){const r=rng(seed+21);c.fillStyle='#889b57';c.fillRect(0,0,w,h);for(let i=0;i<36;i++){const x=r()*w,y=r()*h;oval(c,x,y,3+r()*6,2+r()*4,i%3?'#a4ab663c':'#61784032')}for(let i=0;i<24;i++){const x=r()*w,y=r()*h;line(c,'M'+x+' '+y+'q-1 -2 -2 -3m2 3l1 -4','#627b46',.7);if(i%7===0)oval(c,x+1,y-3,.9,1,'#e8d494')}for(let i=0;i<9;i++){const x=r()*w,y=r()*h;line(c,'M'+x+' '+y+'q'+(r()*4-2)+' -2 4 -1','#52683a55',.65);if(i%3===0){oval(c,x,y-2,1.15,1.4,'#e5cd99');oval(c,x+1.5,y-1.1,.9,.9,'#e9e2b8')}}}
