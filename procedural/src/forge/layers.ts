import type {Pen} from '../art'
export type LayerStyle={visible?:boolean,x?:number,y?:number,scale?:number,angle?:number,alpha?:number,mask?:string}
export type Mark={id:string,x:number,y:number}
export type Inspection={layers:Record<string,LayerStyle>,only?:string,marks:Mark[]}
const inspections=new WeakMap<Pen,Inspection>()
export function inspect(c:Pen,state:Inspection,draw:()=>void){const previous=inspections.get(c);inspections.set(c,state);try{draw()}finally{if(previous)inspections.set(c,previous);else inspections.delete(c)}}
export function layer(c:Pen,id:string,draw:()=>void,x=0,y=0){const state=inspections.get(c),style=state?.layers[id]
 if(state){const m=c.getTransform();state.marks.push({id,x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f});if(style?.visible===false||state.only&&state.only!==id)return}
 c.save();try{if(style){c.translate(x+(style.x??0),y+(style.y??0));c.rotate((style.angle??0)*Math.PI/180);c.scale(style.scale??1,style.scale??1);c.translate(-x,-y);c.globalAlpha*=style.alpha??1;if(style.mask)c.clip(new Path2D(style.mask))}draw()}finally{c.restore()}}

export function group(c:Pen,id:string,draw:()=>void,x=0,y=0){const state=inspections.get(c);if(!state||!state.only){layer(c,id,draw,x,y);return}
 if(state.layers[id]?.visible===false)return
 if(state.only===id){const only=state.only;state.only=undefined;try{layer(c,id,draw,x,y)}finally{state.only=only}}else{c.save();try{draw()}finally{c.restore()}}}
