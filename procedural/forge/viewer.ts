import {loadResidence,exportResidence} from './vex/residence'
import {assets,categories,type Recipe,type Frame} from '../src/forge/registry'
import {inspect,type Mark} from '../src/forge/layers'
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const input=(id:string)=>$<HTMLInputElement>(id),select=(id:string)=>$<HTMLSelectElement>(id)
const library=Object.fromEntries(Object.entries(assets).map(([k,a])=>[k,structuredClone(a.recipe)]))
function valid(r:Recipe){return r?.version===1&&Object.hasOwn(assets,r.base)&&typeof r.id==='string'&&/^[a-z0-9_-]+$/.test(r.id)&&typeof r.name==='string'&&Number.isFinite(r.scale)&&r.scale>0&&r.scale<=2&&Number.isSafeInteger(r.seed)&&r.seed>=0&&typeof r.layers==='object'&&r.layers!==null}
try{for(const r of JSON.parse(localStorage.getItem('valen.forge.1')??'[]'))if(valid(r))library[r.id]=r}catch{ $('status').textContent='Falha ao ler as receitas locais.'}
let r:Recipe,playing=true,solo='',gallery=false,zoom=2,dx=0,dy=0,marks:Mark[]=[],layerKey='',prev=0
const f:Frame={dir:1,action:'idle',frame:0,drawn:true},canvas=document.querySelector('canvas')!,stage=$('stage'),ctx=canvas.getContext('2d')!
function option(s:HTMLSelectElement,v:string,t=v){s.add(new Option(t,v))}
for(const a of ['idle','guard','walk','run','draw','sheathe','slash','diagonal','heavy','spin','charge','stun','hurt','dead','respawn'])option(select('action'),a)
;['L','SE','S','SO','O','NO','N','NE'].forEach((v,i)=>option(select('direction'),String(i),v));select('direction').value='1'
function paint(c:HTMLCanvasElement,recipe:Recipe,frame:Frame,isolated='',factor=1,overlay=false){const a=assets[recipe.base];if(c.width!==a.width*factor||c.height!==a.height*factor){c.width=a.width*factor;c.height=a.height*factor}const p=c.getContext('2d')!;p.clearRect(0,0,c.width,c.height);p.save();p.scale(factor,factor);p.translate(...a.anchor);p.scale(recipe.scale,recipe.scale);const points:Mark[]=[];inspect(p,{layers:recipe.layers,marks:points,only:isolated},()=>a.draw(p,recipe,frame));p.restore()
 if(overlay){const at=(id:string)=>points.find(m=>m.id===id);for(const side of [-1,1])for(const chain of [['tronco','braço '+side,'antebraço '+side,'mão '+side],['tronco','coxa '+side,'perna '+side,'bota '+side],['tronco','pescoço','cabeça']]){p.beginPath();let started=false;for(const name of chain){const joint=at(name);if(joint){if(started)p.lineTo(joint.x,joint.y);else p.moveTo(joint.x,joint.y);started=true}}p.strokeStyle='#6fdfc6bb';p.lineWidth=2;p.stroke()}for(const m of points){p.fillStyle='#74ebd9';p.strokeStyle='#18332f';p.beginPath();p.arc(m.x,m.y,3,0,7);p.fill();p.stroke()}}return points}
