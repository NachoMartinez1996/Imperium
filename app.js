(()=>{
  const url='https://nachomartinez1996.github.io/Imperium/'
  const invitation='¿Hasta dónde llega tu imperio? Jugá a Imperium, conquistá mundos y fundá colonias desde el celular.'
  const support={email:'ignaciomartinez21@hotmail.com',whatsapp:'',telegram:''}
  const contact=$('#contact'),message=$('#message'),kind=$('#kind'),draft='imperium.contact.draft'
  for(const button of document.querySelectorAll('[data-close]'))button.onclick=()=>button.closest('dialog').close()
  function connection(){
    $('#connection').textContent=navigator.onLine?'En línea':'Sin conexión'
    $('#connection').classList.toggle('off',!navigator.onLine)
    $('#contactStatus').textContent=navigator.onLine?'El correo se envía desde tu aplicación de correo.':'Sin conexión. Podés copiar el mensaje para enviarlo más tarde.'
    $('#email').disabled=!navigator.onLine
  }
  connection()
  for(const event of ['online','offline','pageshow'])window.addEventListener(event,connection)
  async function copy(text,node){
    try{await navigator.clipboard.writeText(text);node.textContent='Copiado al portapapeles.';return}catch{}
    const input=document.createElement('textarea')
    input.value=text;input.readOnly=true;input.setAttribute('aria-label','Texto para copiar manualmente')
    node.after(input);input.focus();input.select()
    let copied=false
    try{copied=document.execCommand('copy')}catch{}
    if(copied){input.remove();node.textContent='Copiado al portapapeles.'}
    else{node.textContent='Copiá el texto seleccionado.';input.onblur=()=>input.remove()}
  }
  const share=$('#shareDialog'),label=$('#shareStatus')
  $('#shareUrl').value=url
  $('#share').onclick=()=>{label.textContent='El enlace abre el juego sin incluir tus partidas.';share.showModal()}
  $('#copyUrl').onclick=()=>copy(url,label)
  $('#copyMessage').onclick=()=>copy(invitation+'\n'+url,label)
  $('#nativeShare').onclick=async()=>{
    if(navigator.share){
      try{await navigator.share({title:'Imperium',text:invitation,url});return}
      catch(e){if(e.name==='AbortError')return}
    }
    await copy(invitation+'\n'+url,label)
  }
  try{
    const old=JSON.parse(localStorage.getItem(draft))
    if(old&&typeof old.text==='string'){message.value=old.text.slice(0,1500);kind.selectedIndex=old.type||0}
  }catch{}
  const remember=()=>{
    try{if(message.value)localStorage.setItem(draft,JSON.stringify({text:message.value,type:kind.selectedIndex}));else localStorage.removeItem(draft)}catch{}
  }
  message.oninput=kind.onchange=remember
  const subject=()=>document.title+' '+$('#version').textContent+' · '+kind.value
  const text=()=>subject()+'\n'+message.value.trim()
  $('#contactOpen').onclick=()=>{connection();contact.showModal()}
  $('#copyContact').onclick=()=>copy(text(),$('#contactStatus'))
  function prepare(channel){
    if(!navigator.onLine){connection();return}
    if(!message.value.trim()){$('#contactStatus').textContent='Escribí tu mensaje antes de continuar.';message.focus();return}
    const body=encodeURIComponent(text())
    const dest=channel==='email'?'mailto:'+support.email+'?subject='+encodeURIComponent(subject())+'&body='+body:
      (channel==='whatsapp'?'https://wa.me/':'https://t.me/')+support[channel]+'?text='+body
    const a=document.createElement('a');a.href=dest
    if(channel!=='email'){a.target='_blank';a.rel='noopener noreferrer'}
    a.click()
    $('#contactStatus').textContent='Revisá el mensaje y envialo cuando quieras desde tu aplicación.'
  }
  $('#email').onclick=()=>prepare('email')
  for(const [id,title] of [['whatsapp','WhatsApp'],['telegram','Telegram']]){
    if(!support[id])continue
    const button=document.createElement('button')
    button.className='wide';button.textContent=title;button.onclick=()=>prepare(id)
    $('#contactStatus').before(button)
  }
  const media=matchMedia('(display-mode: standalone)'),area=$('#installArea')
  let installPrompt=null,installed=false
  function installUI(){area.hidden=!!(installed||media.matches||navigator.standalone||matchMedia('(display-mode: fullscreen)').matches)}
  installUI()
  media.addEventListener('change',installUI)
  window.addEventListener('appinstalled',()=>{installed=true;installPrompt=null;installUI()})
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installUI()})
  $('#install').onclick=async()=>{
    if(installPrompt){
      const prompt=installPrompt;installPrompt=null
      try{await prompt.prompt();const result=await prompt.userChoice;toast(result.outcome==='accepted'?'Solicitud de instalación aceptada.':'Podés instalar Imperium más tarde.');return}catch{}
    }
    modal('<small>Acceso desde el inicio</small><h2>Instalar Imperium</h2><h3>Android</h3><p>Abrí el juego en Chrome. Tocá el menú de tres puntos y elegí "Instalar aplicación" o "Agregar a pantalla principal".</p><h3>iPhone o iPad</h3><p>Abrilo en Safari, tocá Compartir y elegí "Agregar a inicio".</p><p>Si ya lo instalaste, abrilo desde el ícono. Antes de desconectarte, comprobá que el pie del juego diga "Listo para jugar sin conexión".</p>')
  }
})()
