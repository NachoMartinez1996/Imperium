// Música de fondo, efectos locales y lectura de mensajes para Imperium.
window.imperiumRadio = (() => {
  const prefsKey = 'imperium.audio.v1'
  const panel = document.getElementById('audioPanel')
  const status = document.getElementById('voiceStatus')
  const prefs = {music:true, musicLevel:65, voice:false, effects:false, reports:true, command:'', defense:'', volume:80}
  try {
    const saved = JSON.parse(vault.getItem(prefsKey))
    for (const key of Object.keys(prefs)) {
      // Al pasar a la banda sonora se conservan las voces elegidas y el volumen.
      if (saved?.music===undefined && (key==='voice'||key==='effects')) continue
      if (typeof saved?.[key] === typeof prefs[key]) prefs[key] = saved[key]
    }
  } catch {}
  const remember = () => {
    try { vault.setItem(prefsKey, JSON.stringify(prefs)) } catch {}
  }

  let synth
  try { if (window.SpeechSynthesisUtterance) synth = window.speechSynthesis } catch {}
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  let audio, output
  // Un solo reproductor para todo el juego. El búfer se decodifica una vez y
  // permite repetir el tema sin depender de solicitudes HTTP por fragmentos.
  const musicSwitch=panel.querySelector('#music')
  const musicLevel=panel.querySelector('#musicLevel')
  const previewButton=panel.querySelector('#previewMusic')
  const musicStatus=panel.querySelector('#musicStatus')
  let campaign=false, preview=false, track, trackLoad, player, position=0, started=0
  let fallback, failure='', ducked=false
  function context(){
    if (!audio || audio.state==='closed') {
      audio=new AudioEngine()
      output=audio.createGain()
      output.connect(audio.destination)
    }
    if (audio.state!=='running') audio.resume().catch(()=>{})
    return audio
  }
  const musicWanted=()=> prefs.music && prefs.musicLevel>0 && prefs.volume>0 &&
                            (campaign||preview) && !document.hidden
  const musicGain=()=>prefs.musicLevel/100*prefs.volume/100*(ducked ? .34 : 1)
  function musicControls(){
    musicSwitch.checked=prefs.music
    musicLevel.value=prefs.musicLevel
    musicLevel.disabled=!prefs.music
    panel.querySelector('#musicPercent').textContent=prefs.musicLevel+' %'
    previewButton.hidden=campaign&&!failure
    previewButton.disabled=!prefs.music||!prefs.musicLevel||!prefs.volume
    previewButton.textContent=failure?'Reintentar':preview?'Detener':'Probar'
    musicStatus.textContent=failure||(trackLoad&&musicWanted()?'Cargando música…':'')
  }
  function duckMusic(value){
    ducked=value
    if(player)player.gain.gain.setTargetAtTime(musicGain(),audio.currentTime,.04)
    if(fallback)fallback.volume=musicGain()
  }
  function pauseMusic(){
    if(player){
      const t=audio.currentTime
      position=(t-started+position)%track.duration
      player.gain.gain.setTargetAtTime(0,t,.012)
      player.source.stop(t+.06)
      player=null
    }
    fallback?.pause()
  }
  function mediaFallback(){
    if(!musicWanted())return
    if(!fallback){
      fallback=new Audio('./pulso.mp3')
      fallback.loop=true
    }
    fallback.volume=musicGain()
    fallback.play().catch(()=>{
      if(!musicWanted())return
      preview=false
      failure='No se pudo iniciar la música. Probá de nuevo con conexión.'
      musicControls()
    })
  }
  function startTrack(){
    if(!musicWanted()||player||!track)return
    const source=audio.createBufferSource(),gain=audio.createGain()
    source.buffer=track
    source.loop=true
    source.connect(gain)
    gain.connect(audio.destination)
    source.onended=()=>{source.disconnect();gain.disconnect()}
    started=audio.currentTime
    gain.gain.setValueAtTime(0,started)
    gain.gain.linearRampToValueAtTime(musicGain(),started+.08)
    source.start(started,position)
    player={source,gain}
  }
  function syncMusic(){
    failure=''
    if(!musicWanted()){
      pauseMusic()
    }else if(!AudioEngine||fallback||location.protocol==='file:'){
      mediaFallback()
    }else{
      try{
        context()
        if(player)duckMusic(ducked)
        else if(track)startTrack()
        else if(!trackLoad){
          trackLoad=fetch('./pulso.mp3')
            .then(r=>{if(!r.ok)throw new Error('audio');return r.arrayBuffer()})
            .then(data=>audio.decodeAudioData(data))
            .then(buffer=>{track=buffer;startTrack()})
            .catch(mediaFallback)
            .finally(()=>{trackLoad=null;musicControls()})
        }
      }catch{mediaFallback()}
    }
    musicControls()
  }
  function setGame(value){
    campaign=value
    preview=false
    syncMusic()
  }
  musicSwitch.onchange=()=>{
    prefs.music=musicSwitch.checked
    if(!prefs.music)preview=false
    remember()
    syncMusic()
  }
  musicLevel.oninput=()=>{
    prefs.musicLevel=Number(musicLevel.value)
    remember()
    syncMusic()
  }
  previewButton.onclick=()=>{
    preview=!campaign&&(!preview||!!failure)
    syncMusic()
  }
  document.addEventListener('visibilitychange',syncMusic)
  window.addEventListener('pagehide',pauseMusic)
  window.addEventListener('pageshow',syncMusic)
  musicControls()
  const notes = {
    call: [523,784], join: [392,494,587,784], battle: [196,147,98],
    buy: [330,494,659], rent: [784,1047,1319], release: [659,523],
    recruit: [330,440,554], work: [392,523], recall: [523,659],
    alert: [247,196], victory: [523,659,784,1047,1319]
  }
  function effect(name) {
    if (!AudioEngine || !prefs.effects || !prefs.volume || !notes[name]) return
    try {
      context()
      output.gain.value = prefs.volume / 100
      const start = audio.currentTime
      notes[name].forEach((frequency, i) => {
        const at = start + i * (name === 'battle' ? 0.065 : 0.085)
        const osc = audio.createOscillator(), amp = audio.createGain()
        osc.type = name === 'battle' ? 'triangle' : 'sine'
        osc.frequency.setValueAtTime(frequency, at)
        if (name === 'battle') osc.frequency.exponentialRampToValueAtTime(45, at+0.16)
        amp.gain.setValueAtTime(0, at)
        amp.gain.linearRampToValueAtTime(0.095, at+0.008)
        amp.gain.exponentialRampToValueAtTime(0.0001, at+0.27)
        osc.connect(amp)
        amp.connect(output)
        osc.start(at)
        osc.stop(at+0.28)
      })
    } catch { /* El juego sigue disponible aunque el dispositivo bloquee el audio. */ }
  }

  const roles = ['command','defense']
  const language = v => v.lang?.toLowerCase().replace('_','-') || ''
  const spanish = v => /^es(-|$)/.test(language(v))
  const voiceId = v => v.voiceURI || (v.name+'::'+v.lang)
  const priority = v => language(v)==='es-ar' ? 0 : spanish(v) ? 1 : 2
  function voices() {
    try {
      return Array.from(synth?.getVoices() || []).sort((a,b) =>
        priority(a)-priority(b) || a.name.localeCompare(b.name,'es'))
    } catch { return [] }
  }
  function pick(role, all) {
    const available = all.filter(v=>navigator.onLine!==false || v.localService)
    const selected = available.find(v=>voiceId(v)===prefs[role])
    if (selected) return selected
    const es = available.filter(spanish)
    if (role === 'defense') {
      const first = pick('command', all)
      return es.find(v=>v!==first) || es[0]
    }
    return es[0]
  }

  let serial = 0
  const pending = new Set()
  let reading=null
  function readingState(node){
    reading=node
    for(const button of document.querySelectorAll('.reader')){
      const active=node&&node===(button.closest('dialog')||document.body)
      button.textContent=active?'Parar':'Leer'
      button.setAttribute('aria-label',active?'Detener lectura':'Leer en voz alta')
    }
  }
  function finished(){
    if(!pending.size){
      duckMusic(false)
      if(reading)readingState(null)
    }
  }
  // Recorrer solo lo visible, incluida la opción elegida y los campos de cantidad.
  function read(node,manual=false){
    if(!synth||!prefs.volume||(!manual&&!prefs.voice))return
    node.closest('dialog')?.querySelector('.voiceError')?.remove()
    const parts=[]
    function collect(el){
      if(el.nodeType===Node.TEXT_NODE){
        if(el.textContent.trim())parts.push(el.textContent.trim())
        return
      }
      if(el.nodeType!==Node.ELEMENT_NODE||el.hidden||
        el.matches('script,style,svg,canvas,.reader,[aria-hidden=true],dialog:not([open])')||
        !el.getClientRects().length)return
      if(el.matches('select')){parts.push(el.selectedOptions[0]?.textContent||'');return}
      if(el.matches('input[type=number],#amount')){parts.push(el.value);return}
      if(el.matches('input[type=checkbox]')){parts.push(el.checked?'Activado':'Desactivado');return}
      if(el.matches('details:not([open])')){collect(el.querySelector('summary'));return}
      if(el.matches('.map')&&window.imperiumRadio&&typeof s!=='undefined'&&s){
        // Los números sueltos del SVG se leen con el nombre de su sector.
        for(const z of s.zones)parts.push(z.name+', '+(z.owner===1?'tu territorio':(z.owner===2?'Custodia, ':'independiente, ')+soldiers(z.d)))
        return
      }
      for(const child of el.childNodes)collect(child)
    }
    if(node===document.body){
      for(const el of document.querySelectorAll('main,#duel,#notice,#welcome,#updateBanner,header,#quick,footer'))collect(el)
    }else collect(node)
    const chunks=[]
    for(const part of parts){
      const previous=chunks.at(-1)
      if(previous&&part.length+previous.length<150){
        chunks[chunks.length-1]=previous+(/[.?!]$/.test(previous)?' ':'. ')+part
      }else chunks.push(part)
    }
    stop()
    readingState(node.closest('dialog')||document.body)
    speak(chunks.map(t=>['command',t]),true,manual)
    finished()
  }
  for(const d of document.querySelectorAll('dialog')){
    if(d.id!=='gameDialog'){
      const button=document.createElement('button')
      button.className='reader'
      button.type='button'
      button.textContent='Leer'
      button.setAttribute('aria-label','Leer en voz alta')
      d.append(button)
    }
    d.addEventListener('close',()=>{if(!d.open&&reading===d)stop()})
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('.reader')
    if(!button){
      if(reading&&e.target.closest('button,summary'))stop()
      return
    }
    if(reading){stop();return}
    if(!synth||!prefs.volume){
      if(!panel.open)document.getElementById('audioButton').click()
      status.textContent=!synth?'Este navegador no admite lectura en voz alta.':'Subí el volumen general para escuchar la lectura.'
      return
    }
    read(button.closest('dialog')||document.body,true)
  },true)
  document.addEventListener('change',e=>{if(reading&&e.target.matches('select'))stop()},true)
  function stop() {
    serial++
    if (pending.size || synth?.speaking || synth?.pending) {
      try { synth?.cancel() } catch {}
    }
    pending.clear()
    finished()
  }
  function warning(message) {
    if (panel.open) status.textContent = message
    const hint = document.querySelector('#transmission[open] .audioHint')
    if (hint) hint.textContent = message
    if(!panel.open&&!hint){
      const d=document.querySelector('dialog[open]')
      if(d){
        let note=d.querySelector('.voiceError')
        if(!note){
          note=document.createElement('p')
          note.className='voiceError'
          note.setAttribute('role','status')
          d.querySelector('.reader')?.after(note)
        }
        note.textContent=message
      }else if(typeof toast==='function')toast(message)
    }
  }
  // Se encolan las réplicas sin esperar que el motor confirme la lectura.
  // Los resultados de la partida nunca dependen del audio.
  function speak(lines, append=false, manual=false) {
    if (!append) stop()
    if (!synth || (!manual&&!prefs.voice) || !prefs.volume) return
    const generation = serial, all = voices()
    const phrases=lines.flatMap(([role,value])=>{
      const groups=[]
      for(const word of value.split(/\s+/)){
        if(groups.length&&groups.at(-1).length+word.length<166)groups[groups.length-1]+=' '+word
        else groups.push(word)
      }
      return groups.map(text=>[role,text])
    })
    for (const [role, text] of phrases) {
      if (!text) continue
      let line
      try {
        line = new SpeechSynthesisUtterance(text)
        const selected = pick(role, all)
        if (selected) line.voice = selected
        line.lang = selected?.lang || 'es-AR'
        line.volume = prefs.volume/100
        line.rate = 1
        line.onstart=()=>{if(generation===serial)duckMusic(true)}
        line.onend=()=>{
          pending.delete(line)
          finished()
        }
        line.onerror = event => {
          pending.delete(line)
          finished()
          if (generation===serial && !['canceled','interrupted'].includes(event.error))
            warning(all.length ? 'No se pudo leer el mensaje. Probá otra voz en Audio.' : 'No hay una voz disponible. Revisá la síntesis de voz del dispositivo.')
        }
        pending.add(line)
        if (synth.paused) synth.resume()
        synth.speak(line)
      } catch {
        pending.delete(line)
        warning('La lectura no está disponible. Podés seguir jugando con los textos.')
      }
    }
  }
  function action(cue, text) {
    effect(cue)
    if (prefs.reports) speak([['command', text]])
  }
  function refresh() {
    const all = voices()
    for (const role of roles) {
      const el = panel.querySelector('#'+role)
      const auto = pick(role, all)
      const option = new Option('Automática', '')
      el.replaceChildren(option)
      let group
      for (const v of all) {
        const name = spanish(v) ? 'Español' : 'Otros idiomas'
        if (!group || group.label!==name) {
          group = document.createElement('optgroup')
          group.label = name
          el.append(group)
        }
        const item = new Option(v.name+' · '+v.lang+(v.localService?' · local':''), voiceId(v))
        item.disabled = !navigator.onLine && !v.localService
        group.append(item)
      }
      if (prefs[role] && all.some(v=>voiceId(v)===prefs[role])) el.value=prefs[role]
      if (!el.value && auto) option.textContent += ' · '+auto.name
      el.disabled = !synth || !all.length
      panel.querySelector('[data-test-voice="'+role+'"]').disabled = !synth || !prefs.volume
    }
    const unavailable = roles.some(role=>prefs[role] && !all.some(v=>voiceId(v)===prefs[role] && (navigator.onLine||v.localService)))
    status.textContent = !synth ? 'Este navegador no admite lectura en voz alta. Podés leer los diálogos en pantalla.'
      : !prefs.voice ? 'Lectura automática desactivada. Podés escuchar el texto con "Leer".'
      : !prefs.volume ? 'Subí el volumen para escuchar la prueba.'
      : unavailable ? 'Una voz elegida no está disponible. Se usará la automática hasta que vuelva.'
      : !all.length ? 'El dispositivo aún no informó sus voces. Podés probar la lectura automática.'
      : !all.some(v=>spanish(v)&&v.localService) ? 'Para escuchar en español sin conexión, instalá una voz local en el dispositivo.'
      : 'Las voces locales funcionan sin conexión. La opción automática prioriza el español de Argentina.'
    panel.querySelector('#reports').disabled = !synth || !prefs.voice
    panel.querySelector('#testEffect').disabled = !AudioEngine || !prefs.effects || !prefs.volume
  }
  for (const id of ['voice','effects','reports']) {
    const field = panel.querySelector('#'+id)
    field.checked = prefs[id]
    if ((id==='voice'&&!synth)||(id==='effects'&&!AudioEngine)){
      field.disabled = true
      field.checked = false
    }
    field.onchange = () => {
      prefs[id] = field.checked
      if (id==='effects') {
        if (output) output.gain.value = field.checked ? prefs.volume/100 : 0
        if (field.checked) effect('call')
      } else stop()
      remember()
      refresh()
    }
  }
  const volume = panel.querySelector('#volume')
  volume.value=prefs.volume
  const showVolume=()=>{ panel.querySelector('output').textContent=prefs.volume+' %' }
  volume.oninput = () => {
    prefs.volume = Number(volume.value)
    if (output) output.gain.value = prefs.effects ? prefs.volume/100 : 0
    stop()
    remember()
    showVolume()
    syncMusic()
    refresh()
  }
  for (const role of roles) {
    const select=panel.querySelector('#'+role)
    select.onchange = () => { stop(); prefs[role]=select.value; remember(); refresh() }
    panel.querySelector('[data-test-voice="'+role+'"]').onclick = () => {
      refresh()
      speak([[role,role==='command'?'Aquí el mando. Les ofrecemos unirse a nuestro ejército.':'Mensaje recibido. Bajamos las armas y nos unimos a ustedes.']],false,true)
    }
  }
  panel.querySelector('#testEffect').onclick = () => effect('rent')
  panel.onclose = ()=>{
    stop()
    if(preview){preview=false;syncMusic()}
  }
  const update = () => { if (panel.open) refresh() }
  if (synth) {
    if (synth.addEventListener) synth.addEventListener('voiceschanged',update)
    else synth.onvoiceschanged = update
    voices()
  }
  window.addEventListener('online',update)
  window.addEventListener('offline',update)
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop() })
  document.getElementById('audioButton').onclick = () => {
    stop()
    refresh()
    showVolume()
    musicControls()
    panel.showModal()
    panel.scrollTop = 0
  }
  return {applySettings(saved){
   for(const k of Object.keys(prefs))if(typeof saved[k]===typeof prefs[k])prefs[k]=saved[k]
   stop()
   for(const k of ['voice','effects','reports'])panel.querySelector('#'+k).checked=prefs[k]
   volume.value=prefs.volume
   if(output)output.gain.value=prefs.effects?prefs.volume/100:0
   musicControls();showVolume();refresh();syncMusic()
  },speak, read, effect, action, stop, setGame, canSpeak:()=>!!(synth&&prefs.voice&&prefs.volume),
    reports:()=>prefs.reports}
})()
