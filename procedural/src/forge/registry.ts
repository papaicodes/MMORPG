import {chapterSeals,drawPanelSeal} from './panel-art'
import {finishSurface,surfaceNames,type SurfaceFinish} from './surface-finishes'
import {understory,understoryKinds} from './understory'
import {skillEmblem} from './skill-emblems'
import {groundPanel,terrainKinds} from './ground-materials'
import {drawCombatMark} from './combat-illustration'
import {gatePortal,threshingBarn,splitRail} from './regional-architecture'
import {drawResidence} from '../../forge/vex/residence'
import {citizen,trades} from './citizens'
import {quadruped} from './herds'
import {quarterHouse} from './quarter-house'
import {fixture,fieldObjects} from './fixtures'
import {champion} from './champion'
import {building,designs} from './building'
import {woodland,crown} from './gardens'
import {catalog} from '../items'
import {drawItemIcon} from './item-icon'
import {human} from '../figure'
import {outfits,warriorOutfit,type Outfit} from '../gear'
import type {Action} from '../actors'
import type {Pen} from '../art'
import {line} from '../art'
import {house} from './house'
import {pig} from './pig'
import {ground,fence,herb} from './street'
import {inspect,group,layer,type LayerStyle} from './layers'
import {frameOrnament,parchment,sigil,type Sigil} from './interface-kit'
import {makeChart} from '../city-map'
import {farmSites} from '../farm'
import {sites} from '../city'
export const categories=['Personagens','Anatomia humana','NPCs','Anatomia animal','Criaturas','Roupas','Armaduras','Equipamentos','Armas','Construções','Componentes arquitetônicos','Vegetação','Terrenos','Objetos','Materiais','Animações','Efeitos','Interface','Ícones','Cartografia','Cenas']
export type Recipe={version:1,id:string,base:string,name:string,category:string,group:string,seed:number,scale:number,color:string,variant:string,layers:Record<string,LayerStyle>,parameters?:Record<string,string|number|boolean>}
export type Frame={dir:number,action:Action,frame:number,drawn:boolean}
export type Asset={recipe:Recipe,width:number,height:number,anchor:[number,number],rig:string,dependencies:string[],components:string[],draw:(c:Pen,r:Recipe,f:Frame)=>void}
export const assets:Record<string,Asset>={}
function register(id:string,name:string,category:string,group:string,rig:string,width:number,height:number,anchor:[number,number],color:string,variant:string,draw:Asset['draw'],dependencies:string[]=[],components:string[]=[]){assets[id]={recipe:{version:1,id,base:id,name,category,group,seed:7,scale:1,color,variant,layers:{}},width,height,anchor,rig,dependencies,components:components.length?components:dependencies,draw}}
for(const [role,name] of [['warrior','Guerreiro de Valen'],['guard','Sentinela da Coroa'],['merchant','Mercadora de Burgo']] as const)register(role,name,role==='warrior'?'Personagens':'NPCs','Humanoides','humanoide',180,170,[90,137],role==='merchant'?'#694036':'#49382f','original',(c,r,f)=>{
 if(role==='warrior'){const g=warriorOutfit();champion(c,f.dir,f.action,f.frame,f.drawn,r.variant==='original'?g:{...g,chest:r.variant==='couro'?outfits.guard.chest:outfits.warrior.chest},r.color);return}
 citizen(c,role==='guard'?19:20,f.dir,f.action,f.frame)},['face','humanoid-poses','equipment'])
