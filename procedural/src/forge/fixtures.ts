import {workshopFixture,workshopFixtures,type WorkshopFixture} from './workshop-fixtures'
import {curtainWall,fortifiedTower} from './fortifications'
import {line,path,oval,rng,type Pen} from '../art'
import {layer} from './layers'
export const fieldObjects=['well','cart','tools','shrub','freight','dummy','market','bench','banner','rail','wallX','wallY','tower'] as const
export function fixture(c:Pen,k:string,seed:number){
 if(k==='tower'){fortifiedTower(c,seed);return}
 if(k==='rail'||k==='wallX'||k==='wallY'){curtainWall(c,k,seed);return}
 if(workshopFixtures.includes(k as WorkshopFixture)){workshopFixture(c,k as WorkshopFixture,seed);return}
 const wood='#76533a',iron='#535951'
 layer(c,'Sombra de contato',()=>path(c,'M-17 2q10 -5 27 -5l21 -9 9 2 -23 13 -23 4Z','#3c42374d','',0))
 layer(c,'Estrutura',()=>{
 if(k==='tools'||k==='dummy'){for(const [i,x] of [-8,0,8].entries()){line(c,'M'+x+' 0l4 -31',wood,2);path(c,'M'+(x+1)+' -27l2 -8 3 -3 1 11Z',i===1?'#c4c8b8':iron)}line(c,'M-12 -13l26 2M-10 -13l-3 14m23 -12 3 9',wood,3)}
 if(k==='shrub'){const random=rng(seed+84);for(let i=0;i<30;i++){const x=(random()-.5)*31,y=-random()*10;path(c,'M'+x+' '+y+'q-5 -4 -3 -8 4 1 5 5l3 -4q3 5 -5 7Z',['#576e45','#859650','#748950'][i%3],'#556746',.4);if(i%6===0)oval(c,x,y-4,1.6,1.4,'#e2c48b')}}
 if(k==='banner'){line(c,'M0 1v-55m-9 4h20',iron,2.4);path(c,'M-7 -50h16v24l-7 6 -9 -7Z','#923f44');path(c,'M0 -45l4 6 -4 9 -4 -7Z','#dbb770');oval(c,0,-55,2,2,'#d6ae63')}
 })
}
