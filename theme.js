(()=>{
  const key='pwa-theme:'+new URL('./',location.href).pathname,media=matchMedia('(prefers-color-scheme: dark)')
  let choice='system'
  try{const stored=localStorage.getItem(key);if(['light','dark','system'].includes(stored))choice=stored}catch{}
  function paint(){
    const theme=choice==='system'?(media.matches?'dark':'light'):choice
    document.documentElement.dataset.theme=theme
    document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#060d1c':'#ecf3fa'
  }
  paint()
  media.addEventListener('change',paint)
  document.addEventListener('DOMContentLoaded',()=>{
    const select=document.querySelector('#appearance')
    select.value=choice
    select.onchange=()=>{choice=select.value;paint();try{localStorage.setItem(key,choice)}catch{warnStorage()}}
  })
})()
