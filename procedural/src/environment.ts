import {grad,line,oval,path,rng,type Pen} from './art'

export function masonry(c:Pen,width:number,height:number,seed:number,paved=false){
 const random=rng(seed),row=paved?7:6
 c.fillStyle=paved?'#837f70':'#675e51';c.fillRect(0,0,width,height)
 for(let y=0;y<height;y+=row){
  let x=-random()*11
  while(x<width){
   const w=8+random()*9,tone=Math.round((paved?144:126)+random()*21)
   path(c,`M${x+1} ${y+.8}q2 -1 ${w-3} 0l1 2l-1 ${row-3}q-4 1 ${-w+2} 0Z`,`rgb(${tone+8} ${tone+3} ${tone-9})`,'',0)
   line(c,`M${x+2} ${y+1.2}l${w*.65} -.2`,'#ece1be75',.8)
   if(random()<.07)line(c,`M${x+4} ${y+1}l2 2l-1 2`,'#686554',.7)
   x+=w
  }
 }
}
type TreeRecipe={height:number,width:number,density:number,lean:number,colors:string[]}
export const grove:TreeRecipe[]=[
 {height:133,width:40,density:16,lean:-7,colors:['#384e40','#536b49','#768651','#a3a263']},
 {height:161,width:26,density:19,lean:4,colors:['#394f48','#537460','#79926e','#abb382']},
 {height:112,width:46,density:14,lean:12,colors:['#4d5539','#6f7945','#92934d','#c2af63']}]
export function tree(c:Pen,seed:number,recipe=grove[seed%3]){
 const random=rng(seed*617+23),h=recipe.height*(.86+random()*.2),w=recipe.width

 function bough(x:number,y:number,theta:number,length:number,radius:number,depth:number){
  const bend=(random()-.5)*.36,tip=theta+bend
  const ex=x+Math.cos(tip)*length,ey=y+Math.sin(tip)*length
  const curve='M'+x+' '+y+'Q'+(x+Math.cos(theta)*length*.57)+' '+(y+Math.sin(theta)*length*.57)+' '+ex+' '+ey
  line(c,curve,'#554938',radius*2);line(c,curve,'#887859',radius*.43)
  if(depth<4){const spread=.34+random()*.48;bough(ex,ey,tip-spread,length*(.61+random()*.15),radius*.58,depth+1);bough(ex,ey,tip+spread,length*(.61+random()*.17),radius*.59,depth+1);if(depth===1)bough(ex,ey,tip+.09,length*.75,radius*.53,depth+1)}
  if(depth>=3){for(let i=0;i<24;i++){const u=random(),offset=(random()-.5)*length*1.4,lx=x+(ex-x)*u+offset,ly=y+(ey-y)*u+Math.sin(u*3)*offset*.4,blade=3+random()*5;const index=Math.min(3,Math.max(0,Math.floor(1.6-offset/length*2+random()*1.4-u*.4)));path(c,'M'+lx+' '+ly+'q1 '+(-blade*.9)+' '+blade+' '+(-blade*.7)+'q-1 '+blade+' '+(-blade)+' '+(blade*.7)+'Z',recipe.colors[index],'',0)}}
 }
 const lean=(random()-.5)*.29;c.transform(1,0,lean,1,0,0)
 path(c,'M-14 1Q-3 -6 -5 -32L0 -51L4 -27Q2 -6 13 2L4 0L-2 3Z',grad(c,-7,6,0,'#b09a70','#736044','#493e33'))
 for(let i=0;i<5;i++)bough(0,-23-i*7,-Math.PI/2+(i%2?1:-1)*(.68-i*.11),h*(.21+i*.013),3.9-i*.44,0)
 for(let i=0;i<16;i++){const x=(random()-.5)*w*1.2,y=-h*.53+(random()-.5)*h*.44;const t=2+random()*3;path(c,'M'+x+' '+y+'q'+t+' -'+t*1.7+' '+t*2+' -'+t*.4+'q-'+t*.8+' '+t*1.8+' -'+t*2+' '+t*.4+'Z',recipe.colors[i%recipe.colors.length],'',0)}

}
type Prop='barrel'|'crate'|'sack'|'bench'|'sign'|'pot'|'torch'|'hay'
export function prop(c:Pen,kind:Prop,x:number,y:number){
 c.save();c.translate(x,y);oval(c,4,0,10,3,'#34382e44')
 if(kind==='barrel'||kind==='pot'||kind==='sack'){const barrel=kind==='barrel';path(c,'M-6 -18Q-11 -9 -7 -2Q0 3 7 -2Q11 -9 6 -18Z',grad(c,-9,9,0,...(kind==='pot'?['#cd986e','#a6664d','#764837']:['#cbab79','#967448','#705535'])));oval(c,0,-18,6,2,'#5c4938');for(const y of barrel?[-13,-5]:[-15])line(c,`M-7 ${y}q6 3 14 0`,barrel?'#505353':'#c8ab77',2)}
 else if(kind==='sign'||kind==='torch'){line(c,'M0 0v-32','#604733',3);if(kind==='sign'){line(c,'M0 -31h15','#4a4136',2);path(c,'M4 -28h12v12l-6 3l-6 -3Z','#786443');line(c,'M7 -19l6 -5','#ead29a',2)}else{const g=c.createRadialGradient(0,-30,1,0,-30,19);g.addColorStop(0,'#ffd582aa');g.addColorStop(1,'#ffc27600');oval(c,0,-30,19,19,g as unknown as string);path(c,'M-3 -29q-2 -4 3 -11q0 5 3 7q1 5 -6 4Z','#ffcb74')}}
 else {const color=kind==='hay'?'#c7a766':'#9b7851',h=kind==='bench'?5:13;path(c,`M-13 -4l16 6l10 -5v-${h}l-16 -6l-10 4Z`,color);line(c,`M-12 ${-h-3}l16 6l9 -5M4 ${-h+2}v${h}`,'#594832',1.3);if(kind==='hay')for(let i=0;i<7;i++)line(c,`M${i*2-10} -12l4 5`,'#e9cd89');if(kind==='bench')line(c,'M-10 -3v5M8 -1v4','#564531',3)}
 c.restore()
}