for(const species of ['pig','boar','wolf'] as const)register(species,({pig:'Porco doméstico',boar:'Javali',wolf:'Lobo'})[species],'Criaturas','Fauna de Gurgel','quadrúpede',125,94,[64,68],'#be927a','original',(c,r,f)=>quadruped(c,species,f.dir,f.action,f.frame,r.seed))
trades.forEach((name,id)=>register('oficio-'+id,name,'NPCs','Ofícios de Valen','humanoide',150,150,[75,128],'#745d46','original',(c,r,f)=>citizen(c,id,f.dir,f.action,f.frame)))
fieldObjects.forEach(id=>register('burgo-'+id,id,'Objetos','Burgo e Gurgel','estático',220,220,[110,201],'#9f805e','original',(c,r)=>fixture(c,id,r.seed)))
register('townhouse','Casa dos Tecelões','Construções','Enxaimel','estático',250,240,[125,194],'#566572','slate',(c,r)=>house(c,r.seed,r.variant,2))
register('street','Rua de cantaria','Terrenos','Pavimentos','estático',128,72,[64,36],'#999487','original',(c,r)=>ground(c,r.seed,'street'))
register('garden','Margem do jardim','Terrenos','Transições','estático',128,72,[64,36],'#839653','original',(c,r)=>ground(c,r.seed,'garden'))
register('fence','Cerca de estacas','Objetos','Carpintaria','estático',86,88,[43,55],'#806a4a','original',c=>fence(c))
register('herbs','Flores de beira de rua','Vegetação','Forração','estático',70,50,[35,35],'#778851','original',(c,r)=>herb(c,r.seed))
const legacyMaterialIds:Partial<Record<SurfaceFinish,string>>={oak:'wood',limestone:'stone',plaster:'plaster',slate:'tile',iron:'metal',leather:'leather',linen:'cloth'}
for(const [id,name] of Object.entries(surfaceNames)){
 const kind=id as SurfaceFinish,legacy=legacyMaterialIds[kind]
 register(legacy?'mat-'+legacy:'finish-'+kind,name,'Materiais','Superfícies ilustradas','estático',96,64,[0,0],'#a08871','original',(c,r)=>finishSurface(c,kind,96,64,r.seed,r.color==='#a08871'?undefined:r.color))
}
register('mat-earth','Terra batida','Materiais','Solo','estático',41,41,[0,0],'#a08871','original',(c,r)=>groundPanel(c,'gravel',r.seed))
register('mat-grass','Prado','Materiais','Solo','estático',41,41,[0,0],'#77845a','original',(c,r)=>groundPanel(c,'meadow',r.seed))
const tiles=new Map<string,HTMLCanvasElement>()
register('lane','Travessa dos Tecelões','Cenas','Amostra integrada','cena',680,400,[340,225],'#839653','original',(c,r,f)=>{
 function place(id:string,x:number,y:number,z=1){group(c,id,()=>{c.translate(x,y);c.scale(z,z);const a=assets[id];a.draw(c,{...a.recipe,seed:r.seed},f)},x,y)}
 group(c,'terreno',()=>{for(let x=-5;x<5;x++)for(let y=-4;y<5;y++){const seed=(r.seed+Math.abs(x*7+y))%16,kind=x===1||x===2?'street':'garden',key=kind+seed;let tile=tiles.get(key);if(!tile){tile=document.createElement('canvas');tile.width=242;tile.height=124;const brush=tile.getContext('2d')!;brush.scale(2,2);brush.translate(60.5,31);ground(brush,seed,kind);tiles.set(key,tile)}c.drawImage(tile,(x-y)*60-60.5,(x+y)*30-31,121,62)}});
 place('townhouse',-62,-4,1.3);place('fence',125,-21);place('fence',184,8);place('herbs',-50,-2);place('pig',140,-37);place('merchant',-56,37);place('guard',122,65);place('warrior',14,77)
},['warrior','guard','merchant','pig','townhouse','street','garden','herbs','fence'])
for(const id of ['ferro-chest','couro-hands','ferro-weapon','coroa-weapon','ligadura']){const item=catalog[id];register('icon-'+id,item.name,item.slot==='weapon'?'Armas':item.slot?'Equipamentos':'Interface','Ícones do inventário','estático',64,64,[0,0],item.visual.color,'original',(c,r)=>layer(c,'ícone',()=>{c.scale(2,2);drawItemIcon(c,{...item,visual:{...item.visual,color:r.color}})}))}
register('heavy-study','Golpe poderoso','Animações','Guerreiro','humanoide',180,170,[90,137],'#46362b','original',(c,r,f)=>assets.warrior.draw(c,r,{...f,action:'heavy',drawn:true}),['warrior'])
register('blade-trace','Rastro da espadona','Efeitos','Combate','humanoide',180,170,[90,137],'#46362b','original',(c,r,f)=>{inspect(c,{only:'rastro',layers:r.layers,marks:[]},()=>assets.warrior.draw(c,r,{...f,action:'heavy',frame:3+f.frame%3,drawn:true}))},['heavy-study'])