const comparison=document.createElement('figure')
comparison.className='forge-reference'
comparison.hidden=true
const comparisonImage=new Image(),comparisonLabel=document.createElement('figcaption')
comparison.append(comparisonImage,comparisonLabel);stage.append(comparison)
$('reference').onclick=()=>{
 if(!comparison.hidden){comparison.hidden=true;$('reference').textContent='Fixar referência';return}
 const snapshot=document.createElement('canvas')
 paint(snapshot,r,f,solo,2)
 comparisonImage.src=snapshot.toDataURL()
 comparisonImage.alt=r.name
 comparisonLabel.textContent=r.name+' · '+f.action+' · quadro '+(Number(input('timeline').value)+1)
 comparison.hidden=false;$('reference').textContent='Ocultar referência'
}
input('timeline').oninput=()=>{playing=false;$('play').textContent='Reproduzir';f.frame=sampleFrame(Number(input('timeline').value),previewSamples());frame()}
let previewDensity=2
function transform(){canvas.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale('+zoom/previewDensity+')';$('zoom').textContent=Math.round(zoom*100)+'%'}
function previewSamples(){return r.base==='warrior'||r.base==='heavy-study'||r.base==='blade-trace'?16:8}
function sampleFrame(index:number,count:number){
 const looping=['idle','walk','run','guard'].includes(f.action)
 return count===8?index:looping?index*8/count:index*7/(count-1)
}
function advanceFrame(){
 const count=previewSamples(),index=Number(input('timeline').value)
 f.frame=sampleFrame((index+1)%count,count)
}
function frame(){const timeline=input('timeline'),count=previewSamples()
 timeline.max=String(count-1)
 timeline.value=String(Array.from({length:count},(_,i)=>i).reduce((best,i)=>Math.abs(sampleFrame(i,count)-f.frame)<Math.abs(sampleFrame(best,count)-f.frame)?i:best,0));previewDensity=Math.min(6,Math.max(2,Math.ceil(zoom*devicePixelRatio)));marks=paint(canvas,r,f,solo,previewDensity,input('bones').checked);transform();const ids=[...new Set(marks.map(m=>m.id))],key=JSON.stringify([ids,solo,r.id]);if(key!==layerKey){layerKey=key;$('layers').replaceChildren();for(const id of ids){const row=document.createElement('div'),v=document.createElement('input'),b=document.createElement('button');v.type='checkbox';v.checked=r.layers[id]?.visible!==false;v.onchange=()=>{(r.layers[id]??={}).visible=v.checked;frame()};b.textContent=id;b.title='Isolar ou voltar à composição';b.classList.toggle('active',id===solo);b.onclick=()=>{solo=solo===id?'':id;frame()};row.append(v,b);$('layers').append(row)}}}
function open(id:string){r=library[id];solo='';gallery=false;layerKey='';stage.hidden=false;$('cards').hidden=true;const a=assets[r.base];document.querySelector('h1')!.textContent=r.name;$('crumb').textContent=r.category+' / '+r.group+' / '+r.id;$('size').textContent=a.width+' × '+a.height+' px';input('name').value=r.name;input('seed').value=String(r.seed);input('scale').value=String(r.scale);input('color').value=r.color;const variants=(r.base==='townhouse'||r.base==='vex-residence')?['slate','clay']:a.rig==='humanoide'?['original','couro','ferro']:[];select('variant').replaceChildren();variants.forEach(v=>option(select('variant'),v));select('variant').value=r.variant;$('variantLabel').hidden=!variants.length;$('colorLabel').hidden=!['humanoide','quadrúpede'].includes(a.rig)&&r.category!=='Materiais'
 const info=$('asset-info');info.replaceChildren();for(const [label,value] of [['Identificação',r.id],['Rig',a.rig],['Pivô',a.anchor.join(' × ')],['Componentes',a.components.join(', ')||'Desenho independente'],['Dependências',a.dependencies.join(', ')||'Nenhuma']] as [string,string][]){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=label+': ';p.append(strong,value);info.append(p)}fit();frame()}
function fit(){const a=assets[r.base];zoom=Math.max(.3,Math.min(4,(stage.clientWidth-40)/a.width,(stage.clientHeight-32)/a.height));dx=dy=0;transform()}
const thumbCache=new Map<string,string>()
function list(show=false){const q=input('search').value.toLocaleLowerCase(),rows=Object.values(library).filter(a=>(a.name+' '+a.id).toLocaleLowerCase().includes(q));$('tree').replaceChildren();$('cards').replaceChildren();for(const cat of categories){const matches=rows.filter(a=>a.category===cat);if(!matches.length)continue;const folder=document.createElement('details');folder.open=true;const title=document.createElement('summary');title.textContent=cat+' · '+matches.length;folder.append(title);for(const group of new Set(matches.map(m=>m.group))){const sub=document.createElement('details');sub.open=true;const heading=document.createElement('summary');heading.textContent=group;sub.append(heading);folder.append(sub);for(const x of matches.filter(m=>m.group===group)){const b=document.createElement('button');b.textContent=x.name;b.onclick=()=>open(x.id);sub.append(b);if(show){const card=b.cloneNode(true) as HTMLButtonElement;card.onclick=b.onclick;const im=new Image(),key=JSON.stringify(x);im.loading='lazy';if(!thumbCache.has(key)){const c=document.createElement('canvas');paint(c,x,f);thumbCache.set(key,c.toDataURL())}im.src=thumbCache.get(key)!;card.prepend(im);$('cards').append(card)}}}$('tree').append(folder)}
 if(show){gallery=true;stage.hidden=true;$('cards').hidden=false;document.querySelector('h1')!.textContent='Biblioteca';$('crumb').textContent='Valen / Recursos';$('size').textContent=rows.length+' receitas'}}
function download(blob:Blob,name:string){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function json(data:unknown,name:string){download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),name)}
function png(c:HTMLCanvasElement,name:string){c.toBlob(b=>{if(b)download(b,name)})}
async function exportPng(atlas=false){
 const selected=structuredClone(r),isolated=solo,c=document.createElement('canvas')
 const density=Number(select('density').value)
 if(selected.base==='vex-residence'){
  const area=520*420*density*density
  if(area>32000000||520*density>8192||420*density>8192){$('status').textContent='A resolução escolhida ultrapassa 32 megapixels.';return}
  c.width=520*density;c.height=420*density
  await exportResidence(c.getContext('2d')!,selected,isolated,density)
 }else paint(c,selected,f,isolated,density)
 png(c,selected.id+(isolated?'-'+isolated:'')+(atlas?'-atlas':'')+'.png')
}
function reportExportError(error:unknown){$('status').textContent='Falha na exportação: '+String(error)}
$('png').onclick=()=>void exportPng().catch(reportExportError)
$('recipe').onclick=()=>json(r,r.id+'.json')
$('meta').onclick=()=>{const a=assets[r.base],c=document.createElement('canvas');json({recipe:r.id,version:r.version,width:a.width,height:a.height,anchor:a.anchor,compatibility:a.rig,components:a.components,dependencies:a.dependencies,parameters:r.parameters??{},atlas:atlasLayout(r),frame:f,pivots:paint(c,r,f)},r.id+'.meta.json')}
function atlasLayout(recipe:Recipe){
 const asset=assets[recipe.base],human=asset.rig==='humanoide',animal=asset.rig==='quadrúpede'
 const directions=human?32:animal?8:1,frames=human||animal?previewSamples():1
 const maxDensity=Math.floor(Math.min(8192/(asset.width*frames),8192/(asset.height*directions),Math.sqrt(24000000/(asset.width*asset.height*directions*frames))))
 const density=Math.max(1,Math.min(Number(select('density').value),maxDensity))
 return {directions,frames,density,cellWidth:asset.width*density,cellHeight:asset.height*density,directionIncrement:8/directions}
}
$('atlas').onclick=()=>{
 if(r.base==='vex-residence'){void exportPng(true).catch(reportExportError);return}
 const layout=atlasLayout(r),atlas=document.createElement('canvas'),tile=document.createElement('canvas')
 atlas.width=layout.cellWidth*layout.frames;atlas.height=layout.cellHeight*layout.directions
 const c=atlas.getContext('2d')!
 for(let direction=0;direction<layout.directions;direction++)for(let i=0;i<layout.frames;i++){
  paint(tile,r,{...f,dir:layout.directions===1?f.dir:direction*layout.directionIncrement,frame:sampleFrame(i,layout.frames)},solo,layout.density)
  c.drawImage(tile,i*layout.cellWidth,direction*layout.cellHeight)
 }
 png(atlas,r.id+'-'+f.action+'-'+layout.density+'x-atlas.png')
 $('status').textContent=layout.directions+' direções × '+layout.frames+' quadros · '+layout.density+'×'
}
$('save').onclick=()=>{localStorage.setItem('valen.forge.1',JSON.stringify(Object.values(library)));$('status').textContent='Receita salva neste navegador.';list()}
$('duplicate').onclick=()=>{const clone=structuredClone(r);clone.id=r.base+'-'+Date.now().toString(36);clone.name+=' · variação';library[clone.id]=clone;list();open(clone.id)}
$('load').onclick=()=>input('file').click();input('file').onchange=async()=>{try{const file=input('file').files?.[0];if(!file)return;const obj=JSON.parse(await file.text());if(!valid(obj))throw Error('Receita incompatível');library[obj.id]=obj;list();open(obj.id)}catch(e){$('status').textContent=String(e)}input('file').value=''}
for(const id of ['name','seed','scale','color','variant'])$(id).oninput=()=>{r.name=input('name').value;r.seed=Math.min(999999,Math.max(0,Math.round(+input('seed').value)));r.scale=Math.max(.2,Math.min(2,+input('scale').value));r.color=input('color').value;r.variant=select('variant').value||'original';document.querySelector('h1')!.textContent=r.name;frame()}
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pausar':'Reproduzir'};$('next').onclick=()=>{playing=false;$('play').textContent='Reproduzir';advanceFrame();frame()}
input('angle').oninput=()=>{f.dir=Number(input('angle').value)/45;frame()};
select('action').onchange=()=>{f.action=select('action').value as Frame['action'];frame()};select('direction').onchange=()=>{f.dir=+select('direction').value;frame()};input('armed').onchange=()=>{f.drawn=input('armed').checked;frame()};input('bones').onchange=frame
const magnify=(n:number)=>{zoom=Math.max(.2,Math.min(10,zoom*n));frame()};$('plus').onclick=()=>magnify(1.25);$('minus').onclick=()=>magnify(.8);$('fit').onclick=fit;stage.onwheel=e=>{e.preventDefault();magnify(e.deltaY>0?.9:1.1)};stage.onpointerdown=e=>stage.setPointerCapture(e.pointerId);stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId)){dx+=e.movementX;dy+=e.movementY;transform()}}
$('demo').onclick=()=>open('lane');$('gallery').onclick=()=>list(true);input('search').oninput=()=>list(true);list();open('lane')
void loadResidence().then(()=>{if(gallery)list(true);else if(r.base==='vex-residence')frame()}).catch(error=>{console.error('Falha ao carregar a residência Vex',error);$('status').textContent='Falha ao carregar as camadas da residência Vex.'})
function tick(now:number){if(!gallery&&playing&&['humanoide','quadrúpede'].includes(assets[r.base].rig)&&now-prev>(1280/previewSamples())/+select('speed').value){prev=now;if(input('orbit').checked){const angle=(Number(input('angle').value)+9)%360;input('angle').value=String(angle);f.dir=angle/45}advanceFrame();frame()}requestAnimationFrame(tick)}requestAnimationFrame(tick)

