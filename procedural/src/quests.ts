import {training} from './combat'
export const xpNeeded=()=>[0,45,85,135,190,260,330][training.level]??330
export const quests=[
 {title:'Problemas no Chiqueiro',species:'pig',label:'Porcos',count:10,level:1,coins:50,xp:65,item:'couro-chest'},
 {title:'Ameaça nas Plantações',species:'boar',label:'Javalis',count:8,level:3,coins:80,xp:190,item:'couro-weapon'},
 {title:'Predadores da Floresta',species:'wolf',label:'Lobos',count:5,level:5,coins:120,xp:220,item:'coroa-weapon'}]
export const journal={index:0,accepted:false,count:0}
export const current=()=>quests[journal.index]
export function tracker(){const q=current();return !q?'Contratos concluídos':!journal.accepted?'Fale com Gurgel':journal.count>=q.count?'Retorne a Gurgel':q.label+' eliminados · '+journal.count+'/'+q.count}
