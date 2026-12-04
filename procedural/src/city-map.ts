import {mapStamp} from './map-stamp'
import {farmSites,farmSize,soil,farmer,entry} from './farm'
import {sites,services,surface,size} from './city'
import {parchment} from './forge/interface-kit'
import {rng} from './art'

type Ground='water'|'garden'|'street'|'marble'|'border'|'court'|'bridge'|'road'|'pond'|'field'|'pen'|'grass'
const colors:Record<Ground,string>={
 water:'#75918d',garden:'#869d78',street:'#c3b394',marble:'#d3c3a5',
 border:'#ab9679',court:'#b7b299',bridge:'#a79c84',road:'#c0a783',
 pond:'#6d9696',field:'#baac76',pen:'#a29a72',grass:'#91a27d'
}
const escapeText=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))

/** Paint static cartography once. Coordinates stay identical to the game simulation. */
export function makeChart(isFarm:boolean){
 const count=isFarm?farmSize:size,unit=9,extent=count*unit
 const chart=document.createElement('canvas');chart.width=extent;chart.height=extent
 const c=chart.getContext('2d')!,random=rng(isFarm?371:901),ground=isFarm?soil:surface
 parchment(c,extent,extent,isFarm?13:29)
 c.save();c.translate(unit*.35,unit*.35);c.scale(.991,.991)
 c.fillStyle=isFarm?'#7b977a':'#6f9695';c.fillRect(0,0,extent,extent)
 for(let y=0;y<count;y++)for(let x=0;x<count;x++){
  const kind=ground(x,y) as Ground;c.fillStyle=colors[kind]??'#a29c7d'
  c.fillRect(x*unit,y*unit,unit+.5,unit+.5)
 }
 // Brushed field contours, gravel and river ripples with stable seeded variation.
 for(let i=0;i<count*count*.34;i++){
  const x=Math.floor(random()*count),y=Math.floor(random()*count)
  const kind=ground(x,y),px=x*unit+random()*unit,py=y*unit+random()*unit
  if(kind==='water'||kind==='pond'){
   c.strokeStyle=i%2?'#c3d4b65c':'#4b858164';c.lineWidth=.9
   c.beginPath();c.moveTo(px-3,py);c.quadraticCurveTo(px,py-1.7,px+5,py);c.stroke()
  }else if(kind==='garden'||kind==='grass'||kind==='field'){
   c.strokeStyle=i%3?'#47734b67':'#e3d49b85';c.lineWidth=.95
   c.beginPath();c.moveTo(px,py+2);c.lineTo(px-1,py-2);c.moveTo(px,py+1);c.lineTo(px+2,py-1);c.stroke()
  }else{
   c.fillStyle=i%4?'#765f4b3b':'#f7e2bd8a'
   c.fillRect(px,py,.8+random()*2,.6+random()*1.4)
  }
 }
 if(!isFarm){
  // The chart follows the actual walled footprint and principal northern exit.
  c.strokeStyle='#554f43';c.lineWidth=unit*1.22;c.strokeRect(9*unit,9*unit,64*unit,64*unit)
  c.strokeStyle='#d6c6a1';c.lineWidth=unit*.6;c.strokeRect(9*unit,9*unit,64*unit,64*unit)
  for(const [x,y] of [[9,9],[73,9],[9,73],[73,73],[40,9],[40,73],[9,40],[73,40]]){
   c.fillStyle='#686f65';c.beginPath();c.arc(x*unit,y*unit,unit*.9,0,Math.PI*2);c.fill()
   c.strokeStyle='#e9d5b1';c.lineWidth=2;c.stroke()
  }
  c.strokeStyle='#7f775c';c.lineWidth=1.9
  for(const r of [unit*2.4,unit*4.3]){c.beginPath();c.arc(40*unit,42*unit,r,0,Math.PI*2);c.stroke()}
  c.strokeStyle='#d8cab0';c.lineWidth=unit*2
  c.beginPath();c.moveTo(40*unit,unit);c.lineTo(40*unit,9*unit);c.stroke()
 }else{
  // Furrows and enclosure are based on the farm's existing field and pen.
  for(let x=11;x<23;x+=1.65){
   c.strokeStyle=x%2?'#897d4c75':'#6d804a75';c.lineWidth=1.7
   c.beginPath();c.moveTo(x*unit,21*unit);c.lineTo((x+1)*unit,33*unit);c.stroke()
  }
  c.strokeStyle='#72593c';c.lineWidth=1.6;c.strokeRect(27*unit,29*unit,10*unit,8*unit)
 }
 c.restore()
 c.strokeStyle='#4e4334';c.lineWidth=8;c.strokeRect(4,4,extent-8,extent-8)
 c.strokeStyle='#e9d5a7';c.lineWidth=3;c.strokeRect(10,10,extent-20,extent-20)
 for(const [x,y] of [[13,13],[extent-13,13],[13,extent-13],[extent-13,extent-13]]){
  c.fillStyle='#ad875c';c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore()
 }
 return chart
}

