// Mantener el modo de texto si no llegó a descargar el módulo de audio.
const radio=window.imperiumRadio || {
  stop(){}, speak(){}, effect(){}, action(){}, reports:()=>false, canSpeak:()=>false
}
if(!window.imperiumRadio)$('#quick .reader').hidden=true
if(!window.imperiumRadio)$('#audioButton').onclick=()=>modal('<h2>Audio no disponible</h2><p>Volvé a abrir Imperium con conexión para descargar el audio. Podés seguir jugando con los mensajes en pantalla.</p>')
let s=null,mode=0,playing=false,tab=0,sel=1,timer,zoom=false
// Una clave por mundo. La clave de la versión 1.2 se conserva como respaldo.
const slotKey=i=>'imperium.campaign.'+i
const lastWorld='imperium.selectedWorld'
const slots=modes.map(()=>null)
const versions=modes.map(()=>null)
const pendingWrites=new Set()
let storageWarning=false
function warnStorage(){
  storageWarning=true
  $('#status').textContent='Guardado solo en esta sesión'
}
function parseSlot(raw){
  if(!raw)return null
  try{
    const value=JSON.parse(raw)
    if(Number.isInteger(value?.mode)&&modes[value.mode]&&value.zones?.length===15)return prepareGame(value)
  }catch{}
  return null
}
function refreshSlot(i){
  if(pendingWrites.has(i))return false
  try{
    const raw=vault.getItem(slotKey(i))
    if(raw===versions[i])return false
    const game=parseSlot(raw)
    if(raw&&game?.mode!==i){warnStorage();return false}
    versions[i]=raw
    slots[i]=game
    return true
  }catch{warnStorage();return false}
}
function writeSlot(game){
  const i=game.mode
  slots[i]=game
  try{
    const raw=JSON.stringify(game)
    vault.setItem(slotKey(i),raw)
    versions[i]=raw
    pendingWrites.delete(i)
  }catch{
    pendingWrites.add(i)
    warnStorage()
  }
}
function rememberWorld(){
  try{vault.setItem(lastWorld,String(mode))}catch{}
}
function loadSlots(){
  modes.forEach((_,i)=>refreshSlot(i))
  try{
    const old=parseSlot(vault.getItem(key))
    if(old&&!slots[old.mode]&&vault.getItem(slotKey(old.mode))===null)writeSlot(old)
    const last=vault.getItem(lastWorld)
    const first=slots.findIndex(Boolean)
    mode=last!==null&&modes[Number(last)]?Number(last):old?.mode??Math.max(0,first)
  }catch{warnStorage()}
}
const held=game=>game.zones.filter(z=>z.owner===1).length
readAwards()
loadSlots()
slots.filter(Boolean).forEach(g=>unlock(g,false))
function save(){
  if(!s)return
  if(refreshSlot(s.mode)){
    queueMicrotask(()=>changedElsewhere(s?.mode))
    return
  }
  s.focus=sel
  writeSlot(s)
  unlock(s)
}
function changedElsewhere(i){
  if(!Number.isInteger(i)||mode!==i)return
  playing=false
  s=null
  document.querySelectorAll('dialog[open]').forEach(el=>el.close())
  home()
  toast('La campaña cambió en otra ventana. Abrila de nuevo para ver el último guardado.')
}
window.addEventListener('storage',event=>{
  if(event.key===vault.path(awardsKey)){readAwards();return}
  for(let i=0;i<modes.length;i++){
    if((event.key===vault.path(slotKey(i))||event.key===null)&&refreshSlot(i)){
      if(playing&&s?.mode===i){changedElsewhere(i);return}
      if(!playing){
        if(mode===i&&dialog.open)dialog.close()
        home()
      }
    }
  }
})
// La dificultad de una campaña se guarda junto con su progreso.

let newLevel=slots[mode]?.level??1
function levelInfo(level){
  const r=levels[level]
  return r.unit+' monedas por soldado · Hábitat desde '+fmt(propertyCost(0,r))+' monedas. La IA desarrolla su economía y puede reclutar hasta '+fmt(r.base)+' soldados de base por turno. La dificultad queda fija.'
}
function levelButtons(selected,handler){
  return '<div class="levels" role="group" aria-label="Dificultad">'+levels.map((l,i)=>
    '<button aria-pressed="'+(i===selected)+'" onclick="'+handler+'('+i+')">'+l.name+'</button>'
  ).join('')+'</div>'
}
function chooseLevel(index){
  if(playing||mode===3||!levels[index])return
  newLevel=index
  $('#newLevels').innerHTML=levelButtons(index,'chooseLevel')
  $('#description').textContent=levelInfo(index)
  $('#newLevels button[aria-pressed="true"]').focus({preventScroll:true})
}

