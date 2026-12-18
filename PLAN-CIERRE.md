# Imperium 1.5.0 · Seguimiento del 18 de diciembre de 2026

## Decisiones

- Se mantienen los cuatro guardados locales. Odisea usa una ruta de 40 mundos, con cambios automáticos de dificultad en los mundos 11, 21 y 31. Las campañas de un solo mundo mantienen el selector.
- La victoria se registra por separado de la pantalla de resultado. Podés seguir jugando después de ganar, también en el mundo 40. La última base queda protegida tras ganar. La derrota antes de la victoria sigue cerrando la campaña.
- La compra del transbordador y el despegue son dos acciones distintas. Se requiere una compra por trayecto. Al confirmar, el juego guarda el mapa, el efecto de la carta y los recursos juntos. Las batallas anteriores se cierran. Las propiedades siguen activas a precios locales.
- Las campañas antiguas conservan los sectores, las inversiones, las estadísticas, los logros y los ataques pendientes. Se liquida el tiempo acumulado con las tarifas anteriores. Las copias nuevas usan la versión 2 del formato local. La importación sigue admitiendo la versión 1.
- La narración de acciones e historias usa el sistema de voz del dispositivo. El botón "Leer" permite escuchar la pantalla a pedido. La música y los efectos conservan sus controles independientes.
- Las crónicas y las cartas se distribuyen con la aplicación y su caché sin conexión. El juego no requiere cuentas ni servicios de sincronización.

## Pruebas de la versión

Ejecutá `python tools/release.py` y `node tests/imperium.cjs` con Playwright y Chromium. El navegador de prueba se puede indicar con la variable `IMPERIUM_CHROME`. Los perfiles de prueba son descartables.

- Con un reloj simulado se completaron las 12 combinaciones de campaña individual y dificultad, además de los 40 mundos y los 39 viajes de Odisea. Se comprobaron las 18 cartas, los 40 capítulos, las 600 variantes locales y las tarifas por mundo.
- Se probaron el bloqueo por falta de dinero, la compra única, la cancelación de un despegue, la recarga antes y después del viaje y los ingresos de colonias previas.
- Se verificaron una ofensiva de la IA en inferioridad, la persistencia de la invasión, la defensa por diferencia, la derrota, la conquista tras una victoria económica y la administración después del final.
- Se comprobaron los tamaños de pantalla entre 320 y 1.200 píxeles, la música, el lector con dos voces simuladas, los temas, el uso sin conexión y las copias, incluida la importación de una partida antigua de Extremo y el rechazo de archivos alterados.
- En un servidor local se ensayó la actualización desde 1.4.0 con cuatro campañas y una compra antigua. Se probó la recuperación del archivo de historias al reconectar y una nueva apertura sin conexión.

## Seguimiento

- Revisar las voces reales, el comportamiento al suspender la aplicación y la instalación en Android y en iOS.
- Contrastar los precios del transbordador con tiempos reales de ahorro de jugadores que elijan estrategias militares o económicas. El reloj acelerado permite probar las cuentas y las reglas.
