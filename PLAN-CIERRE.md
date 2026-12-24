# Imperium 3.4.0 · Paneles de campaña compartidos

- Un único renderizador de mapa, navegación principal, resumen de recursos, tarjetas de propiedades, reclutamiento, academia, presentación de resultados y alertas defensivas. El mapa multijugador utiliza las mismas guarniciones visibles y el zoom de individual; los emblemas identifican a los jugadores y no se revelan tropas rivales por el mapa. La selección y el desplazamiento se conservan ante actualizaciones del encuentro.
- Objetivos multijugador con los medidores de la campaña individual y metas energéticas orientativas, sin cambiar las condiciones de victoria. Estadísticas con listas de valores agrupadas; se conservan el archivo de notificaciones, las propuestas diplomáticas, el acceso a logros y las acciones exclusivas de cada modalidad. Ambos resúmenes muestran monedas, efectivos en armas, trabajadores, ritmo de ingresos y dominio; en duelo el resumen acompaña el desplazamiento.
- No se modifican reglas, motor, guardados ni Firebase. Los flujos de ataque, negociación, defensa, viajes y acuerdos conservan sus diferencias de funcionamiento; individual mantiene bitácora y colonias históricas, multijugador sus turnos, diplomacia y confirmaciones transaccionales.
- Validación: 32 pruebas de motor, Chromium en las 12 campañas individuales y recorrido de 40 mundos, actualización PWA y offline, dos móviles simulados (320/390 px, los seis paneles, zoom, filtrado de propiedades, reclutamiento, ampliación, ventas, abandono y sincronización mediante Firestore emulado). Pendiente: dispositivos físicos y unificación más profunda de diálogos y presupuestos sin alterar las mecánicas.

---

# Imperium 3.3.0 · Imperios sin líder

- Al abandonar un duelo en curso, el jugador puede vaciar sus territorios (sin propiedades, ampliaciones ni defensas) o conservarlos como regiones independientes con su infraestructura y configuración. Se devuelven primero las expediciones y refuerzos pendientes; soldados y trabajadores forman una sola guarnición en la capital original del mundo actual o la primera base disponible. Las demás regiones quedan sin guarnición. Las propiedades no acumulan ingresos para una cuenta neutral y vuelven a producir para quien las conquiste, según la red energética. Se cierran propuestas, pactos, préstamos y alquileres entre los jugadores; no se transfieren saldos personales.
- El otro jugador sigue jugando. En Duelo se registra la victoria por abandono y se habilita el juego libre; en las dos Odiseas continúa la progresión de 40 mundos con objetivos y transportes individuales, sin victoria compartida automática. Se eliminan los plazos de la partida y del turno restantes; cada turno del único jugador cierra una ronda. Si también abandona, el encuentro se cierra y conserva cualquier resultado anterior. Las invitaciones pendientes se cancelan como antes.
- La retirada se registra en el historial de la cuenta y no admite volver a participar. No se modifica el estado de las partidas previamente cerradas en 3.2.0 ni los guardados individuales. Actualizar ambos clientes antes de utilizar el cambio; no se modificaron las reglas de Firebase. El árbitro opcional requiere desplegar el código actualizado si se usa.
- Validación: 32 pruebas de motor, Firestore emulado (transacciones, permisos y abandono), Chromium con dos móviles simulados, sincronización de perfiles y campañas. Pendiente prueba con dispositivos físicos y unificación restante de paneles.

---

# Imperium 3.2.0 · Abandono de campañas y duelos

- Abandono confirmado en las cuatro campañas individuales: se detiene la producción y se conserva el último guardado, sincronizable con la cuenta. El menú distingue abandonar de salir; la campaña abandonada no puede reanudarse, pero admite empezar otra en ese espacio. Las demás campañas y los logros se conservan.
- En partidas competitivas activas, abandonar concede la victoria al rival; en Odisea cooperativa interrumpe la expedición sin ganador. Si ya hubo un resultado se conserva. Se detiene la producción y se invalidan las operaciones pendientes. El resultado queda en el historial. Cancelar una invitación sin aceptar invalida el código. Disponible también fuera del propio turno.
- No se requieren cambios de configuración de Firebase para partidas privadas. Actualizar ambos dispositivos antes de usar el abandono; para el árbitro opcional, se actualizó el código y sería necesario desplegarlo.
- Validación: 31 pruebas del motor; Chromium individual (12 campañas y recorrido de 40 mundos), actualización PWA, integración y transacciones privadas contra Firestore emulado; Chromium con dos pantallas móviles (cancelar confirmación, abandono confirmado, historial, invitación invalidada), y sincronización de abandono individual entre dispositivos simulados.
- Pendiente: unificación de los demás paneles y verificación en dispositivos físicos.