// Los refuerzos responden al mayor ejército reunido en la campaña.
// Reponer bajas o volver del trabajo no genera refuerzos adicionales.
function mobilization(total){
  const previous=Math.max(200,s.peak||0)
  const next=Math.max(previous,total)
  const delta=pct=>Math.floor((next-200)*pct/100)-Math.floor((previous-200)*pct/100)
  return [delta(rules().localShare),0,delta(rules().aiShare)]
}
function mobilize(){
  const additions=mobilization(s.total)
  for(const z of s.zones)if(z.owner!==1)z.d+=additions[z.owner]
  s.peak=Math.max(s.peak||0,s.total,200)
}
function prepareCampaign(){
  if(!levels[s.level])s.level=1
  if(!s.end)mobilize()
}
function casualties(attackers,defending){
  const losses=Math.min(attackers,defending)
  return {attackers:attackers-losses,defending:defending-losses,losses}
}
function keepInArms(remaining){
  s.total=s.workers+remaining
}
function toast(msg){$('#notice').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',4200)}
dialog.addEventListener('close',()=>{if(!dialog.open)dialog.replaceChildren()})
function modal(body,closeLabel="Cerrar"){
const reader=radio.read?'<button class="reader" type="button" aria-label="Leer en voz alta">Leer</button>':''
dialog.innerHTML=reader+body+'<button style="width:100%;margin-top:10px" onclick="dialog.close()">'+closeLabel+'</button>';const h=dialog.querySelector('h2')
if(h){h.id='dialogTitle';dialog.setAttribute('aria-labelledby',h.id)}
dialog.showModal();dialog.scrollTop=0}
function help(){
  modal('<small>Manual de campaña</small><h2>Conquista orbital</h2>'+
    '<p>Tenés cuatro guardados. Tierra, Países ficticios y Mundo aleatorio te dejan elegir una dificultad al empezar. En Odisea cambia automáticamente.</p>'+
    '<h3>Odisea · 40 mundos</h3>'+routeRibbon(-1)+
    '<p>Partís de la Tierra. Después de Nerea y Asteria hay 37 mundos de fronteras aleatorias. Leé la historia de cada sector y tus cartas de viaje en "Bitácora". En "Audio" activá las voces y usá "Leer" para escuchar la pantalla.</p>'+
    '<h3>Dos formas de ganar</h3><p>Conquistá los 15 sectores o declará la victoria económica desde "Objetivos". Las metas de sectores, contratos mejorados, renta local y reservas se muestran en cada mundo. En Odisea aumentan con la etapa y se tiene en cuenta el ingreso al llegar. Resolvé cualquier ataque pendiente antes de declarar la victoria.</p>'+
    '<p>Una vez que ganaste podés seguir jugando, incluso en el último mundo. Si quedan enemigos, todavía pueden atacar. Tu última base queda protegida después de la victoria. Antes de ganar, perderla termina la campaña.</p>'+
    '<h3>El viaje</h3><p>Ahorrá para el transbordador. "Objetivos" muestra el precio. Tras la victoria podés comprarlo desde el resultado y despegar cuando quieras. Cada viaje requiere uno nuevo. Viajás con tus recursos y en cada cruce una carta modifica tu saldo, tus tropas o la defensa rival. El efecto se aplica una sola vez.</p>'+
    '<p>Las colonias anteriores siguen produciendo con sus propias tarifas. Administralas desde "Propiedades". Podés ver los mapas anteriores en "Estadísticas".</p>'+
    '<h3>Batallas</h3><p>Celeste indica tu dominio, gris un territorio independiente y rojo la IA. Elegí un sector vecino y tocá "Atacar". Si se rinden, sus tropas se suman a las tuyas. Si luchan, ambos pierden tantos soldados como tenga el menor. Con 200 contra 50 quedan 150.</p>'+
    '<p>La IA avanza al resolver un ataque o al pasar turno. Puede invadir incluso en inferioridad. Antes de defender podés reclutar o retirar trabajadores. Si perdés un sector también perdés sus propiedades. Los rivales se refuerzan al superar tu máximo de tropas por encima de 200.</p>'+
    '<h3>Producción</h3><p>Tu base, tus territorios, los trabajadores y los alquileres generan monedas. Los trabajadores no combaten. Cada sector tiene tres terrenos iniciales; comprá terrenos adicionales con un costo progresivo. Los edificios admiten hasta tres niveles. En Propiedades podés revisar una mejora al máximo o un presupuesto para toda la campaña. Construí una planta solar y luego viviendas, bancos, industrias o academias. Las academias forman soldados automáticamente sin pagar cursos; las instalaciones con déficit se detienen. En Propiedades podés pausarlas y priorizarlas. La base y el trabajo no necesitan energía. Al vender recuperás el 80 % de lo invertido. Los precios, las rentas y las defensas aumentan con el recorrido.</p>'+
    '<p>La producción continúa con el juego cerrado. La IA espera tu turno. Desde "Ajustes" guardá una copia antes de borrar datos o cambiar de teléfono.</p>')
}

function globe(){
const c=$('canvas'),ctx=c.getContext('2d'),m=document.createElement('canvas');m.width=1080;m.height=540
let a=m.getContext('2d');a.fillStyle='white';a.fill(new Path2D(land));let data=a.getImageData(0,0,1080,540).data
ctx.translate(350,350);ctx.shadowBlur=55;ctx.shadowColor='#379afc';ctx.beginPath();ctx.arc(0,0,262,0,7);ctx.fillStyle='#081930';ctx.fill();ctx.shadowBlur=0
for(let j=-88;j<90;j+=1.35)for(let i=-89;i<90;i+=1.35){
let r=Math.PI/180,x=Math.sin(i*r)*Math.cos(j*r),y=Math.sin(j*r),z=Math.cos(i*r)*Math.cos(j*r),l=Math.floor((i-38+180)*3),h=Math.floor((85+j)*3)
let solid=mode?Math.sin(i*.12+mode*4)+Math.cos(j*.14)+Math.sin(j*.07+i*.05)+.38*Math.sin(i*.43+j*.31)>.45:data[(h*1080+l)*4+3]>80
ctx.fillStyle=solid?mode===1?'#ac9aff':mode===3?'#ffdb83':mode?'#ffbd75':'#64f3df':'#3683da';ctx.globalAlpha=(solid?.95:.35)*(.62+.38*z);ctx.fillRect(x*260,y*260,solid?4:2,solid?4:2)}
ctx.globalAlpha=1
for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(0,0,k===2?365:265+k*24,k===2?110:265+k*24,-.45,0,7);ctx.strokeStyle=['#7ceaff','#4674a7','#a7bfff'][k];ctx.lineWidth=k===1?1:2;ctx.stroke()}
for(let t of [0,2.85,4.1]){ctx.save();ctx.rotate(-.45);ctx.beginPath();ctx.arc(365*Math.cos(t),110*Math.sin(t),7,0,7);ctx.fillStyle='white';ctx.fill();ctx.restore()}}
const difficulty=game=>rules(game).name
function slotStatus(game){
  if(!game)return 'Sin iniciar'
  if(game.abandoned)return 'Abandonada'
  if(game.invasion)return 'En defensa'
  if(victory(game))return game.shuttle?'Listo para viajar':'Victoria'
  if(game.end)return 'Derrota'
  return 'En curso'
}
function card(name,i){
  const game=slots[i]
  const details=game?difficulty(game)+' · '+(i===3?planet(game)+' '+stage(game)+'/'+limit(game)+' · ':'')+held(game)+'/15 sectores'+(i===3?'':' · '+game.moves+(game.moves===1?' turno':' turnos')):
    ['Mapamundi con regiones reales','Fronteras fijas de Nerea','Un mapa nuevo en cada campaña','40 mundos · Dificultad progresiva'][i]
  return '<button class="choice '+(mode===i?'on':'')+'" data-world="'+i+'" aria-pressed="'+(mode===i)+'" onclick="chooseWorld('+i+')">'+
    '<i aria-hidden="true">'+['◎','◈','⚄','✧'][i]+'</i><span>'+name+'<small>'+details+'</small></span>'+
    '<em class="'+(!game?'empty':game.abandoned?'lost':victory(game)?'won':!game.end?'active':'lost')+'">'+slotStatus(game)+'</em></button>'
}

function difficultyPicker(){
  if(mode===3)return routeRibbon(0)+'<p id="description">Una sola expedición. Cada diez mundos sube la dificultad. Para viajar necesitás ganar y comprar un transbordador.</p>'
  return '<small>Dificultad de la nueva campaña</small><div id="newLevels">'+levelButtons(newLevel,'chooseLevel')+'</div><p id="description">'+levelInfo(newLevel)+'</p>'
}
function chooseWorld(i){
  if(playing||!modes[i])return
  mode=i
  newLevel=slots[i]?.level??1
  rememberWorld()
  home()
}
function home(){
  radio.stop()
  radio.setGame?.(false)
  if(playing&&s){
    mode=s.mode
    if(produces(s)){settle();save()}
    newLevel=s.level
    window.scrollTo(0,0)
  }
  s=null
  playing=false
  $('#notice').textContent=''
  $('#menu').hidden=true
  document.body.classList.remove('playing')
  modes.forEach((_,i)=>refreshSlot(i))
  const game=slots[mode]
  const actions=game?.abandoned?
    '<p>Campaña abandonada. Su último guardado se conserva hasta iniciar otra campaña de este tipo.</p>'+difficultyPicker()+'<button class="primary" id="newWorld" onclick="start()">Nueva campaña · '+modes[mode]+'</button>':
    game?
    '<button class="primary" id="continueWorld" onclick="resume()">'+(game.outcome==='defeat'?'Ver resultado':'Continuar')+' · '+modes[mode]+'</button>'+
    '<button class="restart" id="newWorld" onclick="start()">Nueva campaña en '+modes[mode]+'</button><button class="wide sale" id="abandonWorld" onclick="abandonCampaign()">Abandonar campaña</button>':
    difficultyPicker()+'<button class="primary" id="newWorld" onclick="start()">Nueva campaña · '+modes[mode]+'</button>'
  main.innerHTML='<section id="home"><canvas aria-hidden="true" width="700" height="700"></canvas><div>'+
    '<small>Año 2486　 /　 Individual contra IA</small><h1>Elegí tu campaña</h1>'+
    '<p>Cada campaña tiene su propio guardado.</p><button id="openDuel">⚔ Duelo de imperios <small>En línea ›</small></button>'+
    modes.map(card).join('')+'<div class="worldActions">'+actions+'</div></div></section>'
  globe()
}
function abandonCampaign(){
  if(dialog.open)return
  const selected=playing?s.mode:mode,game=playing?s:slots[selected]
  if(!game||game.abandoned)return
  modal('<small>'+modes[selected]+' · '+slotStatus(game)+'</small><h2>¿Abandonar esta campaña?</h2><p>Dejarás de jugarla y su producción se detendrá. El último guardado y los logros se conservarán hasta que empieces una nueva campaña de este tipo. Las demás campañas no cambian.</p><p>No es lo mismo que volver al menú: abandonar no se puede deshacer desde la partida.</p><button class="primary sale" id="confirmAbandonWorld">Abandonar campaña</button>','Cancelar')
  dialog.lastElementChild.focus()
  $('#confirmAbandonWorld').onclick=()=>{
    if(!dialog.open||(playing?s!==game:mode!==selected||slots[selected]!==game))return
    if(refreshSlot(selected)){changedElsewhere(selected);return}
    if(playing&&produces(game))settle()
    game.abandoned=Math.max(1,Date.now())
    writeSlot(game)
    dialog.close();s=null;playing=false;home()
    toast('Campaña abandonada. Se conservan tus logros y las demás campañas.')
  }
}
function start(){
  if(playing||dialog.open)return
  if(refreshSlot(mode)){home();return}
  const game=slots[mode]
  if(!game){fresh();return}
  if(!game.abandoned)newLevel=game.level??1
  const selected=mode
  const detail=slotStatus(game)+' · '+held(game)+'/15 sectores · '+difficulty(game)
  modal('<small>'+detail+'</small><h2>¿Reemplazar la campaña de '+modes[selected]+'?</h2>'+
    '<p>Se perderá '+(game.outcome==='defeat'?'el resultado':'el progreso')+' de esta campaña. Las otras tres se conservan.</p>'+
    difficultyPicker()+'<button class="primary" id="confirmNew">Reemplazar y jugar</button>')
  const back=dialog.lastElementChild
  back.textContent='Cancelar'
  back.focus()
  $('#confirmNew').onclick=()=>{
    if(!dialog.open||playing||mode!==selected||slots[selected]!==game)return
    if(refreshSlot(selected)){changedElsewhere(selected);return}
    dialog.close()
    fresh()
  }
}
const names='Argentina|Brasil|Andes|México|Canadá|Europa|Magreb|África austral|Oriente|Siberia|India|China|Japón|Oceanía|Indonesia'.split('|')
const points=[[364,361],[419,297],[311,277],[261,189],[228,76],[570,100],[544,191],[611,326],[682,177],[817,69],[774,211],[859,146],[961,149],[940,335],[883,266]]

