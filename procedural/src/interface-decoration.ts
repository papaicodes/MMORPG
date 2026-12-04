import {uiToken,type Sigil} from './forge/interface-kit'

const shortcuts:Record<string,Sigil>={
 i:'bag',c:'shield',tab:'compass',z:'blade',f:'flame',
 k:'blade',j:'scroll',e:'crown'
}
/** Apply the same Forge insignia recipe used by the asset library to game controls. */
export function decorateShortcuts(){
 const actions=document.querySelectorAll<HTMLButtonElement>('#actions button')
 const sequence=['i','c','tab','z','f','k','j','e']
 actions.forEach((button,index)=>{
  const kind=shortcuts[sequence[index]]
  button.classList.add('valen-shortcut')
  button.style.setProperty('--valen-sigil',`url("${uiToken(kind)}")`)
 })
}
