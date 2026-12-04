import {closePanel,panelHeading} from './forge/panel-art'
import {skillEmblemUrl} from './forge/skill-emblems'
import {training,skills,capacity,type Skill} from './combat'
import {cast,learn,hero,world} from './sim'
export function battleUI(){
 const row=document.createElement('div'),panel=document.createElement('section'),meter=document.createElement('meter')
 row.className='skill-ribbon';panel.className='rpg-dialog ledger skill-journal';panel.setAttribute('role','dialog');panel.hidden=true;document.body.append(panel);document.querySelector('footer')!.prepend(row);document.querySelector('aside')!.append(meter);meter.title='Vigor'
 const buttons=training.bar.map((_,i)=>{const b=document.createElement('button');b.innerHTML='<span class="skill-key">'+(i+1)+'</span><span class="skill-cooldown"></span>';row.append(b);b.onclick=()=>use(i);return b})
 function use(i:number){const id=training.bar[i];if(id)cast(id);else world.message='Espaço vazio · associe uma habilidade em K.'}
 function show(trainer=false){
  const title=trainer?'Mestre de Habilidades':'Habilidades do Guerreiro'
  panel.hidden=false;panel.setAttribute('aria-label',title)
  panel.replaceChildren(panelHeading(trainer?'trainer':'arms',title,trainer?'Campo de treinamento':'Técnicas de combate'))
  for(const id of Object.keys(skills) as Skill[]){
   const skill=skills[id],known=training.known.includes(id),entry=document.createElement('article')
   entry.className='skill-entry'
   const art=document.createElement('img');art.src=skillEmblemUrl(id);art.alt=''
   const copy=document.createElement('div'),heading=document.createElement('h3'),description=document.createElement('p'),stats=document.createElement('small')
   heading.textContent=skill.name;description.textContent=skill.description
   stats.textContent=skill.power+'× ataque · '+skill.cd+' s de recarga · '+skill.cost+' vigor'
   if(!known)stats.textContent+=' · Nível '+skill.level+' · '+skill.price+' moedas'
   copy.append(heading,description,stats);entry.append(art,copy)
   if(known){
    const select=document.createElement('select')
    select.setAttribute('aria-label','Atalho de '+skill.name)
    select.innerHTML='<option value="">Atalho</option>'+buttons.map((_,i)=>'<option>'+ (i+1)+'</option>').join('')
    const assigned=training.bar.indexOf(id);if(assigned>=0)select.value=String(assigned+1)
    select.onchange=()=>{
     const position=Number(select.value)-1;training.bar=training.bar.map(value=>value===id?null:value)
     if(position>=0)training.bar[position]=id
     show(trainer)
    }
    entry.append(select)
   }else if(trainer){
    const button=document.createElement('button')
    button.className='chapter-primary';button.textContent='Aprender'
    button.disabled=training.level<skill.level||world.coins<skill.price
    button.onclick=()=>{learn(id);show(true)};entry.append(button)
   }else{
    const tag=document.createElement('small');tag.className='chapter-tag';tag.textContent='A aprender';entry.append(tag)
   }
   panel.append(entry)
  }
  const actions=document.createElement('div');actions.className='chapter-actions'
  actions.append(closePanel(panel));panel.append(actions)
 }
 window.addEventListener('trainer',()=>show(true));return {key(k:string){if(k==='k'){if(panel.hidden)show();else panel.hidden=true}if(k==='escape')panel.hidden=true;if(/^[1-8]$/.test(k))use(Number(k)-1)},update(){meter.max=capacity();meter.value=training.energy;buttons.forEach((b,i)=>{const id=training.bar[i],d=id&&skills[id],cd=id?Math.ceil(training.cool[id]):0;if(b.dataset.skill!==(id??'')){b.dataset.skill=id??'';b.style.setProperty('--skill-art',id?'url('+skillEmblemUrl(id)+')':'none')}
 const timer=b.lastElementChild!,label=cd?cd+'s':''
 if(timer.textContent!==label)timer.textContent=label
 b.setAttribute('aria-label',(i+1)+' · '+(d?d.name:'Espaço livre'));b.title=d?d.name+' · '+d.description+(training.energy<d.cost?' · Vigor insuficiente':''):'Espaço livre';b.disabled=!!d&&(!!cd||training.energy<d.cost||!hero.hp)})}}}