const count=o=>s.zones.filter(z=>z.owner===o).length,army=()=>s.total-s.workers,near=z=>z.links.some(i=>s.zones[i].owner===1)

function resume(){
  if(playing)return
  refreshSlot(mode)
  s=slots[mode]
  if(!s||s.abandoned){s=null;home();return}
  prepareCampaign()
  playing=true
  tab=0
  zoom=false
  sel=s.zones[s.focus]?s.focus:1
  newLevel=s.level
  rememberWorld()
  $('#menu').hidden=false
  estateIndex=-1;document.body.classList.add('playing')
  category='Todas'
  if(s.mode===3&&s.entryIncome===undefined)s.entryIncome=rate()
  returnToGame()
  if(!playing)return
  draw()
  revealActivity()
  window.scrollTo(0,0)
  radio.setGame?.(!s.end)
}
function cell(z,zones=s.zones){
let p=[[8,8],[1072,8],[1072,478],[8,478]]
for(let b of zones){if(b===z)continue
let f=([x,y])=>(x-(z.x+b.x)/2)*(b.x-z.x)+(y-(z.y+b.y)/2)*(b.y-z.y)
p=p.flatMap((a,i)=>{let c=p[(i+1)%p.length],u=f(a),v=f(c),out=u<=0?[a]:[]
if((u<=0)!=(v<=0))out.push(a.map((n,k)=>n+(c[k]-n)*u/(u-v)));return out})}
return p.map(a=>a.join(',')).join(' ')}
function map(){
let color=['#899dc4','#61ffda','#ff798f'],zz=s.zones
return `<div class="row mapHeader"><div><small>${planet(s)}${s.mode===3?' · '+stage(s)+'/'+limit(s):''}</small><small>${s.worldMoves} ${s.worldMoves===1?'turno':'turnos'}</small></div><b class="lock" aria-label="Dificultad actual">${rules().name}</b>
<button onclick="zoom=!zoom;draw()">${zoom?'Reducir':'Ampliar'}</button></div><div class="map"><svg viewBox="0 0 1080 486" style="${zoom?'min-width:940px':''}"><defs><clipPath id="earth"><path d="${geography(s)?'':land}"/></clipPath></defs><g ${geography(s)?'':'clip-path="url(#earth)"'}>${zz.map((z,i)=>`<polygon data-i="${i}" points="${cell(z)}" fill="${color[z.owner]}" fill-opacity="${i===sel?.78:.38}" stroke="#142342" stroke-width="3"/>`).join('')}</g>
${zz.map((a,i)=>a.links.filter(j=>j>i).map(j=>`<path pointer-events="none" d="M${a.x} ${a.y}L${zz[j].x} ${zz[j].y}" stroke="#d4e6ff99" stroke-width="3" stroke-dasharray="7 6"/>`).join('')).join('')}
${zz.map((z,i)=>`<g data-i="${i}" transform="translate(${z.x} ${z.y})"><circle r="39" fill="transparent"/><circle r="30" fill="#071326" stroke="${i===sel?'white':color[z.owner]}" stroke-width="${i===sel?7:4}"/><text text-anchor="middle" y="9" font-size="${z.owner===1?26:Math.min(26,Math.floor(81/String(z.d).length))}" font-weight="bold" fill="${color[z.owner]}">${z.owner===1?'◆':z.d}</text></g>`).join('')}</svg></div><div class="row"><small>◆ Vos</small><small class="muted">○ Neutral</small><small class="red">○ IA</small></div>`}
function fmt(n){return Math.floor(n).toLocaleString('es-AR')}
function openTab(i){
  $('#notice').textContent=''
  tab=i
  if(i===2)estateIndex=-1
  draw()
}
function missionBar(){
  return '<div class="missionBar"><button onclick="mission()" id="objectives">Objetivos'+(eligible()?' ✓':'')+'</button><button onclick="showStory()" class="journal">Bitácora</button><button onclick="report()">Estadísticas</button><button onclick="showAwards()">Logros</button></div>'
}
function victoryBar(){
  if(!victory(s))return ''
  const label=transit(s)?(s.shuttle?'Despegar':'Ver viaje'):'Resultado'
  return '<div class="victoryBar"><b>✦ '+ending(s)+'</b><button id="showResult" onclick="showResult()" '+(s.invasion?'disabled':'')+'>'+label+' →</button></div>'
}
function resultPanel(){
  const won=victory(s),next=transit(s)
  const details=s.moves+(s.moves===1?' turno':' turnos')+' · '+revenue().sectors+' sectores · '+soldiers(s.total)
  const text=won?(s.outcome==='economic'?'Alcanzaste las metas de ingresos y reservas de '+planet(s)+'.':'Conquistaste los 15 sectores de '+planet(s)+'.'+(s.dual?' Ya habías ganado por la vía económica.':'')):'Perdiste tu último territorio en '+planet(s)+'.'
  const caption=won&&s.mode===3&&!next?'¡Odisea completada!':'¡'+ending(s)+'!'
  return '<section role="status" class="result '+(won?'win':'loss')+'"><div class="row"><small>'+stageText(s)+' · '+difficulty(s)+'</small><b>'+held(s)+'/15</b></div>'+
    (won?'<div class="victoryStar" aria-hidden="true">✦</div>':'')+'<h1>'+caption+'</h1><p>'+text+
    (won&&!next&&s.mode===3?' Ganaste los 40 mundos.</p><p>'+epilogue:'')+'</p><div class="summary">'+details+'</div>'+
    (won?'<button id="keepPlaying" class="wide '+(next?'':'primary')+'" onclick="keepPlaying()">Seguir jugando en '+planet(s)+'</button>':'')+
    launchPanel()+'</section>'+
    '<div class="missionBar"><button onclick="showStory()">Bitácora</button><button onclick="report()">Estadísticas</button><button onclick="showAwards()">Logros</button></div>'+
    '<div class="finalMap">'+map()+'</div><section class="box report"><small>Últimos informes</small>'+s.log.map(line=>'<article>'+line+'</article>').join('')+
    '<button class="primary" onclick="home()">Volver a mis campañas</button></section>'
}

