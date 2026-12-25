# Imperium 3.0.0 · Tu cuenta, tus campañas y los duelos

**Actualización:** si ya jugabas en 2.2.1 y publicaste sus reglas, no cambies nada en Firebase. Actualizá ambos dispositivos. El creador elige niebla de guerra; las nuevas partidas privadas usan energía. En encuentros anteriores, ambos deben aceptar la migración desde el tablero. [Economía y migración](ECONOMIA.md).

El juego individual sigue funcionando sin conexión. Los duelos privados requieren internet y una cuenta de Google distinta por jugador. GitHub Pages entrega la aplicación y Firestore sincroniza las partidas. Por defecto se usa el motor del juego en el navegador y no hace falta dejar una computadora encendida.

## Arquitectura y modalidades

Tomamos como referencia [El Numerito](https://github.com/NachoMartinez1996/ElNumerito), que utiliza Firebase Realtime Database, autenticación anónima, un código de invitación y lógica ejecutada en cada navegador. Imperium conserva Firestore y Google, porque están configurados y permiten recuperar todas las partidas y logros al cambiar de dispositivo.

| Modalidad | Privada sin árbitro (predeterminada) | Con árbitro externo (opcional) |
| --- | --- | --- |
| Por turnos | La partida espera indefinidamente o hasta el plazo elegido. Se cierra cada ronda mediante las órdenes confirmadas. | Igual, con validación independiente y avisos externos opcionales. |
| Tiempo real | La producción y los acontecimientos se acreditan según el tiempo transcurrido cuando alguien vuelve a abrir la partida o da una orden. Con la partida abierta, se actualiza periódicamente. | El árbitro publica los resultados aunque ambos teléfonos estén cerrados. |
| Tiempo real con defensa | Al volver, se resuelven primero los vencimientos con las defensas preparadas y la fecha de vencimiento original. Una respuesta tardía no recupera ese plazo. | El árbitro resuelve y publica las defensas en sus vencimientos. |

En todas las combinaciones se conserva Duelo, Odisea competitiva y Odisea cooperativa, el mismo motor de batallas, economía y diplomacia y los 48 logros. Con ambos dispositivos cerrados no hay ejecución de turnos ni batallas en segundo plano en las partidas privadas. El estado se recupera al abrir el encuentro, procesando el tiempo en orden; tras una ausencia larga puede requerir varios segundos. Si el servicio Node del árbitro está encendido con la versión actualizada, también escucha cambios de partidas privadas y envía avisos push de cambio de turno, defensa pendiente y batalla resuelta. No ejecuta ni modifica esas partidas: solo observa sus revisiones y envía avisos genéricos. Sin ese servicio conectado, las partidas privadas siguen funcionando, pero no reciben avisos push autónomos. No se requieren Cloud Functions ni Scheduler.

Las nuevas partidas se crean sin árbitro. Las partidas con árbitro ya existentes continúan por esa vía; si usás un árbitro propio requiere actualizar su motor para aplicar 3.0.0.

La diferencia de seguridad es explícita. Las reglas impiden leer partidas activas ajenas, apropiarse de una plaza ya ocupada, saltar revisiones o cambiar el historial anterior. Las invitaciones contienen códigos aleatorios de 96 bits y sólo permiten acceder a una sala que aún está esperando. El propio motor controla los saldos, plazos, turnos y consentimiento de propuestas. Los participantes de una partida privada pueden inspeccionar o modificar su estado compartido mediante herramientas de desarrollo, incluso ver información que el tablero oculta. Está pensada para personas de confianza. Para juego competitivo con desconocidos, validación independiente, secretos militares y avisos externos, elegí el árbitro. Los logros de ambas opciones se muestran en la misma cuenta, distinguiendo los privados de los validados por el árbitro.

## 1. Preparar Firebase una sola vez

1. Abrí [la consola de Imperium](https://console.firebase.google.com/project/museofamiliar/overview). El identificador interno es `museofamiliar`.
2. En Authentication verificá que Google esté habilitado y que en Configuración → Dominios autorizados figure `nachomartinez1996.github.io`.
3. Abrí Firestore Database → `(default)` → Reglas. Conservá una copia del texto actual. Seleccioná todo el contenido de [firestore.rules](https://raw.githubusercontent.com/NachoMartinez1996/Imperium/main/firestore.rules), copialo y reemplazá el contenido del editor. Tocá "Publicar". Las reglas están pensadas para este proyecto exclusivo de Imperium.
4. Conservá Spark y la base existente de São Paulo. No hace falta activar Hosting, Cloud Functions, Scheduler, Storage ni Analytics. Si aparece una propuesta para cambiar a Blaze, cancelala.

## 2. Continuar tu campaña en otro dispositivo

1. Empezá en el celular donde más avanzaste. Abrí [Imperium](https://nachomartinez1996.github.io/Imperium/) en el mismo navegador o aplicación de siempre. Aceptá la actualización a v3.0.0. Conservá los datos del sitio. Como respaldo adicional podés descargar una copia desde "Ajustes".
2. Tocá el botón de la nube, elegí "Entrar con Google" y comprobá el correo. Si tenés guardados anteriores, elegí "Vincular y conservar el original". Se copian al perfil de esa cuenta. "Mantener separados" permite seguir usando esos guardados al salir. Para transferirlos más adelante podés descargar la copia desde el perfil local e importarla desde el perfil de Google.
3. Esperá a que aparezca "Sincronizado" con fecha y hora. En la computadora entrá con la misma cuenta. Esperá la descarga antes de tocar "Continuar". Si solo querés las campañas del celular y te ofrece vincular guardados de la computadora, elegí "Mantener separados". La sesión se recupera al volver a abrir la aplicación.
4. Para jugar sin internet en otro equipo, abrí primero el juego en línea y verificá la sincronización y el estado de la descarga en el pie de página. Si jugaste sin conexión, al recuperarla abrí Imperium y dejalo sincronizar antes de cambiar de equipo. Los cambios pendientes permanecen en ese dispositivo, separados por cuenta. Si borrás sus datos antes de sincronizar, podés perderlos. Las copias locales quedan en el navegador incluso al salir. Usá perfiles de navegador separados en equipos compartidos.
5. Si aparece "Elegí entre dos versiones", tocá la nube. Si estás jugando, guardá y volvé al menú con el botón del aviso. Compará el avance y elegí "Usar este equipo" o "Usar la nube" para cada diferencia. Se archiva la otra versión antes de confirmar. Desde "Ver copias de conflictos" podés descargarla. Para recuperar una campaña importá el archivo desde "Ajustes". Las copias de preferencias se pueden consultar como texto.
6. Para jugar con otra persona, cada jugador usa su propia cuenta de Google verificada. El acceso es automático. Los documentos anteriores con `enabled` en verdadero pueden quedarse. Si necesitás bloquear una cuenta, en "Datos" creá o editá solo su documento `mpAccess/{uid}` con `enabled` de tipo boolean en falso. Esto restringe su acceso en línea, incluidas sus campañas en la nube.

La sincronización individual funciona directamente con Firebase, incluso con el árbitro apagado. Cada campaña viaja completa, con sus recursos, objetivos, estadísticas, propiedades, curso, reloj de producción, historial y mundos anteriores. Se comparan revisiones y el contenido del último guardado confirmado. Dos versiones divergentes nunca suman sus saldos. La simulación individual sigue usando el reloj local. El límite de sincronización es de 850.000 bytes por guardado. Se sincronizan el tema, el audio y el último mundo seleccionado. La disponibilidad de cada voz depende del dispositivo.

"Logros" reúne 44 desafíos, con filtro de categoría, requisitos, modalidades, progreso y fecha. Los mejores valores y las primeras fechas se combinan sin repetir premios. Las partidas sin árbitro registran sus propios logros, mientras el árbitro escribe los validados en los resúmenes protegidos. Al actualizar, recupera los antiguos a partir de las partidas y usa la fecha del último estado si faltaba la original. Los avances individuales son editables por el dueño de la cuenta y nunca acreditan méritos exclusivos en línea.

## 3. Encender el árbitro (solo para partidas con árbitro)

Si elegiste la opción con árbitro, usá una computadora de confianza, con internet. No hace falta abrir puertos, tener IP pública ni contratar alojamiento. Mantené la computadora despierta, con la hora sincronizada. Cualquiera con acceso de administrador al proyecto o a las credenciales del servidor podría modificar los datos. Reservá ese acceso al operador.

1. Instalá [Node.js de 22 o posterior](https://nodejs.org/), [Git](https://git-scm.com/downloads) y [Google Cloud CLI](https://cloud.google.com/sdk/docs/install).
2. Abrí una terminal. Ejecutá cada línea por separado. Si ya tenés el repositorio actualizado, abrí su carpeta `server` y comenzá por `npm ci --omit=dev`.

```sh
git clone https://github.com/NachoMartinez1996/Imperium.git
cd Imperium/server
npm ci --omit=dev
gcloud auth application-default login
npm start
```

3. Para el inicio de sesión de la terminal, elegí la cuenta administradora del proyecto en el navegador de esa computadora. Esto guarda [credenciales locales de Google](https://cloud.google.com/docs/authentication/set-up-adc-local-dev-environment). Para una instalación permanente preferí una identidad dedicada con [acceso de usuario de Cloud Datastore](https://firebase.google.com/docs/firestore/security/iam) limitado a este proyecto. Los jugadores no necesitan permisos IAM. No subas archivos de credenciales a GitHub ni los pegues en el chat.
4. Dejá la terminal abierta. Al iniciar aparece "Imperium • Árbitro activo en museofamiliar". Si luego aparece un error de permisos, revisá la cuenta de Google y sus permisos en ese proyecto. Confirmá el funcionamiento creando una partida. En futuros arranques, desde la carpeta `server` basta con `npm start` mientras las credenciales sigan vigentes.
5. Si apagás el árbitro, las órdenes recibidas por Firestore quedan pendientes. Al volver, recupera los plazos en orden temporal. La publicación de resultados se retrasa mientras esté apagado. Para recibirlos al vencer el plazo con ambas aplicaciones cerradas, dejalo conectado. Si se corta la escucha y el proceso sale, reinicialo. Para operar sin supervisión configurá el reinicio del proceso con el administrador de servicios de tu sistema.

Si ya usabas el árbitro 2.0, detenelo con Ctrl+C. Desde la carpeta `Imperium` ejecutá estas líneas para actualizarlo. Asegurate de que quede en ejecución solamente la versión nueva.

```sh
git pull --ff-only
cd server
npm ci --omit=dev
npm start
```

## 4. Probar el primer duelo

1. Desde el primer celular creá un duelo de la Tierra por turnos, sin IA ni cartas. Elegí nombre, color y emblema. Dejá desmarcado "Usar árbitro externo". La pantalla debe mostrar el código y el QR sin encender ninguna computadora. Si elegiste la opción anterior y queda en "Esperando al árbitro", comprobá la terminal.
2. Compartí el enlace en privado o escaneá el QR con el segundo celular. También podés entrar por "Unirse" y pegar el código. Elegí otro nombre y color. El primer invitado autorizado ocupa la plaza y cierra la invitación.
3. Comprobá que ambos tengan 800 monedas y 100 soldados. En Diplomacia proponé transferir 100 monedas. Antes de aceptar los saldos deben seguir iguales. Después deben quedar en 700 y 900. Cerrá el turno del primer jugador, reclutá con el segundo y recargá la página. Al volver a "Mis duelos" debería mantenerse el estado.
4. En cualquier momento, incluso durante el turno rival, cada participante puede cambiar el color desde el selector junto a los nombres de los imperios. No consume acciones ni modifica el turno. El color que se abandona queda libre para el otro jugador; nunca se puede elegir el color que el rival esté usando en ese momento.
5. Para ensayar los plazos creá un segundo duelo en tiempo real con defensa y elegí una hora. Las partidas son independientes. Para evitar gastar cuota indefinidamente en pruebas, configurá también una duración total.

## 5. Avisos de turno

Dentro de la aplicación, "Tu turno" aparece automáticamente al recibir el cambio. Para comprobarlo, cerrá el segundo celular, terminá el turno desde el primero y volvé a abrir el segundo. El botón lleva a "Mis duelos".

Para avisos del sistema con la aplicación cerrada en partidas con árbitro, configurá [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging/web/get-started) una sola vez. Es opcional.

1. En la consola de Firebase abrí el engranaje → Configuración del proyecto → Cloud Messaging → Configuración web → Certificados de envío web. Usá el par existente o generá uno. Copiá únicamente la clave pública.
2. En Firestore → Datos creá la colección `mpConfig` y el documento `notifications`. Agregá el campo `vapidKey` de tipo string, pegá la clave pública y guardá. Es un documento para todo el proyecto.
3. Verificá que las API de Firebase Cloud Messaging HTTP v1 y FCM Registration estén habilitadas para el proyecto. La identidad del árbitro debe tener permiso para [enviar mensajes](https://firebase.google.com/docs/cloud-messaging/send/v1-api) en el proyecto. Mantené las credenciales de administración fuera de la PWA.
4. En cada equipo tocá la nube → "Activar avisos externos para duelos con árbitro" y aceptá el permiso del navegador. Se registran hasta cinco dispositivos por cuenta. El sexto reemplaza al registro más antiguo. Podés desactivarlos desde el mismo botón.
5. Con el árbitro conectado, cerrá la aplicación en el equipo que espera y terminá el turno rival. El aviso abre "Mis duelos". La entrega depende del permiso, el navegador, la conexión y el sistema operativo. Si falla un envío, el turno permanece en el juego.

## Reglas de juego y decisiones de equilibrio

- "Por turnos · Recomendado" viene seleccionado. El valor inicial de cero horas permite esperar indefinidamente. Si configurás de 1 a 720 horas por turno y el jugador se queda sin tiempo, pierde. En cooperación se termina sin victoria. El plazo total es independiente y tiene prioridad si ambos vencen juntos.

- Un ciclo es una ronda de dos turnos o cinco minutos reales. Por turnos se acredita la producción al terminar la ronda. En tiempo real el servidor calcula la fracción transcurrida al recibir una orden y al llegar a un vencimiento. El saldo visible indica el último cálculo confirmado. "Actualizar saldo" permite consultarlo antes del próximo ciclo.
- En cada turno podés realizar una acción militar. Una ofensiva humana por turno queda pendiente hasta la defensa del rival, que puede movilizar o reclutar primero. En tiempo real inmediato rige la política elegida en Ejército. Con plazo, la respuesta debe llegar a Firestore antes del vencimiento. El valor inicial es ocho horas y admite de una a 72. Una ofensiva pendiente por atacante. Con cero defensores se evacúa.
- Los soldados enviados dejan la reserva. Un empate agota los dos contingentes y conserva el sector para quien lo defendía. Los supervivientes vuelven a estar disponibles. Cuando se ofrece rendición a un territorio independiente o de Custodia, la posibilidad de aceptación depende de las fuerzas y el nivel.
- Cada sector admite tres inmuebles. Se mantienen los 18 tipos y los tres niveles del juego individual. El alquiler entre imperios adelanta el precio total y cede la renta al inquilino por los ciclos pactados. Un inmueble alquilado a otro jugador queda protegido durante el contrato. La venta de una propiedad transfiere el edificio a un terreno del comprador. La de un territorio incluye sus inmuebles. No se pueden vender capitales. Un préstamo cobra el interés total al vencimiento y descuenta la deuda pendiente de los saldos disponibles en los ciclos siguientes.
- La academia alquilada de mayor nivel forma 100, 200 o 300 soldados por ciclo con un 20 % de descuento. El curso se cobra al comenzar. Desactivar la automatización deja terminar el ya pagado. El límite de trabajadores en línea es de un millón por jugador.
- Las treguas, los pactos de no agresión y la paz suspenden ataques mutuos y devuelven las expediciones pendientes. La alianza también comparte inteligencia y permite reservar apoyo para un ataque conjunto. El aliado que completa el ataque obtiene el sector y las bajas se reparten proporcionalmente. Si no se usa el apoyo en dos ciclos, vuelve a la reserva. En cooperación los dos son aliados permanentes. Se pueden adjuntar instrucciones breves a las propuestas.
- Las nueve cartas de la Providencia tienen una oportunidad de aparecer cada cuatro rondas o seis ciclos reales. Los efectos temporales duran tres ciclos. Incluyen voluntarios, fondos de reconstrucción y corredores comerciales. Custodia crece y puede lanzar ataques automáticos cada tres ciclos. En cooperación aumentan las guarniciones y las metas económicas.
- En duelo se gana por dominio militar total o por eliminación del rival cuando está habilitada la victoria militar. Si solo se admite la económica, las capitales quedan protegidas. "Militar o económica" permite ganar por cualquiera de las dos vías. La economía requiere tres cierres consecutivos de ronda o 15 minutos de cumplimiento continuo desde que el motor registra las metas. Una defensa pendiente interrumpe el cómputo.
- La duración total se cuenta desde la incorporación del invitado. Si vence sin ganador, se compara en orden el mundo, su finalización, los sectores, los ingresos, el dinero y las tropas. Si todo coincide hay empate. En cooperación el plazo vencido sin completar el viaje queda registrado sin victoria.
- En Odisea se empieza en la Tierra. La dificultad aumenta en los mundos 11, 21 y 31. En la carrera cada uno completa 14 sectores sin ocupar la capital ajena o cumple las metas económicas habilitadas. En cooperación se suman los sectores y recursos de ambos. Cada imperio compra un transporte por viaje. En cooperación se despega juntos. Al partir, las colonias anteriores aportan la renta consolidada de ese momento. El archivo multijugador conserva sus acontecimientos. La gestión individual de antiguas colonias sigue disponible en las campañas locales.
- El resultado permanece registrado aunque ambos elijan seguir jugando. En juego libre se recupera la última capital del eliminado. Una revancha requiere dos votos, invierte el orden de salida y crea otro encuentro. El historial se conserva mientras permanezcan los documentos del proyecto. Los avisos push son efímeros y dependen de que el servicio de notificaciones esté conectado.

## Datos, seguridad y costos

| Ruta | Uso y permisos |
| --- | --- |
| `mpAccess/{uid}` | Bloqueo opcional administrado desde la consola. |
| `mpUsers/{uid}/solo/{slot}` | Cuatro campañas, logros individuales, tema, audio y selección. Lectura y escritura del titular con revisión consecutiva y fecha del servidor. |
| `mpUsers/{uid}/recovery/{id}` | Copias de conflictos. El titular puede crearlas y leerlas. |
| `mpUsers/{uid}/devices/{0…4}` | Registros de avisos de cada cuenta. |
| `mpConfig/notifications` | Clave pública de avisos. Solo lectura para jugadores. |
| `mpNotices`, `mpQuota` y `mpMaintenance` | Cola de avisos, contador de invitaciones y migración de logros. Solo el árbitro. |
| `privateGames/{id}` | Estado compartido de confianza, miembros fijos, revisión consecutiva y hora de Firebase. |
| `privateGames/{id}/history/{rev}` | Historial inmutable, confirmado en la misma transacción. |
| `privateClock/{uid}` | Hora de Firestore para calcular plazos. |
| `privateQuota/{uid}` | Límite de 20 invitaciones en 24 horas por cuenta. |\n| `privateNotices/{event}` | Deduplicación de avisos push genéricos de partidas privadas. Solo el servicio externo. |
| `mpOrders/{uid}` | Un único buzón por cuenta. El jugador envía una intención con secuencia creciente y hora de Firestore. El servidor confirma o explica el rechazo. |
| `mpGames/{id}` | Estado privado del árbitro con versión, jugadores, economía, tropas, cartas y plazos. |
| `mpTimers/{id}` | Próximo vencimiento. El árbitro escucha los cambios y programa los cálculos. |
| `mpUsers/{uid}/matches/{id}` | Resumen individual de una partida. Solo lectura para su titular. |
| `…/view/current` | Proyección del tablero para esa cuenta. El ejército y saldo rivales se muestran con espionaje o alianza y al cierre. |
| `…/history/{revision}` | Registro permanente por bloques, con consulta paginada. |

Las reglas cierran todas las demás rutas. El [SDK administrativo usa IAM](https://firebase.google.com/docs/firestore/security/get-started). En la modalidad con árbitro, el servidor valida la pertenencia, las cantidades, los plazos, el turno, la versión y las condiciones de las ofertas. Guarda la orden confirmada, las dos vistas, el registro y el estado en una transacción. Si otra orden se adelantó, revisá el estado antes de repetir la acción. En las partidas de confianza, el mismo motor ejecuta cada orden en una transacción y comprueba la revisión que vio el usuario; Firestore exige que las revisiones sean consecutivas y el historial se confirme a la vez. El reloj de Firebase se consulta antes de aplicar el motor. No se usa el reloj de un celular para calcular los vencimientos de una orden legítima. El tiempo mostrado de ausencia y la última consulta son locales a cada equipo.

Si perdés conexión, esperá la reconexión y consultá el último estado confirmado. Una orden que nunca llegó a Firestore no entra en el plazo. Las acciones en línea no se simulan sin conexión. Las copias locales de campañas individuales no incluyen los duelos.

El [plan Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) tiene [cuotas](https://firebase.google.com/docs/firestore/quotas). Un encuentro con árbitro real activo sin acciones usa unos 288 ciclos diarios, normalmente entre 1.728 y 2.304 escrituras diarias más las órdenes y demás vencimientos. Una partida privada realiza una escritura de reloj y dos escrituras por revisión (estado e historial), y deja de generar ciclos al cerrar los dispositivos. Cuando vuelven se recupera el tiempo por lotes. Se agrega una escritura de contador al crear una invitación. Un duelo por turnos sin plazo no genera ciclos automáticos. Revisá Firestore → Uso y mantené pocas partidas reales simultáneas. Al superar la cuota se puede interrumpir el juego. Se admiten 20 invitaciones nuevas por cuenta en 24 horas en la modalidad privada y 20 por día UTC con árbitro. El buzón acepta una orden cada 300 ms, una vez confirmada la anterior. Con el acceso automático conviene vigilar las cuotas, incluidas las lecturas de resúmenes y los guardados individuales. Antes de una difusión masiva hacen falta pruebas de carga y controles adicionales contra abusos. No se contrató ningún servicio adicional.

## Verificación técnica

Desde el repositorio ejecutá `python tools/balance.py` si cambian los mapas o el catálogo y `python tools/release.py` si cambian recursos de la PWA. El servidor usa una copia generada de las funciones puras de estrategia. Si modificás el motor, sus logros o las funciones compartidas, desde la raíz ejecutá `node tools/build-private.cjs` (requiere instalar primero las dependencias de desarrollo en `server`) y después `python tools/release.py`. El archivo generado `private-engine.js` ya está publicado. Node.js hace falta para construir y probar, y únicamente para ejecutar el juego si elegís el árbitro.

```sh
cd server
npm ci
npm test
```

Para probar la integración se necesita el emulador de Firestore en `127.0.0.1:8080` y Chromium. En la raíz se puede iniciar con `firebase emulators:start --only firestore --project demo-imperium`. En otra terminal, desde `server`, definí `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` e `IMPERIUM_CHROME` con la ruta del navegador. Ejecutá `npm run integration` y `npm run integration:private`. Después ejecutá `IMPERIUM_PRIVATE_TEST=1 node browser.cjs` (sin árbitro) y `node browser.cjs` (con árbitro). La prueba de integración limpia los datos del proyecto de demostración en el emulador. Ambos programas exigen un host local. El navegador simula las identidades de Google y ejecuta el SDK web contra el emulador.

La suite individual se ejecuta desde la raíz con `node tests/imperium.cjs` y Playwright. Queda pendiente la prueba real de Google y de las voces en teléfonos, así como medir el equilibrio de campañas extensas con personas y el consumo real del proyecto.
