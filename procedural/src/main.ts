import {combatMark} from './forge/combat-illustration'
import {waterShimmer} from './forge/atmosphere'
import './illuminated.css'
import {portrait} from './portrait'
import {farmTile,ruralArt} from './farm-art'
import {farmSize,farmSites,animals,wild,soil} from './farm'
import {questUI} from './quest-ui'
import {drops} from './persistence'
import {farm,save} from './sim'
import {journal,current} from './quests'
import {battleUI} from './battle-ui'
import {cancel} from './sim'
import {wardrobe} from './wardrobe'
import {attributes} from './items'
import {initializeOpenGame,markPlayable,onPlatformPause} from './platform/opengame'
import {Application,Assets,Container,Sprite,Text,Graphics} from 'pixi.js'
import {graphic,path,line,iso,inverse} from './art'
import {actor} from './actors'
import {sites,size,district,surface} from './city'
import {architecture,paving} from './city-art'
import {mapView} from './city-map'
import {decorateShortcuts} from './interface-decoration'
import {npcInfo} from './sim'
import {hero,entities,world,step,attack,cycle,interact,equip} from './sim'
async function start(){
const app=new Application();await app.init({resizeTo:window,preference:'webgl',background:'#697955',antialias:true,resolution:Math.min(devicePixelRatio,1.5),autoDensity:true});document.querySelector('main')!.append(app.canvas)
const stage=new Container(),ground=new Container(),objects=new Container();objects.sortableChildren=true;app.stage.addChild(stage)
// A single flat backdrop continues the estuary and meadow beyond the last tile;
// the northern bridge no longer reveals an artificial green corner of the canvas.
const horizon=new Graphics().rect(-7000,-7000,14000,14000).fill({color:farm?0x829564:0x56847e})
stage.addChild(horizon,ground,objects)
const map=mapView(farm),limit=farm?farmSize:size, chunks=new Map<string,Container>(),visibleChunks=new Map<string,number>();let chunkEpoch=0
const river=new Map<Container,Sprite[]>()
let waterTime=0
const ripples=new Graphics();for(let i=0;i<56;i++){const x=32+(i*11%17),y=i*3%8;if(Math.abs(x-40)<4)continue;const v=iso(x,y);ripples.moveTo(v.x,v.y).quadraticCurveTo(v.x+7,v.y+2,v.x+17,v.y).stroke({color:0xc3ded1,width:1.2})}stage.addChildAt(ripples,1)
const buildings=(farm?farmSites:sites).map(site=>{const s=new Sprite(),v=iso(site.x,site.y);s.scale.set(site.scale);s.position.set(v.x,v.y);s.zIndex=v.y+2;objects.addChild(s);return {s,site,ready:false}})
function terrain(){const hw=app.screen.width/(2*zoom),hh=app.screen.height/zoom*.56
 const center=inverse(camera.x,camera.y),radius=Math.ceil(hw/80+hh/40)+6
 chunkEpoch++
 for(let x=Math.max(0,Math.floor((center.x-radius)/5)*5);x<Math.min(limit,center.x+radius);x+=5)for(let y=Math.max(0,Math.floor((center.y-radius)/5)*5);y<Math.min(limit,center.y+radius);y+=5){
 const v=iso(x+2,y+2);if(Math.abs(v.x-camera.x)>hw+220||Math.abs(v.y-camera.y)>hh+110)continue
  const key=x+'/'+y;visibleChunks.set(key,chunkEpoch);let chunk=chunks.get(key);if(!chunk){chunk=new Container();chunks.set(key,chunk);ground.addChild(chunk);for(let i=x;i<x+5;i++)for(let j=y;j<y+5;j++){const s=new Sprite(farm?farmTile(i,j):paving(i,j)),v=iso(i,j);s.anchor.set(.5);s.position.set(v.x,v.y);chunk.addChild(s)
   if((farm?soil(i,j)==='pond':surface(i,j)==='water')){
    const shimmer=new Sprite(waterShimmer[0]());shimmer.anchor.set(.5);shimmer.position.copyFrom(v);chunk.addChild(shimmer)
    if(!river.has(chunk))river.set(chunk,[])
    river.get(chunk)!.push(shimmer)
   }
  }}if(!chunk.visible)chunk.visible=true}
 for(const [key,chunk] of chunks){const visible=visibleChunks.get(key)===chunkEpoch;if(chunk.visible!==visible)chunk.visible=visible}
 const h=iso(hero.x,hero.y);for(const building of buildings){const {s,site}=building;s.visible=Math.abs(s.x-camera.x)<hw+280&&Math.abs(s.y-camera.y)<hh+480;if(s.visible&&!building.ready){s.texture=farm?ruralArt(site):architecture(site);s.anchor.set(.5,s.texture.width===384?286/348:s.texture.width===320?236/288:201/220);building.ready=true
 const showcase=site.kind==='lodge'&&(farm?site.x===23&&site.y===39:site.x===33&&site.y===39)
 if(showcase)void Assets.load(new URL('./forge/game-art/solar.png',import.meta.url).href).then(texture=>{
  s.texture=texture
  s.anchor.set(252/520,406/420)
  s.scale.set(site.scale*.60)
 }).catch(error=>console.error('Falha ao carregar o Solar do Vidraceiro',error))
 }if(s.visible)s.alpha=s.y>h.y&&s.y-h.y<Math.min(220,s.texture.height*.75)*s.scale.y&&Math.abs(s.x-h.x)<s.texture.width*.23*s.scale.x?.49:1}}
const names={warrior:'',pig:'',wolf:'',boar:'',farmer:'Gurgel',guard:'Guarda',merchant:'Mercadora'}
const bodies=entities.map(e=>{const s=new Sprite();s.anchor.set(.5,128/150);objects.addChild(s);if(names[e.role]){const t=new Text({text:npcInfo(e)?.name??names[e.role],style:{fontFamily:'Georgia',fontSize:12,fill:'#fff3c9',stroke:{color:'#394031',width:3}}});t.anchor.set(.5);t.y=-89;s.addChild(t)}return s})
const ring=new Graphics().ellipse(0,0,22,8).stroke({width:2,color:0xffcf69});objects.addChild(ring)
const sacks:Sprite[]=[];const sack=()=>graphic('loot-pouch',36,36,c=>{path(c,'M12 10l-3 -6 12 1 -3 5q15 17 5 20q-23 5 -17 -8Z','#a88351');line(c,'M10 11l10 1','#ead19a',2)})
 const sparks=Array.from({length:12},()=>{const sprite=new Sprite(combatMark('cut'));sprite.anchor.set(.5);sprite.visible=false;objects.addChild(sprite);return sprite});let spark=0
 const waves=Array.from({length:8},()=>{const g=new Sprite(combatMark('heavy'));g.anchor.set(.5);g.visible=false;objects.addChild(g);return g});let wave=0
const effectPool=[...sparks,...waves];const floats=Array.from({length:10},()=>{const t=new Text({text:'',style:{fill:'#ffdda1',fontSize:18,stroke:{color:'#4c3226',width:3}}});objects.addChild(t);t.visible=false;return t});let next=0
initializeOpenGame().then(()=>markPlayable());onPlatformPause(paused=>{app.ticker.stop();if(!paused)app.ticker.start()});
portrait();const questsUI=questUI(),battle=battleUI(),wardrobeUI=wardrobe();hero.max=attributes().maxHp;setInterval(save,5000);const keys=new Set<string>();function command(k:string){questsUI.key(k);battle.key(k);if(k==='escape')cancel();if(['i','c','escape'].includes(k))wardrobeUI.toggle(k);if(k==='tab')cycle();if(k==='z')equip();if(k==='f')world.auto=!world.auto;if(k==='e')interact()}
for(const [k,label] of [['i','Mochila'],['c','Personagem'],['tab','◎ Alvo'],['z','⚔ Arma'],['f','⚔ Automático'],['k','Habilidades'],['j','Diário'],['e','◇ Interagir']]){const b=document.createElement('button');b.textContent=label+' · '+k.toUpperCase();b.onclick=()=>command(k);document.querySelector('#actions')!.append(b)}
decorateShortcuts()
onkeydown=e=>{const k=e.key.toLowerCase();if(k==='tab')e.preventDefault();keys.add(k);if(!e.repeat)command(k)};onkeyup=e=>{keys.delete(e.key.toLowerCase())};onblur=()=>keys.clear()
let zoom=1.05;const camera=iso(hero.x,hero.y);app.canvas.onwheel=e=>{zoom=Math.max(.72,Math.min(2.85,zoom-Math.sign(e.deltaY)*.1))}
app.canvas.onpointerdown=e=>{const p=stage.toLocal({x:e.clientX,y:e.clientY});const hit=entities.filter(a=>a!==hero&&a.hp).map(a=>({a,p:iso(a.x,a.y)})).filter(v=>Math.abs(p.x-v.p.x)<26&&p.y<=v.p.y+6&&p.y>v.p.y-(v.a.role==='pig'?33:68)).sort((a,b)=>b.p.y-a.p.y)[0];if(hit)world.target=hit.a}
const el=(id:string)=>document.getElementById(id)!
const targetName=document.createElement('span'),targetMeter=document.createElement('meter')
targetName.id='target-name';el('target').append(targetName,targetMeter)
const updateLabel=(id:string,value:string)=>{const node=el(id);if(node.textContent!==value)node.textContent=value}
let acc=0
let renderedHeading=hero.dir, stridePhase=0
let previousHeroPosition=iso(hero.x,hero.y)
const prevCoords=entities.map(e=>({x:e.x,y:e.y}))
const entityVisuals=entities.map(e=>({heading:e.dir,phase:0,flash:0,shakeX:0,shakeY:0}))

function warriorVisualFrame(dt:number,rx:number,ry:number){
 const next=iso(rx,ry),dx=next.x-previousHeroPosition.x,dy=next.y-previousHeroPosition.y
 previousHeroPosition=next
 const moving=hero.state==='walk'||hero.state==='run'
 const turn=((hero.dir-renderedHeading+12)%8)-4
 renderedHeading=(renderedHeading+turn*(1-Math.exp(-dt*(hero.duration?28:15)))+8)%8
 const direction=(Math.round(renderedHeading*4)%32)/4
 if(hero.duration){
  const progress=Math.min(1,hero.time/(hero.state==='dead'?.7:hero.duration))
  return {direction,frame:Math.round(14*progress)/2}
 }
 if(moving){
  // Advance by travelled distance and retain phase when swapping walk/run.
  // A blocked movement input therefore cannot keep the feet marching.
  const angle=direction*Math.PI/4, projected=Math.hypot(Math.cos(angle),.48*Math.sin(angle))
  const length=(hero.state==='run'?82:69)*projected
  const advance=Math.min(3.4*dt,Math.hypot(dx,dy)/length)
  if(Math.hypot(dx,dy)<80)stridePhase=(stridePhase+advance)%1
  return {direction,frame:Math.floor(stridePhase*16)/2}
 }
 return {direction,frame:Math.floor((hero.time*4)%16)/2}
}

function actorVisualFrame(index:number,dt:number){
 const e=entities[index],vis=entityVisuals[index]
 const turn=((e.dir-vis.heading+12)%8)-4
 vis.heading=(vis.heading+turn*(1-Math.exp(-dt*(e.duration?22:11)))+8)%8
 const direction=(Math.round(vis.heading*2)%16)/2
 if(e.duration){
  const progress=Math.min(1,e.time/(e.state==='dead'?.7:e.duration))
  return {direction,frame:Math.round(14*progress)/2}
 }
 const rate=e.state==='run'?1.65:e.state==='walk'?1.05:.36
 vis.phase=(vis.phase+dt*rate)%1
 return {direction,frame:Math.floor(vis.phase*16)/2}
}

app.ticker.add(t=>{const dt=Math.min(.12,t.deltaMS/1000);
 const nextWaterTime=waterTime+dt
 if(Math.floor(nextWaterTime*6)!==Math.floor(waterTime*6)){
  const tex=waterShimmer[Math.floor(nextWaterTime*6)%waterShimmer.length]()
  for(const [chunk,sprites] of river)if(chunk.visible)for(const shimmer of sprites)shimmer.texture=tex
 }
 waterTime=nextWaterTime;acc+=dt
 while(acc>=1/30){
  for(let i=0;i<entities.length;i++){prevCoords[i].x=entities[i].x;prevCoords[i].y=entities[i].y}
  step(1/30,Number(keys.has('d'))-Number(keys.has('a')),Number(keys.has('s'))-Number(keys.has('w')),keys.has('shift'))
  acc-=1/30
 }
 const alpha=Math.min(1,acc*30)
 const heroIdx=entities.indexOf(hero)
 const heroRX=prevCoords[heroIdx].x+(hero.x-prevCoords[heroIdx].x)*alpha
 const heroRY=prevCoords[heroIdx].y+(hero.y-prevCoords[heroIdx].y)*alpha
 const focus=iso(heroRX,heroRY),blend=1-Math.exp(-dt*10);camera.x+=(focus.x-camera.x)*blend;camera.y+=(focus.y-camera.y)*blend;stage.scale.set(zoom);stage.position.set(app.screen.width/2-camera.x*zoom,app.screen.height*.54-camera.y*zoom);terrain()
 const heroVisual=warriorVisualFrame(dt,heroRX,heroRY)
 for(const [i,e] of entities.entries()){
  const rx=prevCoords[i].x+(e.x-prevCoords[i].x)*alpha,ry=prevCoords[i].y+(e.y-prevCoords[i].y)*alpha
  const v=iso(rx,ry),s=bodies[i],vis=entityVisuals[i]
  if(vis.flash>0){
   vis.flash=Math.max(0,vis.flash-dt)
   const damp=vis.flash/.16
   s.tint=vis.flash>.07?0xffcab4:0xffffff
   s.position.set(v.x+vis.shakeX*damp,v.y+vis.shakeY*damp)
  }else{
   if(s.tint!==0xffffff)s.tint=0xffffff
   if(s.x!==v.x||s.y!==v.y)s.position.set(v.x,v.y)
  }
  if(s.zIndex!==v.y)s.zIndex=v.y
  const inView=Math.abs(v.x-camera.x)<app.screen.width/(2*zoom)+80&&Math.abs(v.y-camera.y)<app.screen.height/(2*zoom)+130
  if(s.visible!==inView)s.visible=inView
  if(e.role==='farmer'&&s.children[0] instanceof Text){const label=(journal.accepted?(journal.count>=(current()?.count??Infinity)?'✓ ':''):'! ')+'Gurgel';if(s.children[0].text!==label)s.children[0].text=label}
  if(s.visible){
   const n=npcInfo(e)
   const visual=e===hero?heroVisual:actorVisualFrame(i,dt)
   const texture=actor(e.role,visual.direction,e.state,visual.frame,e.drawn,wild(e.role)?Math.floor(e.sx)%4:0,n?.recipe??-1)
   if(s.texture!==texture)s.texture=texture
  }
 }
 const target=world.target;ring.visible=!!target?.hp;if(target){const ti=entities.indexOf(target);const trX=ti>=0?prevCoords[ti].x+(target.x-prevCoords[ti].x)*alpha:target.x;const trY=ti>=0?prevCoords[ti].y+(target.y-prevCoords[ti].y)*alpha:target.y;const v=iso(trX,trY);ring.position.set(v.x,v.y);ring.zIndex=v.y-.1}
 if(farm){for(let i=0;i<Math.max(drops.length,sacks.length);i++){const d=drops[i];if(!sacks[i]){sacks[i]=new Sprite(sack());sacks[i].anchor.set(.5,.8);objects.addChild(sacks[i])}const s=sacks[i];s.visible=!!d;if(d){const v=iso(d.x,d.y);s.position.set(v.x,v.y);s.zIndex=v.y+.1}}}
 for(const g of effectPool)if(g.visible){g.scale.x=g.scale.y=g.scale.x+dt*4;g.alpha-=dt*3;if(g.alpha<=0)g.visible=false}
 for(const d of world.damage.splice(0)){const f=floats[next++%floats.length],v=iso(d.e.x,d.e.y),ei=entities.indexOf(d.e);if(ei>=0){const vis=entityVisuals[ei];vis.flash=d.critical?.2:.14;const hv=iso(hero.x,hero.y),ddx=v.x-hv.x,ddy=v.y-hv.y,dl=Math.hypot(ddx,ddy)||1;vis.shakeX=(d.e===hero?(Math.random()-.5)*8:(ddx/dl)*(d.critical?7:4.5));vis.shakeY=(d.e===hero?-2:(ddy/dl)*(d.critical?4:2.5))}const g=sparks[spark++%sparks.length];g.texture=combatMark(d.critical?'critical':'cut');g.position.set(v.x,v.y-18);g.rotation=(d.e===hero?-.2:.15)+(Math.random()-.5)*.28;g.scale.set(d.critical?.9:.66);g.alpha=1;g.visible=true;g.zIndex=v.y+3;if(d.effect!=='cut'){const w=waves[wave++%waves.length];w.texture=combatMark(d.effect==='spin'?'spin':d.effect==='charge'?'charge':'heavy');w.position.set(v.x,v.y);w.scale.set(d.effect==='spin'?1.4:.78);w.visible=true;w.alpha=.88;w.zIndex=v.y+1}f.text=(d.critical?'Crítico −':'−')+d.n;f.position.set(v.x,v.y-44);f.alpha=1;f.visible=true;f.zIndex=10000}for(const f of floats)if(f.visible){f.y-=dt*23;f.alpha-=dt;if(f.alpha<=0)f.visible=false}
 ripples.visible=!farm;ripples.alpha=.38+.18*Math.sin(hero.time);ripples.x=2*Math.sin(performance.now()*.0008);battle.update();wardrobeUI.update();map(hero.x,hero.y);const hp=el('hp') as HTMLMeterElement;if(hp.max!==hero.max)hp.max=hero.max;if(hp.value!==hero.hp)hp.value=hero.hp
 updateLabel('place',farm?'Fazenda Gurgel':'Burgo · '+district(hero.x,hero.y))
 if(!farm)updateLabel('quest','Capital de Valen')
 questsUI.update();updateLabel('stats',hero.hp+' PV · '+world.xp+' XP · '+world.coins+' moedas');updateLabel('msg',world.message)
 const targetPanel=el('target');if(targetPanel.hidden===!!target)targetPanel.hidden=!target
 if(target){const label=wild(target.role)?animals[target.role].name+' · Nível '+animals[target.role].level:npcInfo(target)?.name??names[target.role];updateLabel('target-name',label+' · '+Math.ceil(target.hp)+'/'+target.max+' PV');if(targetMeter.max!==target.max)targetMeter.max=target.max;if(targetMeter.value!==target.hp)targetMeter.value=target.hp}
})
}
start().catch(e=>{console.error(e);document.querySelector('main')!.textContent='Falha ao iniciar o jogo: '+e.message})