for(const k of Object.keys(designs))register('capital-'+k,({keep:'Fortaleza',congress:'Congresso',forge:'Casa da Forja',bank:'Banco de Valen',hall:'Salão da Legião',lodge:'Moradia',shop:'Casa de comércio',arms:'Armeiro',defense:'Coureiro',registry:'Arquivo Real',warehouse:'Armazém','town-court':'Pátio residencial',barracks:'Quartel térreo',workshop:'Oficina de rua'} as Record<string,string>)[k],'Construções','Capital ilustrada','estático',384,348,[192,286],'#697a77','original',(c,r)=>quarterHouse(c,k,r.seed))
register('crown','Fonte das Três Agulhas','Objetos','Capital ilustrada','estático',220,180,[90,133],'#728d7f','original',c=>crown(c))
register('grove','Árvore do burgo','Vegetação','Capital ilustrada','estático',160,160,[65,127],'#839653','original',(c,r)=>woodland(c,r.seed))
register('ui-frame','Moldura de carvalho e cobre','Interface','Painéis e retratos','estático',256,152,[0,0],'#b99365','original',(c,r)=>frameOrnament(c,256,152,r.seed),['wood','brass'],['Madeira entalhada','Engastes dourados','Gravura da moldura'])
register('ui-parchment','Pergaminho de Valen','Interface','Painéis e retratos','estático',256,152,[0,0],'#d6bd93','original',(c,r)=>parchment(c,256,152,r.seed),['paper'])
for(const [name,title] of [['crown','Coroa de Valen'],['blade','Espadona cruzada'],['shield','Escudo da Guarda'],['bag','Mochila de viagem'],['scroll','Diário de missões'],['compass','Rosa dos ventos'],['flame','Marca de combate'],['heal','Vigor e recuperação']] as [Sigil,string][])
 register('sigil-'+name,title,name==='compass'?'Cartografia':'Ícones','Brasões e insígnias','estático',64,64,[0,0],'#c6ad7c','original',c=>sigil(c,name),['medallion'],['Sombra de contato','Medalhão','Brasão'])
register('ui-study','Molduras do Conselho','Cenas','Composição de interface','estático',660,390,[0,0],'#d8c49d','original',(c,r)=>{
 group(c,'Painel maior',()=>{frameOrnament(c,660,390,r.seed);c.save();c.translate(17,17);parchment(c,626,356,r.seed);c.restore()})
 group(c,'Cabeçalho',()=>{c.font='bold 38px Georgia';c.fillStyle='#563e32';c.fillText('REINOS DE VALEN',48,77);line(c,'M48 92H610','#aa8758',2)})
 for(const [i,k] of (['crown','blade','shield','bag','scroll','compass','flame','heal'] as Sigil[]).entries())group(c,'Insígnia '+k,()=>{c.save();c.translate(33+i*76,127);sigil(c,k);c.restore()})
 group(c,'Inscrição',()=>{c.font='italic 19px Georgia';c.fillStyle='#594638';c.fillText('A Coroa, a Legião e os caminhos do Norte',48,274);c.font='15px Georgia';c.fillText('Kit de interface — componentes reutilizáveis',48,306)})
},['ui-frame','ui-parchment','sigil-crown','sigil-blade'])
register('pig-hit-study','Investida do porco','Animações','Quadrúpedes','quadrúpede',125,94,[64,68],'#c99781','original',(c,r,f)=>quadruped(c,'pig',f.dir,'slash',f.frame,r.seed),['pig'])
register('pig-hurt-study','Reação corporal do porco','Animações','Quadrúpedes','quadrúpede',125,94,[64,68],'#c99781','original',(c,r,f)=>quadruped(c,'pig',f.dir,'hurt',f.frame,r.seed),['pig'])
const charts=new Map<string,HTMLCanvasElement>()
for(const [id,name,farmMap] of [['burgo','Planta de Burgo',false],['gurgel','Carta da Fazenda Gurgel',true]] as const){
 const width=farmMap?504:720
 register('chart-'+id,name,'Cartografia','Mapas do mundo','estático',width,width,[0,0],'#d9c79d','original',c=>{
  layer(c,'Terreno e pergaminho',()=>{
   const cached=charts.get(id)??makeChart(farmMap);charts.set(id,cached);c.drawImage(cached,0,0)
  })
  layer(c,'Marcos e edifícios',()=>{
   const unit=9;const places=farmMap?farmSites:sites
   for(const site of places){
    if(site.kind==='shrub'||site.kind==='fence'||site.kind==='fenceY')continue
    const x=site.x*unit,y=site.y*unit,scale=Math.min(2.1,site.scale)
    c.fillStyle=site.kind==='tree'?'#4e765b':'#886a4d'
    c.strokeStyle='#efe0b5';c.lineWidth=1
    c.beginPath();c.moveTo(x,y-5*scale);c.lineTo(x+4*scale,y-2*scale);c.lineTo(x+4*scale,y+4*scale);c.lineTo(x-3*scale,y+4*scale);c.closePath();c.fill();c.stroke()
   }
  })
 },['map-terrain','sites'],['Terreno e pergaminho','Marcos e edifícios'])
}

