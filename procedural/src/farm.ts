import type {Site} from './city'
export const farmSize=56, farmer={x:26,y:39},entry={x:27,y:52}
export const animals={
 pig:{name:'Porco doméstico',level:1,hp:27,attack:7,defense:2,xp:8,radius:0,leash:7,speed:2.1,interval:1.6,respawn:8,loot:[['carne',1],['pele',.45]]},
 boar:{name:'Javali',level:3,hp:62,attack:13,defense:5,xp:22,radius:4,leash:9,speed:3.2,interval:1.5,respawn:12,loot:[['carne-javali',1],['presa',.6],['couro-feet',.08]]},
 wolf:{name:'Lobo',level:5,hp:84,attack:19,defense:6,xp:36,radius:7,leash:13,speed:4,interval:1.15,respawn:15,loot:[['pele-lobo',1],['presa',.65],['ferro-hands',.1]]}
} as const
export type Species=keyof typeof animals
export const wild=(role:string):role is Species=>role in animals
export const herds:[Species,number,number,number][]=[['pig',29,34,6],['boar',15,24,5],['wolf',36,13,5]]
export const farmSites:Site[]=[]
function put(kind:string,x:number,y:number,scale=1,seed=0){farmSites.push({kind,x,y,scale,seed})}
put('lodge',23,39,1.6);put('warehouse',23,32,1.7);put('warehouse',37,39,1.45,3);put('well',26,42);put('cart',34,39);put('freight',24,34);put('tools',20,31)
for(let x=27;x<=37;x++){if(x!==30&&x!==31)put('fence',x,37);put('fence',x,29)}
for(let y=30;y<37;y++){put('fenceY',27,y);put('fenceY',37,y)}
for(let x=3;x<53;x+=2)for(let y=3;y<50;y+=2){const h=Math.abs(Math.sin(x*48+y*65)*7321)%1;if((y<8||x<8||x>46||y<20&&x>25)&&h>.36)put('tree',x+h,y,1+h*.4,Math.floor(h*8));else if(h>.92)put('shrub',x,y,.8)}
export const road=(y:number)=>26+4*Math.sin(y*.14)
export function soil(x:number,y:number){if(((x-13)/6)**2+((y-37)/4)**2<1)return 'pond';if(Math.abs(x-road(y))<1.8||y>37&&y<41&&x>22&&x<38)return 'road';if(x>10&&x<23&&y>21&&y<33)return 'field';if(x>27&&x<37&&y>29&&y<37)return 'pen';return 'grass'}
export function farmPass(x:number,y:number){return x>=1&&x<=54&&y>=1&&y<=54&&soil(x,y)!=='pond'&&!farmSites.some(s=>s.kind!=='shrub'&&Math.abs(x-s.x)<(s.kind.startsWith('fence')?.51:.6*s.scale)&&Math.abs(y-s.y)<(s.kind.startsWith('fence')?.51:.6*s.scale))}
export const safe=(x:number,y:number)=>y>40||Math.hypot(x-farmer.x,y-farmer.y)<1.8
