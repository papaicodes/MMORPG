import {oval,type Pen} from '../art'
import {layer} from './layers'
type Point={x:number,y:number}

export function castBodyShadow(c:Pen,bones:readonly (readonly [Point,Point,number])[],contacts:readonly Point[]){
 layer(c,'Sombra direcional',()=>{
  const shape=new Path2D()
  for(const [a,b,radius] of bones){
   const angle=Math.atan2(b.y-a.y,b.x-a.x),normal=angle+Math.PI/2
   const x=Math.cos(normal)*radius,y=Math.sin(normal)*radius
   shape.moveTo(a.x+x,a.y+y)
   shape.lineTo(b.x+x,b.y+y)
   shape.arc(b.x,b.y,radius,normal,normal+Math.PI,true)
   shape.lineTo(a.x-x,a.y-y)
   shape.arc(a.x,a.y,radius,normal+Math.PI,normal,true)
   shape.closePath()
  }
  c.fillStyle='#2c29283e';c.fill(shape)
 })
 layer(c,'Contato dos pés',()=>{for(const point of contacts)oval(c,point.x,point.y,4.7,2.1,'#2d28274d')})
}
