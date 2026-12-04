// Run with local, optional Playwright: node tools/visual-audit.cjs
// Captures real pages; creates no fake screenshots or simulated art.
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const base='http://127.0.0.1:5185'
const out=path.resolve(__dirname,'../../artifacts/visual-2026-12-03')
fs.mkdirSync(out,{recursive:true})
const bookmarks=[
  {name:'praca-da-coroa',map:'burgo',x:42,y:44},
  {name:'distrito-comercial',map:'burgo',x:58,y:35},
  {name:'distrito-militar',map:'burgo',x:26,y:37},
  {name:'distrito-administrativo',map:'burgo',x:41,y:61},
  {name:'ponte-do-norte',map:'burgo',x:40,y:7},
  {name:'fazenda-gurgel',map:'farm',x:27,y:40},
  {name:'combate-porcos',map:'farm',x:30,y:35.8},
]
const errors=[]
async function inspect(){
 const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',args:['--use-gl=angle','--use-angle=swiftshader']})
 const ctx=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1})
 const page=await ctx.newPage()
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000})
 await page.waitForSelector('main canvas',{timeout:30000})
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 const original=await page.evaluate(()=>localStorage.getItem('valen.adventure.v1'))
 if(!original)throw Error('Game persistence not ready for viewport bookmarks')
 await page.close()
 const selected=process.argv.slice(2)
 for(const mark of bookmarks.filter(mark=>selected.length===0||selected.includes(mark.name))){
  const stored={...JSON.parse(original),map:mark.map,x:mark.x,y:mark.y,hp:100}
  const view=await ctx.newPage()
  view.on('pageerror',e=>errors.push(mark.name+': '+e.message))
  await view.addInitScript(data=>localStorage.setItem('valen.adventure.v1',JSON.stringify(data)),stored)
  await view.goto(base,{waitUntil:'domcontentloaded'})
  await view.waitForSelector('main canvas')
  await view.waitForTimeout(1100)
  if(mark.name==='combate-porcos'){
   await view.keyboard.press('Tab')
   await view.keyboard.press('f')
   await view.waitForTimeout(1700)
  }
  await view.screenshot({path:path.join(out,mark.name+'.png')})
  if(mark.name==='fazenda-gurgel'){
   await view.keyboard.press('e')
   await view.waitForTimeout(150)
   await view.screenshot({path:path.join(out,'dialogo-gurgel.png')})
  }
  const report=await view.evaluate(()=>({place:document.querySelector('#place')?.textContent,pin:document.querySelector('#pin')?.getAttribute('cx'),message:document.querySelector('#msg')?.textContent,target:document.querySelector('#target')?.textContent,dialogue:document.querySelector('.rpg-dialog:not([hidden]) h2')?.textContent,stored:(()=>{const s=JSON.parse(localStorage.getItem('valen.adventure.v1')||'null');return s&&{map:s.map,x:s.x,y:s.y,bag:s.bag?.length}})(),canvas:document.querySelector('main canvas')?.getBoundingClientRect().toJSON(),atlas:document.querySelector('#atlas')?.getBoundingClientRect().toJSON()}))
  process.stdout.write(mark.name+' '+JSON.stringify(report)+'\n')
  await view.close()
 }
 if(selected.length&& !selected.includes('interface')){await browser.close();fs.writeFileSync(path.join(out,'errors.json'),JSON.stringify(errors,null,2));return}
 const interfacePage=await ctx.newPage()
 await interfacePage.goto(base,{waitUntil:'domcontentloaded'})
 await interfacePage.waitForSelector('main canvas')
 await interfacePage.keyboard.press('i')
 await interfacePage.waitForTimeout(200)
 await interfacePage.screenshot({path:path.join(out,'interface-inventario.png')})
 await interfacePage.keyboard.press('Escape')
 await interfacePage.keyboard.press('m')
 await interfacePage.waitForTimeout(200)
 await interfacePage.screenshot({path:path.join(out,'mapa-expandido.png')})
 await interfacePage.goto(base+'/forge/',{waitUntil:'domcontentloaded'})
 await interfacePage.waitForSelector('#stage canvas')
 await interfacePage.waitForTimeout(600)
 await interfacePage.screenshot({path:path.join(out,'forge-cena.png')})
 await interfacePage.locator('#gallery').click()
 await interfacePage.waitForTimeout(450)
 await interfacePage.screenshot({path:path.join(out,'forge-biblioteca.png')})
 await browser.close()
 fs.writeFileSync(path.join(out,'errors.json'),JSON.stringify(errors,null,2))
 process.stdout.write('browser-errors '+JSON.stringify(errors)+'\n')
}
inspect().catch(e=>{process.stderr.write(String(e.stack||e)+'\n');process.exitCode=1})