function fitStats(){
  const stats=$('.stats')
  if(stats)stats.classList.toggle('largeTotals',[...stats.querySelectorAll('b')].some(el=>el.textContent.length>8))
}
function draw(){
let z=s.zones[sel],a=army(),old=$('.map')?.scrollLeft||0
main.innerHTML=`<div class="stats">${[['Monedas',fmt(s.money)],['Por min',produces(s)?'+'+fmt(rate()):'—'],['En armas',fmt(a)],['Dominio',count(1)+'/15']].map(([n,v])=>`<div><small>${n}</small><b>${v}</b></div>`).join('')}</div>${powerStatus(powerTotals())}${activityView()}${s.end?resultPanel():`
${victoryBar()}
${tab===0?map():''}
<nav>${['Mapa','Ejército','Propiedades'].map((n,i)=>`<button class="${tab===i?'on':''}" onclick="openTab(${i})"><span aria-hidden="true">${["🌐","⚔️","🏙️"][i]}</span> ${n}</button>`).join('')}</nav>
${missionBar()}
${s.invasion?threat():''}
<section class="box" id="panel">${tab===0?`<div class="row"><small>${['Independiente','Tu territorio','Custodia · IA'][z.owner]}</small><select aria-label="Sector" onchange="sel=+this.value;draw()">${s.zones.map((q,i)=>`<option value="${i}" ${i===sel?'selected':''}>${q.name} · ${q.owner===1?'◆':q.d}</option>`).join('')}</select></div>
${z.owner===1?`<h2>${z.name}</h2><p>${z.props.length} de ${ImperiumPower.plots(z)} terrenos ocupados</p><button class="primary" onclick="openTab(2)">Gestionar propiedades</button>`:`<h2>${fmt(a)} contra ${fmt(z.d)}</h2><p>${s.invasion?'Resolvé primero la defensa pendiente.':!near(z)?'Conquistá primero un sector conectado por una ruta.':forecast(a,z.d)}</p><button class="primary" ${!a||!near(z)||s.invasion?'disabled':''} onclick="attack()">${z.d?"Atacar":"Ocupar"} ${z.name}</button>`}
<div class="localNote"><div class="row"><small>Historia de ${z.name}</small><button class="storyButton" onclick="showStory()">Bitácora</button></div><p>${sectorStory(s,sel)}</p></div>
${count(2)&&!s.invasion?'<button class="wide" id="waitTurn" onclick="waitTurn()">Pasar turno · Dejar avanzar a la IA</button>':''}
<p>Últimos informes</p>${s.log.map(l=>'<article>'+l+'</article>').join('')}`:tab===1?troops():estate()}</section>`}<button class="wide sale" onclick="abandonCampaign()">Abandonar campaña</button>`
fitStats()
if(s.end)radio.setGame?.(false)
updateFunding()
if($('#units')){updatePrice();checkAmount()}
if($('.map')){let m=$('.map');m.scrollLeft=old;let x=s.zones[sel].x*m.firstChild.getBoundingClientRect().width/1080;if(x<old+20||x>old+m.clientWidth-20)m.scrollLeft=x-m.clientWidth/2}
}
main.addEventListener('click',e=>{let t=e.target.closest('[data-i]');if(t){sel=+t.dataset.i;draw()}})
let estateIndex=-1,estateSector=0
function estateWorld(){return estateIndex===-1?s:s.past[estateIndex]}
function estateZone(){return estateWorld().zones[estateIndex===-1?sel:estateSector]}
function chooseEstate(index){
  estateIndex=index;estateSector=0;draw()
}
function powerStatus(n){
  return '<section class="powerStatus" aria-label="Balance energético"><b>⚡ '+fmt(n.supply)+' disponibles · '+fmt(n.used)+' / '+fmt(n.requested)+' requeridas</b><span>Balance '+(n.balance>=0?'+':'')+fmt(n.balance)+' · '+fmt(n.soldiers)+' soldados/min'+(n.inactive?' · ⚠ '+n.inactive+' instalaciones sin energía':'')+'</span></section>'
}
function propertyDescription(p,w=estateWorld()){
  return ImperiumPower.describe(p,b=>rentIncome(b,rules(w)),stage(w))
}
function propertyRow(p,i){
  const w=estateWorld(),r=rules(w),net=powerGrid(w),P=ImperiumPower
  const state=p.paused?'Suspendida':net.offline.has(p)?(p.rent?'Alquilada · sin energía':'Sin energía'):net.online.has(p)?(p.rent?'Alquilada · operativa':'Operativa'):p.kind===academy?'Formación desactivada':'Disponible'
  return '<article class="owned"><div class="row"><h3>'+icon(p.kind)+props[p.kind][0]+' · Nivel '+p.level+'</h3><b>'+state+'</b></div><p>'+propertyDescription(p,w)+'</p>'+
    (p.legacyPower?'<small>Autonomía de transición: '+p.legacyPower+' ⚡ solo para esta propiedad.</small>':'')+
    '<div class="propertyButtons">'+(P.isLease(p.kind)?'<button onclick="rent('+i+')">'+(p.rent?'Finalizar alquiler':'Alquilar')+'</button>':'')+
    '<button onclick="powerControl('+i+',false)">'+(p.paused?'Reactivar':'Suspender')+'</button>'+
    (!P.isGenerator(p.kind)?'<button onclick="powerControl('+i+',true)">Prioridad: '+(['Alta','Normal','Baja'][p.priority??1])+'</button>':'')+
    '<button class="sale" onclick="offerSale('+i+')">Vender · '+fmt(resale(p))+'</button></div>'+
    (p.level<3?'<button class="upgrade" onclick="confirmProperty('+i+',true)">Mejorar · '+fmt(upgradePrice(p,r))+' monedas <span>'+propertyDescription({...p,level:p.level+1},w)+'</span></button><button class="wide maxOne" onclick="preview('+i+')">Mejorar al máximo posible</button>':'<p>Nivel máximo alcanzado</p>')+'</article>'
}
function powerControl(i,priority){
  const z=estateZone(),p=z.props[i]
  if(!playing||s.end||z.owner!==1||!p)return
  settle()
  if(priority)p.priority=((p.priority??1)+1)%3
  else p.paused=!p.paused
  sync()
}
function confirmProperty(i,improve=false){
  if(!playing||s.end||dialog.open)return
  const w=estateWorld(),z=estateZone(),original=improve?z.props[i]:null
  if(z.owner!==1||(improve?!original||original.level>=3:z.props.length>=ImperiumPower.plots(z)))return
  const b=improve?{...original,level:original.level+1}:{kind:i,level:1,rent:ImperiumPower.isLease(i)}
  const cost=improve?upgradePrice(original,rules(w)):propertyCost(i,rules(w))
  const before=powerGrid(w),after=ImperiumPower.grid(improve?holdings(w).map(x=>x===original?b:x):[...holdings(w),b],x=>rentIncome(x,rules(w)),s.autoTraining!==false,stage(w),w.starterPower||0)
  modal('<h2>'+(improve?'Mejorar ':'Construir ')+props[b.kind][0]+'</h2><p>'+propertyDescription(b,w)+'</p>'+pairs([['Costo',cost],['Saldo restante',s.money-cost],['Balance eléctrico actual',before.balance],['Balance si funciona',after.balance]])+
    (after.inactive>0?'<p>⚠ Algunas instalaciones pueden quedar sin energía.</p>':'')+'<button class="primary" id="confirmProperty">Confirmar</button>')
  $('#confirmProperty').onclick=()=>{if(estateWorld()!==w||estateZone()!==z||(improve&&z.props[i]!==original))return;dialog.close();if(improve)upgrade(i);else buy(i)}
}
function confirmExpansion(){
  if(!playing||s.end||dialog.open)return
  const g=s,w=estateWorld(),z=estateZone(),P=ImperiumPower
  const capacity=P.plots(z),price=P.plotPrice(z,propertyCost(1,rules(w)))
  if(z.owner!==1||capacity>=P.MAX_PLOTS||P.extraPlots([s,...s.past])>=P.MAX_EXTRA_PLOTS)return
  modal('<small>Ampliación · '+z.name+'</small><h2>Comprar un terreno adicional</h2>'+pairs([['Terrenos actuales',capacity],['Después de ampliar',capacity+1],['Costo',price],['Saldo restante',Math.floor(s.money)-price]])+'<p>El terreno queda disponible para otra propiedad. Comprar el terreno no incluye construir el edificio.</p><button id="confirmExpansion" class="primary" '+(s.money<price?'disabled':'')+'>Confirmar · '+fmt(price)+' monedas</button>')
  $('#confirmExpansion').onclick=()=>{
    if(!playing||s!==g||s.end||estateWorld()!==w||estateZone()!==z||z.owner!==1||P.plots(z)!==capacity)return
    if(refreshSlot(mode))return changedElsewhere(mode)
    if(P.extraPlots([s,...s.past])>=P.MAX_EXTRA_PLOTS||!spend(price))return
    dialog.close();z.plots=capacity+1;s.stats.onBuildings+=price
    log('Ampliación de '+z.name+' · '+z.plots+' terrenos por '+fmt(price)+' monedas.')
    sync();announce('buy','Terreno adicional adquirido en '+z.name+'.')
  }
}
// El mismo diálogo de venta en todas las modalidades. Cancelar es la acción inicial.
function saleWarning(p,r,powered,period){
  const P=ImperiumPower
  if(powered&&P.isGenerator(p.kind))return 'Perderás '+fmt(P.output(p))+' unidades de capacidad instalada; otras instalaciones podrían quedar sin energía.'
  if(powered&&p.kind===17)return 'La academia dejará de formar soldados. Los efectivos ya formados se conservan.'
  if(powered&&p.kind===21)return 'Perderás el beneficio de investigación de esta instalación.'
  if(p.rent)return 'Finalizará el alquiler de esta propiedad y su ingreso de '+fmt(rentIncome(p,r))+' monedas '+period+'.'
  if(powered&&P.isEconomic(p.kind)&&!P.isLease(p.kind))return 'Dejarás de recibir la producción económica de esta instalación.'
  return ''
}
function propertySaleDialog(zone,p,warning,confirm){
  if(dialog.open)return
  const price=resale(p)
  modal('<small>Venta · '+zone+'</small><h2>¿Vender '+props[p.kind][0]+'?</h2><p>Nivel '+p.level+' · Recibirás <b>'+fmt(price)+' monedas</b> (80 % de la inversión). Liberarás un terreno, pero perderás el edificio y sus mejoras.</p>'+(warning?'<p>'+warning+'</p>':'')+
    '<button class="primary sale" id="confirmSale">Confirmar venta · '+fmt(price)+' monedas</button>','Cancelar')
  dialog.lastElementChild.focus()
  $('#confirmSale').onclick=confirm
}
function offerSale(i){
  const game=s,w=estateWorld(),z=estateZone(),p=z.props[i]
  if(!p||z.owner!==1||s.end||dialog.open)return
  const price=resale(p),signature=JSON.stringify(p)
  propertySaleDialog(z.name,p,saleWarning(p,rules(w),true,'por minuto'),()=>{
    if(!dialog.open||s!==game||estateWorld()!==w||estateZone()!==z||z.owner!==1||z.props[i]!==p||s.end)return
    if(refreshSlot(mode))return changedElsewhere(mode)
    if(JSON.stringify(p)!==signature){dialog.close();return toast('La propiedad cambió. Revisá la venta nuevamente.')}
    dialog.close()
    settle()
    z.props.splice(i,1)
    s.money+=price;s.stats.sold+=price;s.stats.sales++
    const text='Vendiste '+props[p.kind][0]+' en '+z.name+' por '+fmt(price)+' monedas.'
    log(text);sync();announce('rent',text)
  })
}
function estate(){
  const world=estateWorld()
  if(estateIndex===-1&&s.zones[sel].owner!==1)sel=s.zones.findIndex(z=>z.owner===1)
  if(estateIndex!==-1&&world.zones[estateSector].owner!==1)estateSector=world.zones.findIndex(z=>z.owner===1)
  const z=estateZone()
  const worlds=s.past.length?'<label class="row">Mundo<select id="estateWorld" onchange="chooseEstate(+this.value)"><option value="-1">'+planet(s)+' · Actual</option>'+
    s.past.map((w,i)=>'<option value="'+i+'" '+(estateIndex===i?'selected':'')+'>'+planetNames[i]+' · '+fmt(rentTotal(w))+'/min</option>').join('')+'</select></label>':''
  const options=world.zones.map((q,i)=>q.owner===1?'<option value="'+i+'" '+(z===q?'selected':'')+'>'+q.name+' · '+q.props.length+'/'+ImperiumPower.plots(q)+'</option>':'').join('')
  const r=rules(world)
  const bulk='<div class="bulk"><button onclick="preview(\'world\')">Mejorar todo en '+planet(world)+'</button>'+
    (s.past.length?'<button onclick="preview(\'all\')">Mejorar toda la campaña</button>':'')+'</div>'
  return worlds+'<label class="row">Colonia<select aria-label="Colonia" onchange="if(estateIndex===-1)sel=+this.value;else estateSector=+this.value;draw()">'+options+'</select></label>'+
    '<small>'+planet(world)+' · '+r.name+' · Tarifas locales</small><h2>'+z.props.length+' de '+ImperiumPower.plots(z)+' terrenos</h2><p>Las viviendas y comercios se alquilan; las centrales, fábricas, bancos, centros de investigación y academias funcionan automáticamente. Mejorá hasta el nivel 3. Si vendés, recuperás el 80 % de lo invertido.</p>'+
    powerStatus({...ImperiumPower.summary(powerGrid(world))})+bulk+plotExpansionPanel(z,r,Math.floor(s.money),!s.end,ImperiumPower.extraPlots([s,...s.past])<ImperiumPower.MAX_EXTRA_PLOTS,(label,off)=>'<button class="wide" '+(off?'disabled':'')+' onclick="confirmExpansion()">'+label+'</button>')+z.props.map(propertyRow).join('')+(z.props.length<ImperiumPower.plots(z)?'<h3>Nueva construcción</h3>'+catalog():'')
}
function sync(){
  save();draw()
  if(s.end)window.scrollTo(0,0)
}
function spend(n,atPort=false){
  if(!playing||(s.end&&!atPort)||!Number.isSafeInteger(n)||n<=0)return false
  settle()
  const missing=n-Math.floor(s.money)
  if(missing>0){
    announce('alert',missing===1?'Te falta 1 moneda':'Te faltan '+fmt(missing)+' monedas')
    return false
  }
  s.money-=n
  return true
}
function announce(cue,text){toast(text);radio.action(cue,text)}
function buy(i){
  const z=estateZone(),price=propertyCost(i,rules(estateWorld()))
  if(z.owner!==1||z.props.length>=ImperiumPower.plots(z)||!spend(price))return
  z.props.push({kind:i,rent:false,level:1,invested:price})
  s.stats.onBuildings+=price;s.stats.built++
  sync()
  announce('buy','Construcción terminada en '+z.name+'. '+propertyDescription(z.props.at(-1))+'.')
}
function upgrade(i){
  const z=estateZone(),p=z.props[i]
  if(!p||z.owner!==1||p.level>=3)return
  const cost=upgradePrice(p,rules(estateWorld()))
  if(!spend(cost))return
  p.invested+=cost;p.level++;s.stats.onBuildings+=cost;s.stats.upgraded++
  sync()
  announce('buy',props[p.kind][0]+' de nivel '+p.level+'. '+propertyDescription(p)+'.')
}
function rent(i){
  const z=estateZone(),p=z.props[i]
  if(!p||z.owner!==1||s.end||!ImperiumPower.isLease(p.kind))return
  settle()
  p.rent=!p.rent
  sync()
  const building=props[p.kind][0]
  announce(p.rent?'rent':'release',p.rent?'Alquiler confirmado en '+z.name+'. '+building+' genera '+fmt(rentIncome(p,rules(estateWorld())))+' monedas por minuto.'
    :'Contrato finalizado en '+z.name+'. '+building+' vuelve a estar disponible.')
}
function militaryRoster(armed,workers,reserved=0){
  return '<div class="roster forces"><div>En armas<b>'+fmt(armed)+'</b></div><div>Trabajando<b>'+fmt(workers)+'</b></div>'+(reserved?'<div>En expedición o apoyo<b>'+fmt(reserved)+'</b></div>':'')+'</div>'
}
function troops(){
  return '<small>Movilización</small><h2>'+soldiers(s.total)+'</h2>'+militaryRoster(army(),s.workers)+
    '<p>Tu ejército produce '+fmt(rules().workers*s.workers)+' monedas por minuto.</p>'+
    '<label class="row" for="amount">Cantidad a movilizar<input id="amount" inputmode="numeric" type="text" maxlength="15" value="10" oninput="checkAmount()"></label>'+
    '<div class="propertyButtons"><button id="recall" onclick="transfer(-1)">Retirar</button><button id="assign" onclick="transfer(1)">Asignar</button>'+
    '<button onclick="work(-s.workers)" '+(!s.workers?'disabled':'')+'>Todos en armas</button><button onclick="work(army())" '+(!army()?'disabled':'')+'>Todos a trabajar</button></div>'+
    '<p id="amountHelp" role="status"></p><article>'+recruitment()+'</article><button class="wide" onclick="toggleTraining()">'+(s.autoTraining?'Desactivar':'Activar')+' formación automática</button><article id="training">'+trainingInfo()+'</article>'
}
function amountValue(){
  const str=$('#amount').value.trim()
  return /^\d+$/.test(str)?Number(str):0
}
function checkAmount(){
  const n=amountValue()
  $('#assign').disabled=!n||n>army()
  $('#recall').disabled=!n||n>s.workers
  $('#assign').textContent='Asignar'+(n?' '+fmt(n):'')
  $('#recall').textContent='Retirar'+(n?' '+fmt(n):'')
  $('#amountHelp').textContent=!n?'Ingresá una cantidad entera mayor que cero.':
    'Podés asignar hasta '+fmt(army())+' y retirar hasta '+fmt(s.workers)+'.'
}
function transfer(dir){
  const n=amountValue()
  if(!n)return
  work(dir*n)
  if($('#amount')){$('#amount').value=n;checkAmount()}
}
function work(n){
  if(!Number.isSafeInteger(n)||!n||s.end||n>army()||-n>s.workers)return
  settle()
  s.workers+=n
  sync()
  const unit=soldiers(Math.abs(n))
  announce(n>0?'work':'recall',unit+(n>0?(n===1?' empezó':' empezaron')+' a trabajar.':(n===-1?' volvió':' volvieron')+' a las filas.'))
}

