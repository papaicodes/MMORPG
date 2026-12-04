import {graphic} from './art'
function hash(x:number,y:number){let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function noise(x:number,y:number){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b}
export function landscape(x:number,y:number){return graphic('land/'+x+'/'+y,84,44,c=>{
 const im=c.createImageData(84,44)
 for(let j=0;j<44;j++)for(let i=0;i<84;i++){
 const px=i-42,py=j-22;if(Math.abs(px)/42+Math.abs(py)/22>1)continue
 const u=x+px/80+py/40,v=y-px/80+py/40
 const broad=noise(u*.8,v*.8),grain=noise(u*43,v*43),mid=noise(u*7,v*7)
 const lane=Math.abs(v-7-.45*Math.sin(u*.73))-.91
 const a=(u-6.5)/5.4,b=(v-6.2)/3.6,rad=Math.hypot(a,b)
 const border=(rad-1)*3+(broad-.5)*.8+(mid-.5)*.27
 let color=[103,121,72],shade=(broad-.5)*37+(mid-.5)*15+(grain-.5)*14
 const dirt=Math.min(1,Math.max(0,(.2-Math.min(lane,border)) *4+(mid-.5)))
 color=color.map((k,n)=>k*(1-dirt)+[163,139,99][n]*dirt)
 if(border<-.03+(grain-.5)*.14){
 const ring=rad*18, row=Math.floor(ring),fr=ring-row
 const count=Math.max(5,row*7),arc=(Math.atan2(b,a)/Math.PI/2+1)*count+row*.47
 const cell=Math.floor(arc),f=arc-cell,edge=Math.min(fr,1-fr,f,1-f)
 color=[157,151,130];shade+=(hash(row,cell)-.5)*26+(edge<.064?-40:fr<.15||f<.13?17:0)
 }else if(dirt<.45&&mid>.59&&grain>.58)shade+=18
 const o=(j*84+i)*4;for(let k=0;k<3;k++)im.data[o+k]=color[k]+shade;im.data[o+3]=255}
 c.putImageData(im,0,0)
})}