---

# Imperium 3.1.1 · Confirmación de venta

- Un único diálogo de confirmación para vender propiedades en individual y multijugador, con nombre, nivel, precio del 80 %, efecto según el tipo de instalación y foco inicial en Cancelar. No se envía ninguna orden al abrir o cancelar. Antes de confirmar se comprueba que la propiedad y el contexto siguen siendo los mismos; se mantiene la validación transaccional existente. No cambia el formato de datos, las reglas ni Firebase.
- Pruebas: 30 casos del motor, cancelación y confirmación de venta en Chromium (individual y móvil multijugador contra Firestore emulado), recarga y actualización PWA. Pendiente comprobar en dispositivos físicos.

---

# Imperium 3.1.0 · Ampliaciones territoriales

- Terrenos iniciales: 3; ampliación de un terreno por vez con precio cuadrático sobre Mercado orbital local, hasta una cota técnica de 30 por sector y 2.400 adicionales por campaña individual. No se modifican las partidas existentes hasta adquirir una ampliación. Capacidad ligada al territorio, conserva parcelas al vender inmuebles; validación de copias y transferencia, precios calculados por motor y acción transaccional privada. Catálogo y panel de ampliación común a ambas modalidades. IA utiliza capacidad disponible, sin nuevas compras automáticas de parcelas.
- Validación: 30 pruebas del motor (60 combinaciones de modo/mapa/ritmo/dificultad, capacidad, saldo, transferencia y ofertas obsoletas); Chromium individual (ampliación, cuarto inmueble, copia, recarga, venta y regresiones de 12 campañas y 40 mundos); PWA desde 2.1; Firestore emulado con dos móviles, ampliación y recarga, sincronización de campañas ampliadas. Pendiente: dispositivos reales y partidas prolongadas. No se modifican reglas ni servicios de Firebase.
- Otros paneles todavía pendientes de unificación visual: esta entrega se centra en terrenos.

---

# Imperium 3.0.4 · Catálogo de propiedades compartido

- La campaña individual y el multijugador utilizan un único renderizador de catálogo, con ocho categorías, tarjetas, iconos, costos y prestaciones por nivel. Se conserva el filtro en cada encuentro durante las actualizaciones; las partidas de economía clásica mantienen su catálogo de 18 propiedades. Las propiedades adquiridas usan las tarjetas y los controles de la campaña individual, conservando sus alquileres y operaciones entre jugadores.
- Criterio de UX: compartir interfaz para mecánicas equivalentes; agregar diferencias únicamente cuando una modalidad las necesita (turnos, diplomacia, defensa, sincronización y ritmo de producción). No se modifican recursos, guardados ni Firebase.
- Pruebas: 28 del motor; categorías y construcción solar en dos móviles simulados con Firestore, cambio de tema y ausencia de desbordamiento, conservación del filtro tras orden confirmada, campañas y actualización PWA. Pendiente verificación física.

---

# Imperium 3.0.3 · Ejército y recursos visibles en multijugador

- Resumen de recursos fijo al desplazarse, con el aviso de conexión integrado sin solapamiento. Ejército con el mismo componente de efectivos que en campaña individual, total con reservas propias, reclutamiento separado y movilización completa o parcial. Se conservan los campos al recibir actualizaciones y se calculan límites y precios con el saldo confirmado. No cambia el modelo de datos ni Firebase.
- Pruebas: 28 del motor, Chromium (12 campañas y Odisea de 40 mundos), actualización offline desde 2.1 y dos móviles simulados de 320/390 px con Firebase emulado, comprobando el resumen fijo, los límites, asignación, retirada, total, reclutamiento y recarga. Pendiente prueba en móviles físicos.

---

# Imperium 3.0.2 · Energía de arranque

- Cuatro unidades de capacidad básica en campañas nuevas, por imperio y mundo; igualdad entre jugadores, incluso en invitaciones abiertas. El marcador de creación se conserva en guardados, copias, sincronización y viajes. Sin otorgar energía retroactiva ni cambiar la economía de la IA.
- Las viviendas y bancos pueden comenzar a funcionar sin central; la academia y las instalaciones de mayor carga requieren ampliar la red. No cambia la configuración de Firebase.
- Validación: 28 pruebas del motor; 36 combinaciones iniciales de duelos y 40 mundos por variante de Odisea; Chromium verificó 12 campañas individuales, Odisea de 40 mundos, copias, actualización desde 2.1, reapertura offline y reparación de caché. Firestore emulado: integración, partidas privadas, dos pantallas móviles, concurrencia y sincronización de campañas. Pendiente: comprobar en dos dispositivos físicos con cuentas reales.

