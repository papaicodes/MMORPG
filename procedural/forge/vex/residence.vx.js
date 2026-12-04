pal({ink:'#40332c', plaster:'#e8d0a1', shade:'#ad9875', timber:'#594233', edge:'#a77a51', slate:'#53717a', tile:'#688891', rim:'#9ab1ad', dark:'#354f59'})
const paint=(d,fill,sw=1.5)=>path(d,{fill,stroke:'ink',sw})
const mark=(d,stroke,sw=1)=>path(d,{fill:'none',stroke,sw,cap:'round'})

const points=(p)=>'M'+p.map(([x,y])=>x+' '+y).join('L')+'Z'
const houseSize={w:520,h:420}
const face=(ox,oy,slope)=> (x,y)=>[ox+x,oy+y+x*slope]
const front=face(58,317,.46), side=face(252,406,-.46)
function slab(project,x,y,w,h,color){
 return paint(points([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([a,b])=>project(a,b))),color)
}
function boards(project,w){
 return [0,w*.24,w*.54,w*.77,w-6].flatMap((x,i)=>[
  slab(project,x,-151,6,143,'timber'),slab(project,x+1,-147,1,133,'edge'),
  ...Array.from({length:8},(_,j)=>{
   const y=-144+j*16, a=project(x+2,y), b=project(x+4,y+11), q=project(x+4.8,y+5)
   return mark('M'+a.join(' ')+'Q'+q.join(' ')+' '+b.join(' '),j%2?'#bf986164':'#372c2999',.75)
  }),
  paint(points([[x+5,-78],[Math.min(w,x+45),-141],[Math.min(w,x+48),-138],[x+6,-69]].map(([a,b])=>project(a,b))),'timber',.6)])
}
function panel(project,w,color){return [
 slab(project,0,-151,w,151,lin([color,project===front?'#c5a474':'#8a7b64'],80)),
 ...Array.from({length:32},(_,i)=>{
  const x=4+(i*31)%(w-19), y=-144+(i*27)%111
  const a=project(x,y),b=project(x+5+i%8,y-1.5),q=project(x+3,y-2)
  return mark('M'+a.join(' ')+'Q'+q.join(' ')+' '+b.join(' '),i%3?'#785b4026':'#fff1cc63',.9)
 }),
 slab(project,0,-23,w,23,'#928572'),
 ...Array.from({length:3},(_,row)=>Array.from({length:Math.ceil(w/17)},(_,col)=>{
 const x=col*17-(row%2)*8,left=Math.max(0,x),right=Math.min(w,x+16)
 return slab(project,left,-22+row*7,right-left,6,['#bfb49a','#a59880','#8e8375'][(row+col)%3])
 })).flat(),
 ...boards(project,w),...[-151,-81,-24].map(y=>slab(project,0,y,w,7,'timber'))]}