function recruitment(){
  return '<h3>Reclutamiento</h3><p>'+rules().unit+' monedas por soldado</p>'+
    '<div class="recruitRow"><label for="units">Soldados</label><input id="units" type="number" inputmode="numeric" min="1" step="1" value="10" oninput="updatePrice()">'+
    '<button onclick="setUnits(100)">100</button><button onclick="setUnits(500)">500</button><button onclick="setUnits(Math.floor(s.money/rules().unit))">Máx.</button></div>'+
    '<button id="recruitButton" class="primary" onclick="recruitFromInput()">Reclutar</button>'+
    '<p id="mobilization" aria-live="polite"></p>'
}
function recruitFromInput(){
  recruit(Number($('#units').value))
}
function setUnits(n){
  $('#units').value=Math.max(1,n)
  updatePrice()
}
function validUnits(n){
  return Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(n*rules().unit)&&Number.isSafeInteger(n+s.total)
}
function updatePrice(){
  const n=Number($('#units').value),valid=validUnits(n)
  const button=$('#recruitButton')
  button.disabled=!valid
  button.textContent=valid?'Reclutar '+fmt(n)+' · '+fmt(n*rules().unit)+' monedas':'Ingresá una cantidad entera positiva'
  const [local,,enemy]=valid?mobilization(s.total+n):[0,0,0]
  $('#mobilization').textContent=enemy||local?'Con este reclutamiento, cada zona de la IA suma '+fmt(enemy)+' y cada zona independiente suma '+fmt(local)+' soldados.':'Con más de 200 soldados, los rivales se refuerzan cada vez que superás tu máximo anterior.'
}
function recruit(n=10){
  if(!validUnits(n)||s.end||!spend(n*rules().unit))return
  s.stats.onTroops+=n*rules().unit;s.stats.recruits+=n
  s.total+=n
  mobilize()
  sync()
  announce('recruit',soldiers(n)+(n===1?' se sumó':' se sumaron')+' al ejército. Tenés '+soldiers(army())+' en armas.')
}

