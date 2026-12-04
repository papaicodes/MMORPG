import type {Site} from './city'
export function mapStamp(s:Site){
 const k=s.kind,f=s.scale
 let mark=''
 if(k==='tree'||k==='shrub')mark='<path fill="#698052" d="M-1 .3Q-1.5 -.6 -.7 -.7Q-.2 -1.6 .4 -.9Q1.4 -.7 .9 .1Q.6 .8 -.2 .6Z"/>'
 else if(k==='fountain'||k==='well')mark='<circle r="1" fill="#6f9990"/><path d="M0 -.8l.4 .8 -.4 .3 -.4 -.3Z" fill="#e6d99d"/>'
 else if(k==='tower')mark='<path fill="#9f704f" d="M-.9 1V-.6l.9 -1 .9 1V1Z"/><path d="M-.9 -.5H1" stroke="#e0ca99"/>'
 else if(k.startsWith('wall')||k.startsWith('fence')||k==='rail')mark='<path d="'+(k.endsWith('Y')||k==='rail'?'M0 -1v2':'M-1 0h2')+'" stroke-width=".6"/>'
 else if(['bench','tools','cart','dummy','freight','banner'].includes(k))return ''
 else mark='<path d="M-1 .7v-1.2L-.2 -1l1.3 .4V.8Z" fill="'+(k==='keep'||k==='hall'?'#818487':k==='bank'||k==='congress'?'#829688':'#ae815d')+'"/><path d="M-.9 -.5l1 .4 1 -.4M.1 -.1v.85" fill="none"/>'
 return '<g transform="translate('+s.x+' '+s.y+') scale('+f+')" stroke="#534c3c" stroke-width=".18">'+mark+'</g>'
}
