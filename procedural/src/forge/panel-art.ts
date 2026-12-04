import { path, line, grad, type Pen } from '../art'

export type ChapterSeal='pack'|'arms'|'quest'|'trainer'|'service'|'defeat'
const signs:Record<ChapterSeal,string>={
 pack:'M26 23Q27 18 32 18T38 23M23 28L27 23H37L42 28L45 42Q32 48 19 42Z M29 33H35V38H29Z',
 arms:'M20 42L38 24L45 19L42 27L24 45ZM23 33L32 42M18 45L21 48',
 quest:'M23 19H44Q47 19 47 22V25H32V42Q32 46 27 46H20V42H26M22 21V40M30 30H40M30 35H38',
 trainer:'M20 39L35 24M38 21L44 23L41 29L35 24ZM27 26L38 40M24 23L18 25L21 30L27 26Z',
 service:'M18 31L32 20L46 31ZM20 43H44M24 31V43M32 31V43M40 31V43M17 47H47',
 defeat:'M19 21Q32 17 45 21V35Q44 43 32 48Q20 43 19 35ZM32 24V40M26 30H38'
}
const imageCache=new Map<ChapterSeal,string>()
export const chapterSeals=Object.keys(signs) as ChapterSeal[]
export function drawPanelSeal(brush:Pen,seal:ChapterSeal){
 path(brush,'M32 1L58 17 58 44 32 63 6 44 6 17Z',grad(brush,8,60,61,'#e9ce94','#9b6b48','#513733'),'#17181e',1.7)
 path(brush,'M32 6L53 20 53 41 32 57 11 41 11 20Z',grad(brush,12,52,55,'#394851','#213139','#1d2531'),'#312631',1.1)
 path(brush,'M32 8L51 21 51 40 32 55 13 40 13 21Z','#00000000','#c29b67',.6)
 line(brush,signs[seal],'#e7c18b',1.9)
 line(brush,'M15 28L18 32L15 36M49 28L46 32L49 36','#ab7251',.72)
}
export function sealImage(seal:ChapterSeal){
 let result=imageCache.get(seal);if(result)return result
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const brush=canvas.getContext('2d')!;brush.scale(2,2)
 drawPanelSeal(brush,seal)
 result=canvas.toDataURL();imageCache.set(seal,result);return result
}
export function panelHeading(seal:ChapterSeal,title:string,context:string){
 const header=document.createElement('header');header.className='chapter-heading'
 const badge=document.createElement('img');badge.src=sealImage(seal);badge.alt=''
 const copy=document.createElement('div'),kicker=document.createElement('small'),heading=document.createElement('h2')
 kicker.textContent=context;heading.textContent=title;copy.append(kicker,heading);header.append(badge,copy)
 return header
}
export function closePanel(panel:HTMLElement,text='Fechar'){
 const button=document.createElement('button');button.type='button';button.textContent=text;button.className='chapter-secondary'
 button.addEventListener('click',()=>panel.hidden=true)
 return button
}