---

# Imperium 3.0.1 · Previsión de combate

- Se refrescan los efectivos y probabilidades durante la negociación cuando llegan refuerzos de la academia, sin descartar el diálogo por un cambio legítimo de tropas.

---

# Imperium 3.0.0 · Economía energética y niebla de guerra

- Motor común para la red, formación y desarrollo de Custodia; 22 propiedades, prioridades, suspensión, presupuestos, metas de desarrollo, ingresos y 48 logros. Ver [ECONOMIA.md](ECONOMIA.md).
- Guardados clásicos individuales: migración al abrir, liquidación previa, autonomía eléctrica limitada al inmueble previo y conservación de cursos pagados. Encuentros existentes: migración por consentimiento mutuo. Sin nuevos servicios ni cambios de reglas.
- Pruebas del motor: 27 casos (incluyen combinaciones de dificultad, mapa y ritmo; fracciones, niebla, defensa, migración, concurrencia lógica, IA y 40 mundos de ambas Odiseas en línea). Emulador de Firestore: permisos, transacciones, dos órdenes simultáneas, cierre de ronda, sincronización, recuperación y conflicto de campañas. Chromium con SDK conectado al emulador e identidades simuladas: dos pantallas móviles, invitación, QR, turnos, construcción solar y recarga. Prueba de actualización 2.1.0 → 3.0.0 en cuatro campañas, caché y perfil offline.
- Pendiente: prueba con dos cuentas reales de Google en dispositivos físicos, medir equilibrio de partidas humanas prolongadas, cuotas reales y accesibilidad completa (Lighthouse/W3C no ejecutados). Las simulaciones de 40 mundos usan escenarios preparados y no sustituyen una partida normal de principio a fin.

---

# Imperium 2.2.0 · Duelos de confianza sin árbitro

- Referencia revisada: El Numerito utiliza salas privadas en Realtime Database, UID anónimo, escucha de cambios y lógica en el cliente. Se conserva Firestore en Imperium para evitar una segunda base de datos.
- Motor compartido entre Node.js y navegador, construido con esbuild; transacciones por partida y revisión, historial atómico, hora de Firestore y límite de 20 invitaciones en 24 horas. El modo privado es predeterminado en las tres modalidades y las dos Odiseas.
- Las partidas anteriores con árbitro, sus reglas y sus méritos validados se conservan. El catálogo distingue logros privados de los confirmados por el árbitro.
- Mientras ambas aplicaciones están cerradas no hay proceso que publique resultados privados o envíe avisos externos. Se liquidan los hitos al volver; el árbitro sigue disponible para ejecución en segundo plano y validación independiente. No se adopta Blaze.
- En producción: publicar nuevas reglas de Firestore, aceptar v2.2.0 en dos dispositivos, iniciar sesión con Google y crear un duelo con la opción de árbitro desmarcada. Queda la prueba final con las cuentas reales de Google.

---

# Imperium 2.1.0 · Seguimiento del 19 de diciembre de 2026

## Cambios y verificación

- Perfiles por cuenta de Google, migración con copia local, sincronización de las cuatro campañas y preferencias, revisiones, elección de conflictos y recuperación. Se mantiene el perfil local sin conexión.
- 44 logros en siete categorías. Los resúmenes del árbitro aportan el progreso en línea y recuperan los premios de 2.0. Los datos individuales no se usan para decidir resultados en línea.
- Turnos asincrónicos predeterminados, plazo por turno opcional, avisos dentro del juego y envío opcional por FCM. Se conserva el tiempo real con y sin defensa diferida.
- Pasaron las 20 pruebas del motor y de los logros, las pruebas de reglas y concurrencia, y los ensayos en Chromium con usuarios simulados. Se probaron ambas resoluciones de conflictos, la descarga de una copia, el cierre de sesión y la cola de avisos con envío simulado.
- Se comprobó el paso de 2.0 a 2.1 conservando las cuatro campañas, la reparación de caché, la reapertura de un perfil vinculado sin internet y las campañas individuales con reloj simulado.

## Pendiente en producción

