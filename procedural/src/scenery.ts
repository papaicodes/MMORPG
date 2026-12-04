import {landscape} from './landscape'
import {lodge} from './lodge'
import {tree,masonry,prop} from './environment'
import {graphic,grad,rng,oval,path,line,materials as m,iso} from './art'
export type Site={kind:'house'|'barn'|'stall'|'tree'|'fence',x:number,y:number,seed:number}
export const sites:Site[]=[{kind:'house',x:1.5,y:8,seed:21},{kind:'house',x:10,y:1,seed:44},{kind:'house',x:3,y:5,seed:2},{kind:'house',x:6,y:2,seed:7},{kind:'stall',x:8,y:4,seed:9},{kind:'barn',x:19,y:4,seed:17},...Array.from({length:5},(_,i)=>({kind:'fence' as const,x:17+i,y:10,seed:i}))]
for(let x=0;x<26;x++)for(let y=0;y<15;y++){if((y<2||y>11||x<2)&&rng(Math.imul(x+19,73856093)^Math.imul(y+5,19349663))()>.66)sites.push({kind:'tree',x:x+Math.sin(x*5+y)*.28,y:y+Math.cos(y*11+x)*.33,seed:x*15+y})}
export const tile=landscape
export function decor(s:Site){return graphic(s.kind+s.seed,220,220,c=>{const r=rng(s.seed);c.translate(110,201);oval(c,7,-2,s.kind==='tree'?35:63,12,'#31362442')
 c.save();c.transform(1,.12,-.32,.46,0,0);oval(c,14,-7,s.kind==='tree'?24:48,13,'#424d383a');c.restore()
 if(s.kind==='tree'){tree(c,s.seed);return}
 if(s.kind==='fence'){for(const h of [12,24])path(c,'M-21 '+(-h-10)+'l42 21v4l-42 -21Z',m.wood[1]);for(const x of [-20,19])path(c,'M'+x+' '+(x/2)+'v-31l3 -4l3 5v31Z',m.wood[0]);return}
 if(s.kind==='house'||s.kind==='barn'){lodge(c,s.kind==='barn',s.seed);prop(c,s.kind==='barn'?'hay':'torch',-18,1);prop(c,s.kind==='barn'?'sack':'bench',22,-1);return}
 const stall=s.kind==='stall',barn=Boolean(false),h=stall?43:barn?79:s.seed%2?88:66;const timber=m.wood[1]
 c.save();c.transform(1,.48,0,1,-60,-29)
 path(c,'M0 0V-'+h+'H68V0Z',stall?'#655540':barn?'#995f43':'#d8bd8e')
 c.save();c.translate(0,-11);c.clip(new Path2D('M0 0h68v11H0Z'));masonry(c,68,11,s.seed);c.restore();
 for(let i=0;i<70;i++){const x=r()*66,y=-r()*h;line(c,'M'+x+' '+y+'l3 1','#765e4b22',.7)}
 for(let x=0;x<69;x+=17){line(c,'M'+x+' -2V-'+h,timber,4);line(c,'M'+(x+1)+' -5V-'+(h-4),'#c69560',.8)}
 line(c,'M0 -6H68M0 -38H68',timber,4)
 if(!stall){path(c,'M7 0v-25q9 -13 18 0V0Z','#513f32');for(let i=10;i<25;i+=4)line(c,'M'+i+' -1v-23','#997551');path(c,'M38 -34h20v18H38Z','#3e4946');line(c,'M48 -34v18M38 -25h20','#cfb787',2);line(c,'M36 -15h24',timber,3);line(c,'M4 -40l12 -26M51 -40l14 -23',timber,3)}
 c.restore();c.save();c.transform(1,-.48,0,1,8,4);path(c,'M0 0V-'+h+'H53V0Z',stall?'#8a754d':barn?'#714c39':'#ad9978');for(let x=0;x<54;x+=13)line(c,'M'+x+' 0V-'+h,timber,3);line(c,'M0 -6H53M0 -37H53',timber,4);if(!stall){path(c,'M17 -47v-11q7 -12 14 0v11Z','#414b48');line(c,'M24 -61v14M16 -46h16','#cdb78a',2)}else{path(c,'M0 -13H53v9H0Z','#ad8556');for(let i=0;i<11;i++)oval(c,5+i*4,-15-(i%3),2.6,2.4,i%2?'#b78b48':'#a35739')}c.restore()
 if(stall){prop(c,'sign',60,-9);prop(c,'crate',30,4);prop(c,'pot',44,0)}else if(barn){prop(c,'hay',5,8);prop(c,'sack',24,6);prop(c,'barrel',-39,-4)}else{prop(c,'bench',34,0);prop(c,'torch',-32,-5);if(s.seed%2){path(c,'M-58 -60l62 30l8 -5v-8l-62 -30Z','#896646');for(let i=0;i<7;i++)line(c,'M'+(-54+i*9)+' '+(-60+i*4.4)+'v-12','#594435',2);line(c,'M-57 -74l62 30','#775b40',3)}}
 c.translate(0,-h);const rise=stall?14:s.seed%2?45:31
 path(c,'M-65 -29l28 '+(-rise-14)+'l74 35l-29 '+(rise+14)+'Z',stall?'#667b71':m.tile[1]);path(c,'M8 6L37 '+(-rise-8)+'L67 -22Z',stall?'#706347':'#bc9b75');line(c,'M8 6L37 '+(-rise-8)+'L67 -22',timber,3);line(c,'M37 -9V'+(-rise-7),timber,3)
 c.save();c.transform(1,.48,-.68,1,-37,-rise-43);const n=stall?5:8;for(let j=0;j<n;j++)for(let i=0;i<10;i++){const x=i*7.35,y=j*(rise+14)/n;path(c,'M'+x+' '+y+'h7.4v'+((rise+14)/n)+'q-3 2 -7.4 0Z',stall?(i%2?'#c6ac7a':'#56776b'):(!stall&&s.seed%2?['#687775','#778782','#617573']:m.tile)[Math.floor(r()*3)],'#523a324d',.7)}c.restore()
 if(!stall){path(c,'M-23 -58v-29l9 -4l7 4v31l-8 4Z','#8d8070');line(c,'M-24 -86l10 4l8 -4','#c2b198',3)}
 })}
