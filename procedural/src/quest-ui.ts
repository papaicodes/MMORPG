import {hero,world,contract,revive,farm} from './sim'
import {training} from './combat'
import {quests,journal,current,tracker,xpNeeded} from './quests'
import {closePanel,panelHeading} from './forge/panel-art'
import type {NpcDialogue} from './sim'

export function questUI(){
 const panel=document.createElement('section'),xp=document.createElement('meter')
 panel.className='rpg-dialog ledger';panel.hidden=true;panel.setAttribute('role','dialog');document.body.append(panel)
 document.querySelector('aside')!.append(xp);xp.title='Experiência'
 let view:'journal'|'dialogue'|'defeat'='journal'
 function start(title:string,context:string,seal:Parameters<typeof panelHeading>[0]){
  panel.hidden=false;panel.setAttribute('aria-label',title);panel.replaceChildren(panelHeading(seal,title,context))
  const actions=document.createElement('div');actions.className='chapter-actions'
  return actions
 }
 function show(dialog:boolean){
  view=dialog?'dialogue':'journal'
  const actions=start(dialog?'Fazendeiro Gurgel':'Diário de missões',dialog?'Fazenda Gurgel':'Crônicas de Valen','quest'),quest=current()
  for(const [index,proposal] of quests.entries()){
   if(dialog&&proposal!==quest)continue
   const status=index<journal.index?'Concluída':index===journal.index?journal.accepted?'Em andamento':'Disponível':'Bloqueada'
   const card=document.createElement('article');card.className='quest-sheet';card.dataset.state=status
   const heading=document.createElement('h3'),tag=document.createElement('small'),task=document.createElement('p'),reward=document.createElement('small')
   heading.textContent=proposal.title;tag.textContent=status;tag.className='chapter-tag'
   task.textContent=proposal.label+' · '+proposal.count+' eliminações · Nível '+proposal.level
   reward.textContent=proposal.xp+' XP · '+proposal.coins+' moedas'
   card.append(tag,heading,task)
   if(index===journal.index&&journal.accepted){
    const progress=document.createElement('progress');progress.max=proposal.count;progress.value=journal.count;progress.setAttribute('aria-label',tracker());card.append(progress)
   }
   card.append(reward);panel.append(card)
  }
  actions.append(closePanel(panel))
  if(dialog&&quest){
   const button=document.createElement('button');button.className='chapter-primary';button.textContent=journal.accepted?'Entregar':'Aceitar missão'
   button.disabled=training.level<quest.level||journal.accepted&&journal.count<quest.count
   button.onclick=()=>{contract();panel.hidden=true};actions.append(button)
  }
  panel.append(actions)
 }
 function speech(detail:NpcDialogue){
  view='dialogue'
  const actions=start(detail.name,detail.service,'service'),sheet=document.createElement('article'),text=document.createElement('p')
  sheet.className='speech-sheet';text.textContent=detail.dialog;sheet.append(text);panel.append(sheet)
  actions.append(closePanel(panel));panel.append(actions)
 }
 function defeat(){
  view='defeat'
  const actions=start('Você caiu em combate','Retorno a Burgo','defeat')
  const note=document.createElement('p');note.className='speech-sheet';note.textContent='A guarda de Burgo preparou seu retorno.'
  const button=document.createElement('button');button.className='chapter-primary';button.textContent='Renascer em Burgo';button.onclick=revive
  actions.append(button);panel.append(note,actions)
 }
 window.addEventListener('quest-dialog',()=>show(true))
 window.addEventListener('npc-dialog',event=>speech((event as CustomEvent<NpcDialogue>).detail))
 window.addEventListener('defeat',defeat);if(!hero.hp)defeat()
 return {key(k:string){
  if(!hero.hp)return
  if(k==='j'){if(panel.hidden||view!=='journal')show(false);else panel.hidden=true}
  if(k==='escape')panel.hidden=true
 },update(){
  xp.max=xpNeeded();xp.value=world.xp
  document.querySelector('aside small')!.textContent='Guerreiro · Nível '+training.level
  if(farm)document.querySelector('#quest')!.textContent=tracker()
 }}
}