register('vex-residence','Solar do Vidraceiro','Construções','Experimento Vex','estático',520,420,[0,0],'#53717a','slate',(c,r)=>drawResidence(c,r.variant),['vex:shadow','vex:walls','vex:glazing','vex:covering','vex:trim'])

for(const [id,item] of Object.entries(catalog)){if(!item.slot||assets['icon-'+id])continue;register('icon-'+id,item.name,item.slot==='weapon'?'Armas':'Equipamentos','Peças e materiais','estático',64,64,[0,0],item.visual.color,'original',(c,r)=>layer(c,'Acabamento da peça',()=>{c.scale(2,2);drawItemIcon(c,{...item,visual:{...item.visual,color:r.color}})}))}

register('portal-valen','Portal Dimensional','Construções','Marcos de Valen','estático',220,220,[110,201],'#8e829a','original',gatePortal)
register('celeiro-gurgel','Celeiro de Gurgel','Construções','Fazenda Gurgel','estático',384,348,[192,286],'#9e774d','original',(c,r)=>threshingBarn(c,r.seed%2===0))

register('cerca-gurgel','Cerca agrícola','Objetos','Fazenda Gurgel','estático',120,95,[60,62],'#906b46','original',c=>splitRail(c))

for(const [mark,title] of [['cut','Corte em arco'],['critical','Impacto crítico'],['heavy','Onda do montante'],['spin','Varredura'],['charge','Poeira da investida']] as const)register('fx-'+mark,title,'Efeitos','Combate ilustrado','estático',100,58,[50,29],'#e6bb7c','original',c=>drawCombatMark(c,mark))

for(const [id,name] of [['cut','Corte de Espada'],['heavy','Golpe Poderoso'],['spin','Corte Giratório'],['charge','Investida']] as const)register('skill-'+id,name,'Interface','Emblemas de habilidades','estático',64,64,[0,0],'#ad8d65','original',c=>skillEmblem(c,id))
for(const kind of terrainKinds)register('solo-'+kind,kind,'Terrenos','Materiais projetados','estático',41,41,[0,0],'#9f9278','original',(c,r)=>groundPanel(c,kind,r.seed))

const plantNames={hawthorn:'Espinheiro',fern:'Samambaia',reeds:'Juncos',wildflowers:'Flores de campo'}
for(const plant of understoryKinds)register('flora-'+plant,plantNames[plant],'Vegetação','Forração ilustrada','estático',96,70,[42,53],'#758b54','original',(c,r)=>understory(c,plant,r.seed))

const sealNames={pack:'Selo da mochila',arms:'Selo do personagem',quest:'Selo do diário',trainer:'Selo da academia',service:'Selo dos ofícios',defeat:'Selo da derrota'}
for(const seal of chapterSeals)register('panel-'+seal,sealNames[seal],'Interface','Selos da interface','estático',64,64,[0,0],'#ceb080','original',c=>drawPanelSeal(c,seal))
