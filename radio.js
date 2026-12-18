// Efectos locales y lectura de mensajes para Imperium.
window.imperiumRadio = (() => {
  const prefsKey = 'imperium.audio.v1'
  const panel = document.getElementById('audioPanel')
  const status = document.getElementById('voiceStatus')
  const prefs = {voice:true, effects:true, reports:true, command:'', defense:'', volume:80}
  try {
    const saved = JSON.parse(localStorage.getItem(prefsKey))
    for (const key of Object.keys(prefs)) {
      if (typeof saved?.[key] === typeof prefs[key]) prefs[key] = saved[key]
    }
  } catch {}
  const remember = () => {
    try { localStorage.setItem(prefsKey, JSON.stringify(prefs)) } catch {}
  }

  let synth
  try { if (window.SpeechSynthesisUtterance) synth = window.speechSynthesis } catch {}
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  let audio, output
  const notes = {
    call: [523,784], join: [392,494,587,784], battle: [196,147,98],
    buy: [330,494,659], rent: [784,1047,1319], release: [659,523],
    recruit: [330,440,554], work: [392,523], recall: [523,659],
    alert: [247,196], victory: [523,659,784,1047,1319]
  }
  function effect(name) {
    if (!AudioEngine || !prefs.effects || !prefs.volume || !notes[name]) return
    try {
      if (!audio || audio.state === 'closed') {
        audio = new AudioEngine()
        output = audio.createGain()
        output.connect(audio.destination)
      }
      if (audio.state !== 'running') audio.resume().catch(()=>{})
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
  function stop() {
    serial++
    if (pending.size || synth?.speaking || synth?.pending) {
      try { synth?.cancel() } catch {}
    }
    pending.clear()
  }
  function warning(message) {
    if (panel.open) status.textContent = message
    const hint = document.querySelector('#transmission[open] .audioHint')
    if (hint) hint.textContent = message
  }
  // Se encolan las réplicas sin esperar que el motor confirme la lectura.
  // Los resultados de la partida nunca dependen del audio.
  function speak(lines, append=false) {
    if (!append) stop()
    if (!synth || !prefs.voice || !prefs.volume) return
    const generation = serial, all = voices()
    for (const [role, text] of lines) {
      if (!text) continue
      let line
      try {
        line = new SpeechSynthesisUtterance(text)
        const selected = pick(role, all)
        if (selected) line.voice = selected
        line.lang = selected?.lang || 'es-AR'
        line.volume = prefs.volume/100
        line.rate = 1
        line.onend = () => pending.delete(line)
        line.onerror = event => {
          pending.delete(line)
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
      el.disabled = !synth || !prefs.voice || !all.length
      panel.querySelector('[data-test-voice="'+role+'"]').disabled = !synth || !prefs.voice || !prefs.volume
    }
    const unavailable = roles.some(role=>prefs[role] && !all.some(v=>voiceId(v)===prefs[role] && (navigator.onLine||v.localService)))
    status.textContent = !synth ? 'Este navegador no admite lectura en voz alta. Podés leer los diálogos en pantalla.'
      : !prefs.voice ? 'Voces silenciadas. Los diálogos seguirán en pantalla.'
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
    refresh()
  }
  for (const role of roles) {
    const select=panel.querySelector('#'+role)
    select.onchange = () => { stop(); prefs[role]=select.value; remember(); refresh() }
    panel.querySelector('[data-test-voice="'+role+'"]').onclick = () => {
      refresh()
      speak([[role,role==='command'?'Aquí el mando. Les ofrecemos unirse a nuestro ejército.':'Mensaje recibido. Bajamos las armas y nos unimos a ustedes.']])
    }
  }
  panel.querySelector('#testEffect').onclick = () => effect('rent')
  panel.onclose = stop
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
    panel.showModal()
    panel.scrollTop = 0
  }
  return {speak, effect, action, stop, canSpeak:()=>!!(synth&&prefs.voice&&prefs.volume),
    reports:()=>prefs.reports}
})()
