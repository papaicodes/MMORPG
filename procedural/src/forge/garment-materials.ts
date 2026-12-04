import {grad,line,oval,path,type Pen} from '../art'
export function torsoMaterial(c:Pen,outline:string,material:string,color:string,trim:string,back:boolean){
 c.save()
 c.clip(new Path2D(outline))
 if(material==='steel'||material==='iron'){
  path(c,'M-10 0Q0 -3 10 0L7 14Q0 20 -7 14Z',grad(c,-9,9,7,'#3e4c54',color,'#c3c7bd','#687981'),'#323c42',.8)
  line(c,back?'M0 2v14M-6 5q6 5 12 0':'M-7 4Q0 13 7 4M-6 12Q0 16 6 12',trim,.72)
  for(const y of [17,20,23]){path(c,'M-8 '+y+'Q0 '+(y+6)+' 8 '+y+'l1 3q-10 7 -18 0Z',grad(c,-9,9,3,'#414d54',color,'#98a39c'),'#353d41',.65)}
  for(const x of [-5,5])for(const y of [6,12,21])oval(c,x,y,.65,.6,trim)
 }else if(material==='leather'){
  path(c,'M-9 2Q0 6 9 2L6 20Q0 24 -6 20Z',grad(c,-9,9,8,'#4f3730',color,'#bb8c5e'),'#49382e',.8)
  for(let y=5;y<27;y+=2.6){line(c,'M-6 '+y+'l.55 -1m11.5 1 .55 -1',trim,.54)}
  line(c,'M-2 6q2 6 1 11m5 -10q-2 7 -1 11','#41322d89',.65)
 }else{
  for(const x of [-6,-2,3,6])line(c,'M'+x+' 14q-2 4 -1 7t-1 7','#4c38344d',.63)
  line(c,'M-6 27Q0 30 6 27',trim,.8)
 }
 c.restore()
}
