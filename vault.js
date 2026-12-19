// El perfil queda fijo durante la vida de la pestaña. Cambiar de cuenta requiere recargar.
const vault = (() => {
  const marker = 'imperium.profile.current'
  let uid = ''
  try {
    uid = localStorage.getItem(marker) || ''
  } catch {}
  const path = (key, id = uid) => (id ? 'imperium.profile.' + encodeURIComponent(id) + '.' + key : key)
  const getItem = (k) => localStorage.getItem(path(k))
  function setItem(k, v) {
    if (getItem(k) === String(v)) return
    localStorage.setItem(path(k), v)
    window.dispatchEvent(new CustomEvent('imperium-saved', { detail: k }))
  }
  return { uid, marker, path, getItem, setItem, removeItem: (k) => localStorage.removeItem(path(k)) }
})()
