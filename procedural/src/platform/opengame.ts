import {og} from '@opengamehq/sdk'
let initialized=false
export async function initializeOpenGame(){
 try{await og.init();initialized=true;return true}catch(error){console.info('[Valen] OpenGame indisponível, jogo offline ativo.',error);return false}
}
export function markPlayable(){
 if(initialized)og.ready()
}
export function onPlatformPause(callback:(paused:boolean)=>void){
 if(initialized)return og.onPause(callback)
 return ()=>{}
}