export function mapView(isFarm=false){
 const el=document.createElement('section');el.id='atlas';document.body.append(el)
 const count=isFarm?farmSize:size,items=isFarm?farmSites:sites
 const labels:[number,number,string][]=isFarm
  ?[[26,40,'Casa Gurgel'],[18,25,'Hortas'],[38,35,'Pastagens']]
  :[[23,35,'Militar'],[58,29,'Comércio'],[45,62,'Governo'],[40,42,'Coroa']]
 const overlays=isFarm
  ? `<circle cx="${farmer.x}" cy="${farmer.y}" r="1.4" class="atlas-poi"><title>Fazendeiro Gurgel</title></circle><circle cx="${entry.x}" cy="${entry.y}" r="1.5" class="atlas-exit"><title>Retorno para Burgo</title></circle>`
  :services.map(s=>`<circle cx="${s.x}" cy="${s.y}" r=".9" class="atlas-poi"><title>${escapeText(s.service+' · '+s.name)}</title></circle>`).join('')+
    '<path d="M40 1.5l2.7 4H37Z" class="atlas-exit"><title>Ponte do Norte · Fazenda Gurgel</title></path>'
 const title=isFarm?'Fazenda Gurgel':'Capital de Burgo'
 el.setAttribute('aria-label','Mapa de '+title)
 el.innerHTML=`<button type="button" aria-label="Expandir ou reduzir o mapa" aria-expanded="false"><span class="atlas-compass">✥</span><span>${title}</span><small>Mapa · M</small></button><div class="atlas-art"><svg viewBox="0 0 ${count} ${count}" role="img" aria-label="Mapa ilustrado de ${title}">${items.map(mapStamp).join('')}${overlays}${labels.map(([x,y,label])=>`<text x="${x}" y="${y}" class="district-label" text-anchor="middle">${label}</text>`).join('')}<circle id="pin" r="1.45" class="atlas-pin"/><circle id="pin-core" r=".52" fill="#fff5d1"/></svg></div><div class="atlas-caption">✦ &nbsp;Território da Coroa &nbsp; ✦</div>`
 el.querySelector('.atlas-art')!.prepend(makeChart(isFarm))
 const toggle=()=>{el.classList.toggle('large');el.querySelector('button')!.setAttribute('aria-expanded',String(el.classList.contains('large')))}
 el.querySelector('button')!.onclick=toggle
 window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.repeat)toggle()})
 const pin=el.querySelector('#pin')!,core=el.querySelector('#pin-core')!
 return (x:number,y:number)=>{
  const xx=String(x),yy=String(y)
  if(pin.getAttribute('cx')!==xx){pin.setAttribute('cx',xx);core.setAttribute('cx',xx)}
  if(pin.getAttribute('cy')!==yy){pin.setAttribute('cy',yy);core.setAttribute('cy',yy)}
 }
}
