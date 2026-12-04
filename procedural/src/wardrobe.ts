import {icon} from './forge/item-icon'
import {panelHeading} from './forge/panel-art'
import {training} from './combat'
import {xpNeeded} from './quests'
import {bag,catalog,worn,slots,move,wear,remove,attributes,type Slot} from './items'
import {hero,world} from './sim'
import {actor} from './actors'
import './wardrobe.css'
import './ledger-ui.css'

const labels={
 strength:'Força',dexterity:'Destreza',constitution:'Constituição',intelligence:'Inteligência',
 attack:'Ataque',defense:'Defesa',speed:'Ataques/s',critical:'Crítico (%)',
} as const
const loadout=Object.keys(slots) as Slot[]

export function wardrobe(){
 const panel=document.createElement('section')
 panel.id='wardrobe';panel.className='ledger';panel.hidden=true
 panel.setAttribute('role','dialog')
 document.body.append(panel)
 let mode='i',selected=-1,preview:HTMLCanvasElement|null=null,lastFrame=-1
 const art=(id:string)=>'<img alt="" src="'+icon(catalog[id])+'">'
 const socket=(slot:Slot)=>{
  const item=worn[slot],name=slots[slot]
  return '<button class="gear-slot" data-slot="'+slot+'" '+(item?'title="Desequipar '+name+'"':'disabled')+'>'+(item?art(item.id):'<span aria-hidden="true">◇</span>')+'<small>'+name+'</small></button>'
 }
 function toggle(key:string){
  if(key==='escape'||(!panel.hidden&&mode===key)){panel.hidden=true;return}
  mode=key;panel.hidden=false;render()
 }
 function render(){
  const stats=attributes(),stack=bag[selected],item=stack&&catalog[stack.id],character=mode==='c'
  hero.max=stats.maxHp;hero.hp=Math.min(hero.hp,hero.max)
  const title=character?'Valen · Guerreiro':'Mochila de viagem'
  panel.setAttribute('aria-label',title)
  panel.replaceChildren(panelHeading(character?'arms':'pack',title,character?'Nível '+training.level+' · '+world.xp+' / '+xpNeeded()+' XP':'Pertences de Valen'))
  const nav=document.createElement('nav');nav.className='ledger-nav';nav.setAttribute('aria-label','Mochila e personagem')
  nav.innerHTML='<button data-mode="i">Inventário · I</button><button data-mode="c">Personagem · C</button><button data-close aria-label="Fechar">×</button>'
  const active=nav.querySelector('[data-mode="'+mode+'"]')!
  active.classList.add('current');active.setAttribute('aria-current','page');panel.append(nav)
  if(character){
   const stage=document.createElement('div');stage.className='blueprint-stats'
   stage.innerHTML='<div class="paper"><div>'+loadout.slice(0,5).map(socket).join('')+'</div><canvas width="240" height="280" aria-label="Prévia do guerreiro equipado"></canvas><div>'+loadout.slice(5).map(socket).join('')+'</div></div><div class="numbers">'+Object.entries(labels).map(([key,label])=>'<span>'+label+'<strong>'+Number(stats[key as keyof typeof labels].toFixed(2))+'</strong></span>').join('')+'</div>'
   panel.append(stage)
  }
  const storage=document.createElement('div');storage.className='pack-layout'
  const grid=document.createElement('div');grid.className='cells';grid.setAttribute('aria-label','Espaços da mochila')
  grid.innerHTML=bag.map((slot,index)=>'<button draggable="'+!!slot+'" data-cell="'+index+'" aria-label="'+(slot?catalog[slot.id].name:'Espaço vazio')+'" aria-pressed="'+(index===selected)+'" class="'+(index===selected?'chosen':'')+'">'+(slot?art(slot.id)+(slot.count>1?'<sup>'+slot.count+'</sup>':''):'')+'</button>').join('')
  const detail=document.createElement('div');detail.className='detail'
  if(item){
   const equipped=item.slot&&worn[item.slot],before=equipped?catalog[equipped.id].attributes:{}
   detail.innerHTML=art(item.id)+'<strong>'+item.name+'</strong><small>'+item.rarity+' · Nível '+item.level+'</small><p>'+item.description+'</p><dl>'+Object.entries(item.attributes).map(([key,value])=>{
    const delta=value-(before[key as keyof typeof before]??0)
    return '<dt>'+labels[key as keyof typeof labels]+'</dt><dd>+'+value+' <span class="'+(delta<0?'loss':'gain')+'">('+(delta>=0?'+':'')+delta+')</span></dd>'
   }).join('')+'</dl>'+(item.slot?'<button class="chapter-primary" data-equip>Equipar</button>':'')
  }else detail.innerHTML='<strong>'+bag.filter(Boolean).length+' / '+bag.length+' espaços usados</strong><p>Selecione uma peça para ver seus atributos. Arraste os itens para mover ou empilhar.</p>'
  storage.append(grid,detail);panel.append(storage)
  preview=panel.querySelector('canvas');lastFrame=-1
 }
 panel.onclick=event=>{
  const button=(event.target as Element).closest('button');if(!button)return
  if(button.hasAttribute('data-close')){panel.hidden=true;return}
  if(button.dataset.mode)mode=button.dataset.mode
  else if(button.dataset.cell!==undefined)selected=Number(button.dataset.cell)
  else if(button.dataset.slot)remove(button.dataset.slot as Slot)
  else if(button.hasAttribute('data-equip'))wear(selected)
  render()
 }
 panel.ondragstart=event=>{
  const cell=(event.target as Element).closest<HTMLElement>('[data-cell]')
  if(cell)event.dataTransfer?.setData('text/plain',cell.dataset.cell!)
 }
 panel.ondragover=event=>event.preventDefault()
 panel.ondrop=event=>{
  event.preventDefault()
  const cell=(event.target as Element).closest<HTMLElement>('[data-cell]'),source=event.dataTransfer?.getData('text/plain')
  if(cell&&source&&/^\d+$/.test(source)){move(Number(source),Number(cell.dataset.cell));selected=Number(cell.dataset.cell);render()}
 }
 return {toggle,update(){
  if(panel.hidden||!preview)return
  const frame=Math.floor(performance.now()/380)%8;if(frame===lastFrame)return;lastFrame=frame
  const brush=preview.getContext('2d')!,w=preview.width,h=preview.height
  brush.clearRect(0,0,w,h)
  const tex=actor('warrior',1,'idle',frame,hero.drawn)
  const canvas=tex.source.resource as HTMLCanvasElement
  brush.drawImage(canvas,canvas.width*.12,canvas.height*.12,canvas.width*.76,canvas.height*.82,0,2,w,h-4)
 }}
}