function log(msg){
 s.journal??=s.log.map(text=>({at:s.last,text}))
 s.journal.unshift({at:Date.now(),text:msg})
 s.journal.length=Math.min(250,s.journal.length)
 s.log.unshift(msg);s.log.length=Math.min(5,s.log.length)
}
const transmission=$('#transmission')
let proposal=null, lines=[]
const soldiers=n=>n===1?'1 soldado':fmt(n)+' soldados'
const defenders=n=>n===1?'1 defensor':fmt(n)+' defensores'
function surrenderChance(z,a){
  if(!z.d)return 100
  // Las guarniciones del rival son más leales que las independientes.
  const limit=rules().odds
  const chance=Math.min(limit,Math.round(limit*(1.25-0.8*z.d/a)))
  return Math.max(1,chance-(z.owner===2?Math.ceil(limit/3):0))
}
function canAttack(z){
  return playing&&!s.end&&!s.invasion&&z&&z.owner!==1&&army()>0&&near(z)
}
function forecast(a,d){
  if(!a)return 'Necesitás soldados en armas para avanzar.'
  if(!d)return 'El sector está desguarnecido. Podés ocuparlo sin bajas.'
  if(a>d)return 'Si luchan, conquistás el sector y te '+(a-d===1?'queda ':'quedan ')+soldiers(a-d)+'.'
  if(a===d)return 'Si luchan, ambos bandos pierden sus tropas y el sector no cambia de manos.'
  return 'Si luchan, perdés tus tropas en armas y '+(d-a===1?'queda ':'quedan ')+defenders(d-a)+'.'
}
function attack(){
  settle()
  const z=s.zones[sel],a=army()
  if(!canAttack(z)||transmission.open||dialog.open)return
  const d=z.d, odds=surrenderChance(z,a)
  proposal={target:sel,turn:s.moves,a,d,odds}
  const offers=[
    'Soldados de '+z.name+', depongan las armas y únanse a nuestro ejército. Nadie tiene que morir hoy.',
    'Atención, '+z.name+'. Todavía podemos evitar la batalla. Ríndanse y marchen con nosotros.',
    'A la guarnición de '+z.name+'. Les ofrecemos un lugar en nuestras filas. ¿Aceptan bajar las armas?'
  ]
  const offer=!d?'Aquí el mando. Solicitamos el paso y la entrega pacífica del sector.'
    :d===1?'Soldado, bajá el arma y sumate a nuestro ejército. Tenés un lugar entre nosotros.'
    :offers[s.moves%offers.length]
  $('#transmissionTitle').textContent=z.name
  $('#targetKind').textContent=z.owner===2?'Custodia · IA':'Independiente'
  $('#yourCount').textContent=fmt(a)
  $('#theirCount').textContent=fmt(d)
  $('#offerText').textContent=offer
  $('#oddsLabel').textContent=d?'Probabilidad de rendición':'Entrega pacífica'
  $('#oddsValue').textContent=odds+' %'
  $('#conditions').textContent=d?(d===1?'Si acepta, se suma 1 soldado sin bajas.':'Si aceptan, se suman '+soldiers(d)+' sin bajas.')+' Si la oferta se rechaza, el combate es inmediato.':'El sector se incorpora sin combate. No hay tropas para reclutar.'
  $('#sendOffer').textContent=d?'Enviar propuesta':'Solicitar la entrega'
  $('#beforeSend').hidden=false
  $('#afterSend').hidden=true
  $('#cancelOffer').hidden=false
  $('#replay').hidden=!radio.canSpeak()
  $('.audioHint').textContent=window.imperiumRadio?'':'Audio no disponible. Podés continuar con los mensajes en pantalla.'
  lines=[['command',offer]]
  transmission.showModal()
  transmission.scrollTop=0
  radio.effect('call')
  radio.speak(lines)
}
function refreshProposal(){
  if(!proposal||!transmission.open||!playing||s.end||proposal.target!==sel||proposal.turn!==s.moves)return
  const z=s.zones[sel],a=army()
  if(!canAttack(z))return
  const d=z.d,odds=surrenderChance(z,a)
  if(proposal.a===a&&proposal.d===d)return
  Object.assign(proposal,{a,d,odds})
  $('#yourCount').textContent=fmt(a)
  $('#theirCount').textContent=fmt(d)
  $('#oddsLabel').textContent=d?'Probabilidad de rendición':'Entrega pacífica'
  $('#oddsValue').textContent=odds+' %'
  $('#conditions').textContent=d?'Si aceptan, se suman '+soldiers(d)+' sin bajas. Si rechazan, el combate es inmediato. Los efectivos se actualizan si llegan refuerzos.':'El sector se incorpora sin combate.'
}
function sendOffer(){
  settle()
  refreshProposal()
  const pending=proposal
  if(!pending||!transmission.open)return
  proposal=null
  const z=s.zones[sel],a=army()
  if(!canAttack(z)||pending.target!==sel||pending.turn!==s.moves||pending.a!==a||pending.d!==z.d){
    transmission.close()
    return
  }
  const d=z.d, accepts=!d||Math.random()*100<pending.odds
  let reply,title,report,math="",rival=""
  settle()
  s.moves++;s.worldMoves++
  if(accepts){
    if(d){s.stats.joined+=d;s.stats.treaties++}
    keepInArms(a+d)
    math=fmt(a)+' + '+fmt(d)+' = '+fmt(a+d)+' en armas'
    z.owner=1
    z.d=0
    mobilize()
    title=d?'Rendición aceptada':'Sector incorporado'
    reply=!d?'El paso está libre. Les entregamos el sector.':d===1?'Bajo el arma. Me uno a ustedes.'
      :a>d?'Bajamos las armas. Nos unimos a su ejército.':'Aceptamos su propuesta. A partir de hoy, marchamos juntos.'
    report=d?'Sumaste '+soldiers(d)+' sin bajas. Ahora tenés '+soldiers(army())+' en armas.':'Ocupaste el sector sin bajas.'
    log(d?z.name+' se rindió. Sumaste '+soldiers(d)+'.':'Ocupaste '+z.name+' sin resistencia.')
  }else{
    reply=d===1?'No me rindo. Voy a defender mi puesto.':a>d?'Somos menos, pero vamos a defender nuestro hogar. ¡A sus puestos!':'Rechazamos su oferta. ¡Defenderemos el sector!'
    const result=casualties(a,d)
    s.stats.attacks++;if(a>d)s.stats.won++
    s.stats.losses+=result.losses;s.stats.enemyLosses+=result.losses
    keepInArms(result.attackers)
    z.d=result.defending
    math=fmt(a)+' − '+fmt(result.losses)+' = '+fmt(result.attackers)+' en armas'
    if(a>d){
      z.owner=1
      title='Victoria en combate'
      report='Conquistaste '+z.name+'. '+(army()===1?'Sobrevivió ':'Sobrevivieron ')+soldiers(army())+'.'
    }else{
      title=a===d?'Empate':'Derrota'
      report=a===d?'Ambos ejércitos cayeron. El sector sigue en manos de los defensores.'
        :'Perdiste '+soldiers(a)+'. En el sector '+(z.d===1?'queda ':'quedan ')+defenders(z.d)+'.'
    }
    log(z.name+' rechazó la propuesta. '+report)
  }
  if(count(1)===s.zones.length)finishWorld('military')
  else{
    rival=ai(z)
    if(rival)log(rival)
  }
  if(s.end)report+=' '+s.end+'.'
  // La decisión y el turno de la IA se guardan una sola vez, antes de la locución.
  sync()
  $('#defenderName').textContent='Respuesta de '+z.name
  $('#replyText').textContent=reply
  $('#resolution').textContent=s.end?'¡Victoria militar!':title
  $('#resolution').classList.toggle('loss',!accepts&&a<=d)
  $('#battleMath').textContent=math
  $('#reportText').textContent=report
  $('#aiReport').textContent=rival
  $('#returnFromBattle').textContent=s.end?'Ver resultado':'Volver al mapa'
  $('#beforeSend').hidden=true
  $('#cancelOffer').hidden=true
  $('#afterSend').hidden=false
  $('.audioHint').textContent=''
  $('#returnFromBattle').focus({preventScroll:true})
  transmission.scrollTop=0
  const response=[['defense',reply]]
  if(radio.reports())response.push(['command',(report+' '+rival).replace('La IA','El rival')])
  lines.push(...response)
  radio.effect(s.end&&count(1)?'victory':accepts?'join':'battle')
  radio.speak(response,true)
}
$('#sendOffer').onclick=sendOffer
$('#cancelOffer').onclick=$('#returnFromBattle').onclick=()=>transmission.close()
$('#replay').onclick=()=>radio.speak(lines)
transmission.addEventListener('copy',event=>event.preventDefault())
transmission.addEventListener('contextmenu',event=>event.preventDefault())
transmission.addEventListener('close',()=>{
  proposal=null
  lines=[]
  radio.stop()
})
// Un turno por propuesta resuelta. No hay refuerzos por abrir menús o recargar.
function waitTurn(){
  if(!playing||s.end||s.invasion||!count(2)||dialog.open||transmission.open)return
  settle()
  s.moves++;s.worldMoves++
  const summary=ai()
  log(summary);sync()
  announce(s.invasion?'alert':'call',summary)
  if(s.invasion)$('.threat').scrollIntoView({block:'nearest'})
}
function ai(contested){
  const r=rules(),zones=s.zones,enemy=zones.filter(z=>z.owner===2)
  // La guarnición que acaba de sufrir bajas conserva la diferencia exacta.
  for(const z of zones)if(z.owner===0&&z!==contested)z.d+=r.neutral
  if(!enemy.length)return ''
  const canInvade=!victory(s)||held(s)>1
  const offensive=s.worldMoves%[4,3,2,2][s.level]===0
  const shouldStrike=force=>canInvade&&force>0&&(offensive||force>=army()*(.85-.1*s.level))
  const fronts=enemy.filter(z=>z!==contested)
  const P=ImperiumPower
  const development=P.developAI(enemy,s.aiMoney||0,r,k=>propertyCost(k,r),b=>rentIncome(b,r),stage(s),1+s.level*.35)
  s.aiMoney=development.money
  const purchase=Math.min(r.base+r.extra*(enemy.length-1),Math.floor(s.aiMoney/r.unit))
  s.aiMoney-=purchase*r.unit
  const budget=purchase+development.formed
  if(development.made||development.improved)log('Custodia '+(development.made?'construyó ':'mejoró ')+props[(development.made||development.improved).kind][0]+'.')
  // Si acaba de librarse batalla en la única base, se reservan los refuerzos.
  if(!fronts.length){
    // La única base acaba de luchar. Los refuerzos pueden contraatacar
    // sin tocar los supervivientes de la batalla anterior.
    const from=zones.indexOf(contested)
    const to=contested.links.find(i=>zones[i].owner===1)
    const reserve=(s.reserve||0)+budget
    if(to!==undefined&&shouldStrike(reserve)){
      s.invasion={from,to,force:reserve}
      s.reserve=0
      return 'La IA envió '+soldiers(reserve)+' de reserva contra '+zones[to].name+'.'
    }
    s.reserve=reserve
    return 'La IA reunió '+soldiers(budget)+' de reserva.'
  }
  const pool=budget+(s.reserve||0)
  s.reserve=0
  function weight(z){
    const owners=z.links.map(i=>zones[i].owner)
    return owners.includes(1)?4:owners.includes(0)?3:1
  }
  const weights=fronts.map(weight),sum=weights.reduce((a,b)=>a+b,0)
  let distributed=0
  fronts.forEach((z,i)=>{
    const units=Math.floor(pool*weights[i]/sum)
    z.d+=units
    distributed+=units
  })
  fronts[weights.indexOf(Math.max(...weights))].d+=pool-distributed
  const summary='La IA sumó '+soldiers(pool)+'.'
  // Distancia por las rutas existentes hasta la frontera del jugador.
  const dist=zones.map(z=>z.owner===1?0:Infinity)
  const queue=zones.filter(z=>z.owner===1)
  for(const z of queue){
    const next=dist[zones.indexOf(z)]+1
    for(const j of z.links)if(dist[j]>next){dist[j]=next;queue.push(zones[j])}
  }
  let best
  for(const source of fronts){
    const force=Math.floor(source.d*r.deploy/100)
    for(const index of source.links){
      const target=zones[index]
      if(target.owner===2||(target===contested&&target.owner===0))continue
      const invading=target.owner===1
      if(invading?!shouldStrike(force):force<=target.d)continue
      // Además de las ofensivas periódicas, la IA disputa posiciones rentables.
      const priority=invading?20+target.props.length:15-dist[index]
      const margin=force-(invading?army():target.d)
      if(!best||priority>best.priority||priority===best.priority&&margin>best.margin)
        best={source,target,force,priority,margin}
    }
  }
  if(!best)return summary
  const {source,target,force}=best
  source.d-=force
  if(target.owner===1){
    // El ataque rival queda separado del anterior y se conserva al salir del juego.
    s.invasion={from:zones.indexOf(source),to:zones.indexOf(target),force}
    return summary+' Avanzan hacia '+target.name+' con '+soldiers(force)+'.'
  }
  const result=casualties(force,target.d)
  target.d=result.attackers
  target.owner=2
  return summary+' Ocupó '+target.name+'.'
}
function threat(){
  const {from,to,force}=s.invasion
  const result=casualties(force,army())
  const prediction=result.attackers
    ?'Perderías la zona'+(s.zones[to].props.length?' y sus propiedades':'')+'. Necesitás '+soldiers(result.attackers)+' más para empatar.'
    :result.defending?'Conservarías la zona y '+soldiers(result.defending)+' en armas.':'Empatarías y conservarías la zona sin tropas en armas.'
  return '<section class="threat"><small>Ataque de la IA desde '+s.zones[from].name+'</small>'+
    '<h3>Defendé '+s.zones[to].name+'</h3><b>'+fmt(army())+' contra '+fmt(force)+'</b>'+
    '<p>'+prediction+' Podés reclutar o retirar trabajadores antes de defender.</p>'+
    '<button onclick="defend()">Resolver defensa</button></section>'
}
function defend(){
  if(!s.invasion||s.end||!playing)return
  settle()
  const {to,force}=s.invasion
  const z=s.zones[to],a=army(),result=casualties(force,a)
  settle()
  delete s.invasion
  s.stats.defenses++;if(!result.attackers)s.stats.repelled++
  s.stats.losses+=result.losses;s.stats.enemyLosses+=result.losses
  keepInArms(result.defending)
  let report
  if(result.attackers){
    z.owner=2
    z.d=result.attackers
    const propertyLoss=z.props.length?' Perdiste los inmuebles de la zona.':''
    z.props=[]
    report='Perdiste '+z.name+'. La IA conserva '+soldiers(z.d)+'.'+propertyLoss
    if(!count(1)){s.outcome='defeat';s.end='Derrota · Última colonia perdida'}
  }else{
    report=(a===force?'Empate. Conservaste ':'Defendiste ')+z.name+'.'
  }
  report+=' En armas después de la defensa, '+soldiers(army())+'.'
  log(report)
  tab=0
  sel=to
  sync()
  modal('<small>Defensa · '+z.name+'</small><h2>'+fmt(a)+' contra '+fmt(force)+'</h2><p>'+report+'</p>')
  radio.action(result.attackers?'battle':'join',report)
}
setInterval(()=>{
 if(!playing||!produces(s)||document.hidden||away)return
 const graduated=s.graduated,course=s.course
 settle()
 if(graduated!==s.graduated||course!==s.course){refreshProposal();save();if(!dialog.open&&!transmission.open&&tab===0){draw();return} if($('#training')){$('#training').innerHTML=trainingInfo();const roster=$('.forces b');if(roster)roster.textContent=fmt(army());if($('#panel h2'))$('#panel h2').textContent=soldiers(s.total);if($('#amount'))checkAmount()}}
 if($('#training')&&s.course&&!$('#training button'))$('#training').innerHTML=trainingInfo()
 const values=document.querySelectorAll('.stats b');if(values.length>=4){values[0].textContent=fmt(s.money);values[1].textContent='+'+fmt(rate());values[2].textContent=fmt(army())}
 fitStats()
 if(!awards.finance&&s.money>=50000)unlock(s)
 if($('#objectives'))$('#objectives').textContent='Objetivos'+(eligible()?' ✓':'')
 refreshGoals()
 updateFunding()
},500)
function checkpoint(){
  if(playing&&s&&produces(s)&&!away){settle();save()}
}
let away=false
function leavePage(){
  if(away)return
  checkpoint()
  away=true
}
function wakePage(){
  if(!away||document.hidden)return
  away=false
  if(!playing||!produces(s))return
  returnToGame()
  if(!playing)return
  $('#activity')?.remove()
  $('.stats').insertAdjacentHTML('afterend',activityView())
  revealActivity()
}
document.addEventListener('visibilitychange',()=>document.hidden?leavePage():wakePage())
window.addEventListener('pagehide',leavePage)
window.addEventListener('pageshow',wakePage)
home()