function aperture(project,x,y,w,h,door=false){
 const point=(a,b)=>project(x+a,y+b).join(' ')
 const arch='M'+point(0,0)+'L'+point(0,-h+10)+'Q'+point(0,-h)+' '+point(w/2,-h)+'Q'+point(w,-h)+' '+point(w,-h+10)+'L'+point(w,0)+'Z'
 const glass=door?'#81593e':lin(['#28424c','#54747a','#8ba49c'],70)
 return [paint(arch,glass,3),clip(path(arch,'#ffffff'),
 ...Array.from({length:door?6:3},(_,i)=>mark('M'+point((i+1)*w/(door?7:4),-h)+'L'+point((i+1)*w/(door?7:4),0),door?'#554131':'#c1af7f',door?1.4:.8)),
 mark('M'+point(0,-h*.50)+'L'+point(w,-h*.50),door?'#463a33':'#c1af7f',2.4)),
 slab(project,x-3,y,w+6,4,'edge'),
 ...(door?[slab(project,x+w*.7,y-22,4,5,'#deae59')]:[
 slab(project,x-7,y-27,5,26,'#557066'),slab(project,x+w+2,y-27,5,26,'#557066'),
 slab(project,x-3,y+3,w+6,6,'#845f42'),
 ...Array.from({length:10},(_,i)=>{const [a,b]=project(x+i*w/9,y+1-Math.sin(i*2)*3);return circle(a,b,1.8,i%3?'#718345':'#dfa8a3')})])]
}
const roof=(rear=false)=>{
 const p=(x,y)=>rear?[128+x+78*y,64+x*.46+19*y]:[50+x+78*y,170+x*.46-106*y]
 const width=209, rows=15
 const skin=points([[0,0],[width,0],[width,1],[0,1]].map(([x,y])=>p(x,y)))
 const tiles=[]
 for(let row=rows-1;row>=0;row--)for(let i=-1;i<19;i++){
 const x=i*12+(row%2)*6, y=row/rows
 const a=p(x,y),b=p(x+12,y),c=p(x+11,y+.087),d=p(x+1,y+.087)
 const dStr='M'+d.join(' ')+'Q'+p(x+6,y+.074).join(' ')+' '+c.join(' ')+'L'+b.join(' ')+'L'+a.join(' ')+'Z'
 tiles.push(paint(dStr,(rear?['#3f555c','#4b6066','#52656b']:['slate','tile','#607d83','#60737b'])[(i+1+row*7)% (rear?3:4)],.58))
 if(!rear)tiles.push(mark('M'+d.join(' ')+'Q'+p(x+5,y+.08).join(' ')+' '+c.join(' '),'rim',.65))
 }
 return [paint(skin,'dark',2),clip(path(skin,'#fff'),...tiles),mark('M'+p(0,0).join(' ')+'L'+p(width,0).join(' '),'#4b392e',5)]
}
const shadow=[paint('M57 316L252 403L401 335L486 284L420 265L232 306Z','#34382c47',0)]
const walls=[...panel(front,194,'plaster'),...panel(side,150,'shade'),paint('M252 255L330 150L402 186Z','#bca882'),mark('M252 255L330 150L402 186M330 154L330 218','timber',5)]
const glazing=[
 ...[12,60,117,161].flatMap(x=>aperture(front,x,-96,20,36)),
 ...[16,148].flatMap(x=>aperture(front,x,-29,24,38)),
 ...aperture(front,79,-4,31,67,true),
 ...[15,65,111].flatMap(x=>[...aperture(side,x,-96,18,34),...aperture(side,x,-35,17,32)]),
 ...aperture(side,69,-153,13,20)
]
const covering=[...roof(true),...roof(),mark('M128 64l208 96','#3f3530',4),
 paint('M120 131L146 143L161 136V78L136 68L120 77Z','#a18d79'),
 paint('M118 75L135 66L164 76L146 86Z','#c6b69c'),
 paint('M125 75L136 69L156 76L145 82Z','#514740'),
 ...Array.from({length:5},(_,i)=>mark('M121 '+(85+i*8)+'l24 9 14 -7','#776856',.85))]
const trim=[
 paint('M127 353l32 15 14 -7 -31 -14Z','#bcac91'),
 paint('M122 359l37 17 16 -8 -35 -16Z','#9c907e'),
 mark('M227 257v44m-4 -43 29 13m-3 -3v7m-14 -13v8','timber',2),
 paint('M233 269l17 8v16l-17 -8Z','#674935'),
 paint('M235 274l12 6 -5 6 -4 -3Z','#d7b67c',.7)
]
const layers={shadow,walls,glazing,covering,trim}
for(const [name,items] of Object.entries(layers))sprite('residence-'+name,houseSize,...items)
sprite('residence',houseSize,...Object.keys(layers).map(name=>stamp('residence-'+name,0,0,{anchor:[0,0]})))
sprite('residence-copper',{base:'residence-covering',swap:{slate:'#9a634a',tile:'#a97452',rim:'#c29166',dark:'#654d48'}})

