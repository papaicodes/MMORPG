export const skills={
 cut:{name:'Corte de Espada',description:'Corte físico alternado',level:1,price:0,cost:0,cd:.85,reach:1.7,area:0,power:1,anim:'slash',impact:.54,icon:'⚔',fx:'arco'},
 heavy:{name:'Golpe Poderoso',description:'Golpe vertical de alto impacto',level:1,price:4,cost:12,cd:3,reach:1.8,area:0,power:1.85,anim:'heavy',impact:.65,icon:'⚒',fx:'onda'},
 spin:{name:'Corte Giratório',description:'Varredura circular em torno do guerreiro',level:3,price:25,cost:20,cd:5,reach:2.6,area:2.6,power:1.45,anim:'spin',impact:.55,icon:'✺',fx:'anel'},
 charge:{name:'Investida',description:'Avanço rápido seguido de estocada',level:5,price:45,cost:22,cd:6,reach:7,area:0,power:1.7,anim:'charge',impact:.68,icon:'➤',fx:'poeira'}
} as const
export type Skill=keyof typeof skills
export const training={level:1,energy:60,regen:5,known:['cut'] as Skill[],bar:['cut',null,null,null,null,null,null,null] as (Skill|null)[],cool:{cut:0,heavy:0,spin:0,charge:0}}
export const capacity=()=>55+training.level*5
export function resolve(power:number,attack:number,defense:number,chance:number){const critical=Math.random()*100<chance;return {critical,n:Math.max(1,Math.round((attack*power-defense*.46)*(critical?1.65:1)))}}
