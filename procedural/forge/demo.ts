import {assets} from '../src/forge/registry'
const c=document.querySelector('canvas')!.getContext('2d')!,a=assets.lane
let last=-1
function draw(t:number){const frame=Math.floor(t/280)%8;if(frame!==last){last=frame;c.clearRect(0,0,1360,800);c.save();c.scale(2,2);c.translate(...a.anchor);a.draw(c,a.recipe,{frame,action:'idle',dir:1,drawn:false});c.restore()}requestAnimationFrame(draw)}requestAnimationFrame(draw)
