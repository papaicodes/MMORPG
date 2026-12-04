import {drawFace} from './forge/face'
import {anatomy} from './figure'
export function portrait(){const c=document.createElement('canvas');c.width=c.height=108;c.id='portrait';const p=c.getContext('2d')!;p.translate(51,79);p.scale(3.4,3.4);p.fillStyle='#62584b';p.beginPath();p.ellipse(1,7,15,10,0,0,7);p.fill();drawFace(p,{...anatomy.warrior,back:false,head:undefined});document.querySelector('aside')!.prepend(c)}
