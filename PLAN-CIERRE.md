# Imperium 1.4.0 · Seguimiento del 18 de diciembre de 2026

## Decisiones

- Se mantienen los tres guardados originales y se agrega Odisea en un cuarto espacio. Las partidas previas conservan la dificultad activa, precios ya pagados y resultados.
- La victoria económica es opcional y requiere inversiones en el mundo actual. La victoria militar sigue siendo automática. Un mundo completado conserva su mapa, propiedades y producción mientras siga la campaña.
- El juego sigue siendo individual y local. No usa Firebase, cuentas ni sincronización. El contacto público usa correo. No se publican números personales.
- La interfaz 1.3.0 no puede mostrar notas antes de instalar. Al abrir 1.4.0 con partidas existentes se muestran las novedades. Los avisos posteriores incluyen notas acumuladas antes de confirmar.
- Las copias contienen campañas y logros. No incluyen borradores, direcciones de contacto, preferencias de voz ni identificadores del dispositivo.

## Pruebas realizadas

- Chromium mediante Playwright en servidor local. Se usaron perfiles descartables, vistas entre 320 y 1.200 px, orientación horizontal y reloj acelerado para simular producción. No se enviaron mensajes reales.
- Las 16 combinaciones de campaña y dificultad alcanzaron la victoria militar. En Odisea se recorrieron 10, 20, 30 y 40 mundos con producción acumulada, combates, defensas y traspaso de activos. Se comprobó el guardado final al recargar.
- Se comprobaron la victoria económica y su bloqueo con defensa pendiente, derrota, reasignación personalizada, precios, mejoras, alquileres y venta, mapas archivados y administración de colonias previas.
- Se verificaron descarga de copia, cancelación, recuperación selectiva, restauración previa y rechazo de ocho archivos adulterados sin alterar las campañas.
- Se ejecutó el control estático PWA. Se comprobó por decodificación el QR público y se probaron el portapapeles y el menú de compartir con funciones simuladas.
- Se ensayó la actualización de 1.3.0 a 1.4.0 con tres partidas, una victoria y un edificio alquilado. En publicaciones locales de prueba se comprobó la posposición y el salto a una versión posterior con otra pendiente, la renovación del consentimiento, la consulta de notas offline y el rechazo de una publicación discordante o incompleta.
- Se probaron la reapertura offline, la reproducción local de música, la detección de archivos faltantes, la reparación al reconectar y la conservación de cachés ajenas.
- El ensayo reproducible de juego, copias y controles móviles está en [tests/imperium.cjs](tests/imperium.cjs).

## Verificación pendiente en dispositivos físicos

- Instalar y reabrir en Android y en iOS. Revisar el menú nativo de compartir, el traspaso de copias, voces disponibles, apertura del correo y comportamiento al suspender el dispositivo.
- Observar el tiempo real de progreso en los últimos mundos. Las pruebas con reloj acelerado verifican las reglas y las cifras. El ritmo de juego requiere partidas reales.
