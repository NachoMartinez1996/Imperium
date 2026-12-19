# Imperium 2.0.0 · Cómo jugar desde dos celulares

El juego individual sigue funcionando sin conexión. Los duelos requieren conexión, una cuenta de Google distinta por jugador y un árbitro de confianza. GitHub Pages entrega la aplicación. Firebase identifica a los jugadores, conserva las órdenes, publica los estados y guarda el historial. Una computadora con Node.js ejecuta el árbitro. Los teléfonos pueden estar en redes diferentes.

## 1. Preparar Firebase una sola vez

1. Abrí [la consola de Imperium](https://console.firebase.google.com/project/museofamiliar/overview). El identificador interno es `museofamiliar`.
2. En Authentication verificá que Google esté habilitado y que en Configuración → Dominios autorizados figure `nachomartinez1996.github.io`.
3. Abrí Firestore Database → `(default)` → Reglas. Conservá una copia del texto actual. Seleccioná todo el contenido de [firestore.rules](https://raw.githubusercontent.com/NachoMartinez1996/Imperium/main/firestore.rules), copialo y reemplazá el contenido del editor. Tocá "Publicar". Las reglas están pensadas para este proyecto exclusivo de Imperium.
4. Conservá Spark y la base existente de São Paulo. No hace falta activar Hosting, Cloud Functions, Scheduler, Storage ni Analytics. Si aparece una propuesta para cambiar a Blaze, cancelala.

## 2. Autorizar a los dos jugadores

1. En cada celular abrí [Imperium](https://nachomartinez1996.github.io/Imperium/). Comprobá que el pie indique v2.0.0 o una versión posterior. Si ya estaba instalado, aceptá la actualización cuando aparezca. Evitá borrar los datos del sitio porque ahí viven las campañas individuales.
2. Tocá "Duelo de imperios" y "Entrar con Google". La primera vez es normal que muestre un UID y un aviso de acceso pendiente. Usá una cuenta distinta en cada equipo. Si el navegador bloquea la ventana, permití las ventanas emergentes del dominio y volvé a tocar el botón.
3. En Authentication → Usuarios buscá los dos correos y copiá sus UID. Comparalos con lo que muestra el juego. El UID es el identificador de la cuenta, distinto del correo y del código de partida.
4. En Firestore Database → Datos elegí "Iniciar colección". Escribí exactamente `mpAccess`. En "ID del documento" pegá el primer UID, sin usar el ID automático.
5. Agregá un campo llamado `enabled` de tipo **boolean** con valor **true**. Guardá. Dentro de la misma colección usá "Agregar documento" para repetirlo con el segundo UID y el mismo campo. No escribas "true" como texto.
6. En cada celular tocá "Reintentar". Deberían aparecer "Crear partida" y "Unirse". Para quitarle el acceso a una cuenta cambiá su campo a **false**. No borres su historial ni edites sus saldos.

## 3. Encender el árbitro

Solo se hace en una computadora de confianza, con internet. No hace falta abrir puertos, tener IP pública ni contratar alojamiento. Mantené la computadora despierta, con la hora sincronizada. Cualquiera con acceso de administrador al proyecto o a las credenciales del servidor podría modificar los datos. Reservá ese acceso al operador.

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

## 4. Probar el primer duelo

1. Desde el primer celular creá un duelo de la Tierra por turnos, sin IA ni cartas. Elegí nombre, color y emblema. La pantalla debe mostrar el código y el QR. Si queda en "Esperando al árbitro", comprobá la terminal.
2. Compartí el enlace en privado o escaneá el QR con el segundo celular. También podés entrar por "Unirse" y pegar el código. Elegí otro nombre y color. El primer invitado autorizado ocupa la plaza y cierra la invitación.
3. Comprobá que ambos tengan 800 monedas y 100 soldados. En Diplomacia proponé transferir 100 monedas. Antes de aceptar los saldos deben seguir iguales. Después deben quedar en 700 y 900. Cerrá el turno del primer jugador, reclutá con el segundo y recargá la página. Al volver a "Mis duelos" debería mantenerse el estado.
4. Para ensayar los plazos creá un segundo duelo en tiempo real con defensa y elegí una hora. Las partidas son independientes. Para evitar gastar cuota indefinidamente en pruebas, configurá también una duración total.

## Reglas de juego y decisiones de equilibrio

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
- El resultado permanece registrado aunque ambos elijan seguir jugando. En juego libre se recupera la última capital del eliminado. Una revancha requiere dos votos, invierte el orden de salida y crea otro encuentro. El historial y las notificaciones se conservan mientras permanezcan los documentos del proyecto.

## Datos, seguridad y costos

| Ruta | Uso y permisos |
| --- | --- |
| `mpAccess/{uid}` | Autorización administrada desde la consola. |
| `mpOrders/{uid}` | Un único buzón por cuenta. El jugador envía una intención con secuencia creciente y hora de Firestore. El servidor confirma o explica el rechazo. |
| `mpGames/{id}` | Estado privado del árbitro con versión, jugadores, economía, tropas, cartas y plazos. |
| `mpTimers/{id}` | Próximo vencimiento. El árbitro escucha los cambios y programa los cálculos. |
| `mpUsers/{uid}/matches/{id}` | Resumen individual de una partida. Solo lectura para su titular. |
| `…/view/current` | Proyección del tablero para esa cuenta. El ejército y saldo rivales se muestran con espionaje o alianza y al cierre. |
| `…/history/{revision}` | Registro permanente por bloques, con consulta paginada. |

Las reglas cierran todas las demás rutas. El [SDK administrativo usa IAM](https://firebase.google.com/docs/firestore/security/get-started). El servidor valida la pertenencia, las cantidades, los plazos, el turno, la versión y las condiciones de las ofertas. Guarda la orden confirmada, las dos vistas, el registro y el estado en una transacción. Si otra orden se adelantó, revisá el estado antes de repetir la acción. Nunca se usa el reloj de un celular para autorizar un movimiento. El tiempo mostrado de ausencia y la última consulta son locales a cada equipo.

Si perdés conexión, esperá la reconexión y consultá el último estado confirmado. Una orden que nunca llegó a Firestore no entra en el plazo. Las acciones en línea no se simulan sin conexión. Las copias locales de campañas individuales no incluyen los duelos.

El [plan Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) tiene [cuotas](https://firebase.google.com/docs/firestore/quotas). Un encuentro real activo sin acciones usa unos 288 ciclos diarios, normalmente entre 1.728 y 2.304 escrituras diarias más las órdenes y demás vencimientos. Un duelo por turnos sin plazo no genera ciclos automáticos. Revisá Firestore → Uso y mantené pocas partidas reales simultáneas. Al superar la cuota se puede interrumpir el juego. La lista de acceso está pensada para un grupo privado de confianza. Antes de abrirlo al público hacen falta controles de abuso y pruebas de carga. No se contrató ningún servicio adicional.

## Verificación técnica

Desde el repositorio ejecutá `python tools/balance.py` si cambian los mapas o el catálogo y `python tools/release.py` si cambian recursos de la PWA. El servidor usa una copia generada de las funciones puras de estrategia.

```sh
cd server
npm ci
npm test
```

Para probar la integración se necesita el emulador de Firestore en `127.0.0.1:8080` y Chromium. En la raíz se puede iniciar con `firebase emulators:start --only firestore --project demo-imperium`. En otra terminal, desde `server`, definí `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` e `IMPERIUM_CHROME` con la ruta del navegador. Ejecutá `npm run integration` y luego `node browser.cjs`. La prueba de integración limpia los datos del proyecto de demostración en el emulador. Ambos programas exigen un host local. El navegador simula las identidades de Google y ejecuta el SDK web contra el emulador.

La suite individual se ejecuta desde la raíz con `node tests/imperium.cjs` y Playwright. Queda pendiente la prueba real de Google y de las voces en teléfonos, así como medir el equilibrio de campañas extensas con personas y el consumo real del proyecto.