- Publicar las reglas, actualizar el árbitro y probar con cuentas reales según [MULTIJUGADOR.md](MULTIJUGADOR.md). Para los avisos externos, configurar la clave pública y comprobar la entrega en cada plataforma.
- Medir las cuotas de Firestore con actividad real, latencia, consumo de almacenamiento y equilibrio. Probar voces y suspensión en teléfonos reales.

---

# Archivo de Imperium 2.0.0 · Sustituido por 2.1.0

## Cambios

- Duelo privado y dos Odiseas en línea. Las órdenes se procesan en Node.js con Firebase Admin y transacciones de Firestore. La guía de configuración está en [MULTIJUGADOR.md](MULTIJUGADOR.md).
- El juego individual conserva sus cuatro claves de guardado, las copias de formato 2 y sus 21 logros. Se agregó el campo opcional de formación automática.
- La PWA incluye los estilos, controles y generador QR. El SDK web 13.5.1 se carga al abrir el modo en línea. Las campañas locales no dependen de Google.

## Verificación local

- Pasaron 16 pruebas del motor, incluida la progresión con objetivos preparados de los 40 mundos en ambas variantes, los plazos, las transferencias y los refuerzos conjuntos.
- Las pruebas con el emulador de Firestore verificaron permisos, concurrencia, rechazos de órdenes repetidas, vencimiento autónomo y revancha. Dos navegadores móviles con identidades simuladas completaron una invitación, transferencia, cambio de turno, contratación y recarga.
- Pasaron la suite individual, el salto de 1.6 a 2.0 con cuatro campañas, la reapertura offline y la reparación de caché.

## Pendiente en el entorno real

- Publicar las reglas en el proyecto exclusivo de Imperium, autorizar las cuentas, ejecutar el árbitro y verificar Google desde dos teléfonos. No se habilitó facturación.
- Medir cuotas, latencia y equilibrio en partidas largas. La escala objetivo inicial es un grupo privado. La notificación es interna, sin avisos push.
- Las campañas individuales y los logros individuales siguen en cada dispositivo. En las Odiseas en línea, los mundos previos conservan la contribución económica fijada al partir.

---

# Imperium 1.6.0 · Seguimiento del 19 de diciembre de 2026

## Cambios y compatibilidad

- Se preservan los identificadores, las rentas y las inversiones de los tres inmuebles originales. El catálogo se amplía a 18 tipos. El presupuesto permite mejorar un edificio, un mundo o todos los mundos sin modificar el saldo hasta confirmar.
- Se conservan los 13 logros originales. El control de sectores, alquileres y nivel 3 reconoce las colonias anteriores. Se agregan Ciudad diversa, Barrio modelo, Corredor inmobiliario, Embajada, Muralla, Doble corona, Red de colonias y Primera promoción.
- Cada campaña guarda su último informe de ausencia, el curso militar pagado y la referencia de ingresos para los objetivos. Son campos opcionales en las copias de formato 2. Las versiones anteriores del juego pueden rechazar copias nuevas.
- Los edificios se completan de inmediato. El curso es la producción con plazo. Se cobra al encargarlo y se incorpora una única vez al reclamar los soldados.

## Verificación

Ejecutar `python tools/release.py` y `node tests/imperium.cjs` con Chromium y Playwright. Se puede indicar la ruta del navegador con `IMPERIUM_CHROME`.

- Se comprobaron las condiciones de los 21 logros, la compra, alquiler, venta y mejora de todos los tipos, la cancelación, el presupuesto parcial, los precios de colonias previas y la restauración del resumen.
- Se simularon dos campañas con ingresos independientes, un curso mientras el juego estaba cerrado, la vuelta desde segundo plano y la repetición del cobro. Se validaron las 40 metas económicas con sectores preparados y reloj acelerado, además de la ruta militar completa y las campañas individuales.
- Se ensayó el cambio de 1.5 a 1.6 con cuatro partidas, el inicio offline y la reparación de un recurso al reconectar.

## Seguimiento

Probar en teléfonos físicos las voces y la suspensión del sistema. Contrastar el tiempo de juego real en los mundos avanzados con las pruebas aceleradas. El guardado sigue siendo local y se basa en la hora del dispositivo.

---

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

## 24/12/2026 · 3.4.2
- Migración al pie fijo de PWA-Standards 1.6: versión, compartir y búsqueda manual; preferencias, instalación, contacto y diagnóstico sin conexión en un diálogo independiente. Se reutilizan los controles anteriores y se reserva la altura real del pie.
- Pruebas: revisión de estructura y versión; verificar CI y comprobación visual en navegador antes de certificar. No modificado el almacenamiento ni el motor.
