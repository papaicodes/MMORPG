import { Texture, CanvasSource } from 'pixi.js'
export type Pen=CanvasRenderingContext2D
const cache=new Map<string,Texture>()
export function graphic(key:string,w:number,h:number,draw:(c:Pen)=>void,resolution=1){
 let t=cache.get(key); if(t)return t
 const canvas=document.createElement('canvas');canvas.width=w*resolution;canvas.height=h*resolution
 const c=canvas.getContext('2d')!;c.scale(resolution,resolution);c.lineJoin='round';c.lineCap='round';draw(c)
 t=new Texture({source:new CanvasSource({resource:canvas,resolution})});cache.set(key,t);return t
}
export function forgetGraphic(key:string){
 const texture=cache.get(key)
 if(!texture)return
 cache.delete(key)
 // The ticker may still assign the replacement texture in this call stack.
 queueMicrotask(()=>texture.destroy(true))
}
export function rng(seed:number){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function path(c:Pen,d:string,fill:string|CanvasGradient,edge='#403931',width=1.4){const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(width){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}}
export function line(c:Pen,d:string,color:string,w=1){c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
export function oval(c:Pen,x:number,y:number,a:number,b:number,color:string){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=color;c.fill()}
export function grad(c:Pen,x:number,y:number,end:number,...colors:string[]){const g=c.createLinearGradient(x,0,y,end);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
export const materials={stone:['#b1a597','#877d70','#6c675f'],wood:['#976638','#694830','#45372b'],iron:['#40494a','#b7c6c5','#505b5c'],steel:['#72838a','#edf2dc','#65757a'],leather:['#ac7744','#794d30','#49382c'],cloth:['#e5cb92','#ac915f','#81714d'],gold:['#e9cb78','#ad8742','#765c37'],earth:['#b69c70','#a08a62','#897856'],grass:['#839460','#788756','#64784e'],tile:['#aa6040','#955235','#784334']}
export const iso=(x:number,y:number)=>({x:(x-y)*40,y:(x+y)*20})
export const inverse=(x:number,y:number)=>({x:x/80+y/40,y:y/40-x/80})
