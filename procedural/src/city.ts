export const size=80, gateX=40,wall=9,exit={x:40,y:1,target:'fazenda-gurgel'}
export const district=(x:number,y:number)=>y<10?'Ponte do Norte':Math.abs(x-40)<6&&Math.abs(y-42)<6?'Praça da Coroa':x<32?'Militar':y>49?'Administrativo':x<38?'Militar':x>44?'Comercial':'Avenida Real'
export type Site={kind:string,x:number,y:number,scale:number,seed:number}
export const sites:Site[]=[]
function place(kind:string,x:number,y:number,scale=1,seed=0){sites.push({kind,x,y,scale,seed})}
const charter:[string,string,string,number,number,string][]=[
 ['Academia de Armas','Mestre de Habilidades','keep',22,33,'Aqui treinamos a precisão antes da força.'],
 ['Defesa Nacional','Capitã da Guarda','tower',29,41,'Das muralhas vigiamos as rotas do reino.'],
 ['Hall da Legião','Arauto das Legiões','hall',17,45,'Os estandartes recordam as legiões de Valen.'],
 ['Entreposto','Intendente','warehouse',15,54,'Todo comboio passa por este pátio.'],
 ['Administração de Alianças','Emissária','hall',25,53,'Recebemos aqui as delegações aliadas.'],
 ['Administração Interna','Senescal','keep',17,64,'Os assuntos internos passam por este salão.'],
 ['Finanças','Tesoureira','hall',49,17,'Aqui se guardam os livros do tesouro.'],
 ['Ferraria','Ferreiro','forge',65,19,'Ouça o fole. O aço já está rubro.'],
 ['Armas','Armeira','arms',51,27,'Escolha o equilíbrio antes do ornamento.'],
 ['Defesas','Coureiro','defense',61,29,'Estas peças protegem os viajantes da estrada.'],
 ['Loja de Artigos','Boticária','shop',69,34,'Ervas e provisões chegam pela ponte.'],
 ['Banco de Valen','Banqueiro','bank',56,39,'Os cofres de Burgo ficam atrás destas portas.'],
 ['Loja de Companheiros','Tratadora','shop',67,43,'Descanso e alimento para os companheiros de viagem.'],
 ['Central de Companheiros','Cuidadora','lodge',48,37,'Aqui acolhemos os companheiros dos viajantes.'],
 ['Mercado de Consignação','Pregoeiro','market',56,46,'A praça reúne mercadores de toda a nação.'],
 ['Congresso','Chanceler','congress',40,65,'Sob esta cúpula reúne-se o conselho da nação.'],
 ['Registro de Cidadania','Escrivã','registry',42,53,'Estes arquivos preservam os nomes dos cidadãos.'],
 ['Portal Dimensional','Guardiã do Portal','portal',20,18,'O portal está indisponível.']]
export const services=charter.map(([service,name,kind,x,y,dialog],id)=>{const scale=kind==='congress'?2.2:1.45;place(kind,x,y,scale,id);return {id:'burgo-'+id,service,name,x:x+1.8,y:y+1.8,district:district(x,y),recipe:id,dialog}})
for(let i=9;i<=73;i+=2){for(const a of [9,73]){if(a!==9||Math.abs(i-40)>3)place('wallX',i,a);if(i>9&&i<73)place('wallY',a,i)}}
for(const x of [9,73])for(const y of [9,25,41,57,73])place('tower',x,y,1.35)
for(const x of [36,44])place('tower',x,9,1.55)
for(let y=1;y<9;y+=2)for(const x of [37,43])place('rail',x,y)
place('fountain',40,42,2.1)
for(const [x,y] of [[37,59],[43,59],[37,62],[43,62]]){place('bench',x,y);place('tree',x-1,y,1,(x+y)%6)}
for(const [x,y] of [[14,52],[16,56],[65,22],[66,39],[55,48]])place('freight',x,y)
for(const [x,y] of [[38,10],[42,10],[38,3],[42,3],[37,50],[43,50]])place('banner',x,y)

for(const x of [36,44])for(const y of [38,46]){place('tree',x,y,1,Math.floor(y+x)%6);place('bench',x+1,y);place('banner',x,y+1)}
for(let x=15;x<72;x+=7)for(let y=15;y<71;y+=7){if(Math.abs(x-40)<5||Math.abs(y-42)<3||sites.some(s=>Math.hypot(s.x-x,s.y-y)<5))continue;place(y>50?'town-court':x<38?'barracks':(x+y)%3===0?'workshop':'lodge',x,y,1.15,(x+y)%8)}
for(const [x,y] of [[25,34],[26,34],[27,34]])place('dummy',x,y)
for(const [x,y] of [[52,46],[60,46],[61,48],[64,38]])place('market',x,y,1,(x+y)%6)
for(const [x,y] of [[33,36],[46,45],[32,47],[47,32],[21,40],[18,36],[34,57],[46,58],[52,24],[64,36],[37,15],[44,18]]){place('tree',x,y,1.05,(x+y)%13);place('bench',x+1,y)}
for(const [x,y,k] of [[33,39,'lodge'],[47,46,'shop'],[34,49,'hall'],[35,34,'warehouse'],[45,33,'market'],[51,42,'market']] as const)place(k,x,y,1.18,(x+y)%7)
export function surface(x:number,y:number){if(y<wall&&Math.abs(x-gateX)<=2&&y>=1)return 'bridge';if(x<9||x>73||y<9||y>73)return 'water';const r=Math.hypot(x-40,y-42);if(r<5.8)return r>4.5&&r<5.5||r<2.6?'border':'marble';if((Math.abs(x-40)>3&&Math.abs(x-40)<7&&Math.abs(y-42)>2&&Math.abs(y-42)<6)||(y>56&&y<65&&Math.abs(x-40)>3&&Math.abs(x-40)<8))return 'garden';if(Math.abs(x-40)<3||Math.abs(y-42)<2||Math.abs(x-23-1.8*Math.sin(y*.15))<1.6||Math.abs(y-33-2.4*Math.sin(x*.16))<1.6||Math.abs(x-58-2*Math.cos(y*.13))<1.8||Math.abs(y-59-1.7*Math.sin(x*.14))<1.6)return 'street';const verge=1.2*Math.sin(x*.39)+.85*Math.cos(y*.52);const planted=Math.sin(x*.22+y*.09)+Math.cos(y*.28-x*.07)+verge*.32;return planted>.08?'garden':'court'}
export function pass(x:number,y:number){if(y<1||x<9||x>73||y>73||surface(Math.round(x),Math.round(y))==='water')return false;return !sites.some(s=>Math.abs(x-s.x)<(s.kind.startsWith('wall')?1.05:.74*s.scale)&&Math.abs(y-s.y)<(s.kind.startsWith('wall')?1.05:.74*s.scale))}
