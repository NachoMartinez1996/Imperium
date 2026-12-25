# Imperium · Conquista orbital

[Jugar a Imperium](https://nachomartinez1996.github.io/Imperium/)

Año 2486. En el puerto de Rosario, una boya repite la señal de tu hermana Vera, desaparecida hace doce años. Te llaman Faro. Tenés cien soldados, 800 monedas y una ruta bloqueada por Custodia, la inteligencia que controla los puertos. Tu expedición empieza a orillas del Paraná.

Podés jugar en solitario contra la computadora o elegir "Duelo de imperios" para jugar desde dos dispositivos. Para sincronizar campañas, entrá con Google. Los duelos privados funcionan directamente con Firebase. El árbitro externo es opcional para partidas con validación independiente y ejecución en segundo plano. Consultá la [guía de configuración](MULTIJUGADOR.md). La modalidad recomendada espera el turno del rival sin exigir que estén conectados a la vez. Para instalarlo en Android, abrí el enlace en Chrome y tocá "Instalar Imperium". En iPhone o iPad, abrilo en Safari y elegí Compartir y "Agregar a inicio". El pie de página informa si están disponibles los archivos para jugar sin conexión.

## Campañas individuales

**Novedad de 3.4.5.** Los avisos push pueden informar cambios de turno, defensas pendientes y batallas resueltas en partidas privadas cuando el servicio externo de notificaciones está conectado. No incluyen datos de la partida y no alteran su funcionamiento.\n\n**Novedad de 3.4.4.** Las ofensivas contra jugadores pueden retirarse mientras estén pendientes, incluso fuera de turno. Los soldados regresan sin combatir, pero el ataque sigue consumiendo la acción militar. La retirada se confirma y se sincroniza atómicamente, sin afectar batallas resueltas.


**Novedad de 3.4.3.** El reclutamiento multijugador permite hasta 1.000 millones de soldados por orden, limitado por el saldo real y la seguridad numérica. «Máx.» utiliza los recursos disponibles. El tope de un millón de trabajadores es independiente.

**Novedad de 3.4.0.** Las campañas individuales y multijugador comparten mapa ampliable, navegación, recursos, tarjetas de propiedades, academia, reclutamiento, objetivos y estadísticas. Se conservan los controles propios de cada modalidad.

**Novedad de 3.3.0.** Al abandonar un duelo, elegí entre vaciar tus territorios o conservar su infraestructura y dejar una guarnición en la capital. El otro jugador puede continuar conquistando, o completar la Odisea por su cuenta.

**Novedad de 3.2.0.** Abandoná cualquier campaña o duelo mediante confirmación. Las campañas individuales conservan su último guardado sin producir; los duelos competitivos conceden la victoria al rival, las expediciones cooperativas se cierran sin ganador y las invitaciones pendientes se pueden cancelar.

**Novedad de 3.1.1.** Confirmación obligatoria antes de vender inmuebles, con cancelación y consecuencias de la venta tanto en individual como en multijugador.

**Novedad de 3.1.0.** Ampliá cualquier territorio propio comprando terrenos adicionales a precios progresivos; conservá las propiedades existentes y utilizá las parcelas liberadas al vender.

**Novedad de 3.0.4.** Catálogo por categoría compartido entre partidas individuales y multijugador, con las prestaciones de cada nivel y tarjetas de propiedades coherentes.

**Novedad de 3.0.3.** En multijugador, el resumen de recursos acompaña el desplazamiento y Ejército distingue los efectivos en armas, trabajadores y reservas. Movilización y reclutamiento funcionan como en individual.

**Novedad de 3.0.2.** Las nuevas campañas comienzan con 4 unidades de capacidad eléctrica básica por imperio y mundo; las existentes se conservan.

**Novedad de 3.0.0.** La academia forma soldados automáticamente si tiene energía, sin alquilarla ni pagar cursos. Construí centrales, viviendas, industrias y bancos; gestioná prioridades eléctricas y probá la niebla de guerra al crear un duelo. Consulta [la economía y migración](ECONOMIA.md).


- **Tierra** usa costas reales y divisiones militares ficticias.
- **Países ficticios** tiene las fronteras fijas de Nerea.
- **Mundo aleatorio** genera un mapa al comenzar y lo conserva al continuar.
- **Odisea** es un recorrido de 40 mundos. Va de la Tierra a Nerea y Asteria, y después a 37 mundos de fronteras aleatorias.

Hay cuatro guardados independientes. Tocá "Menú" para cambiar de campaña y "Continuar" para retomar una. "Reemplazar y jugar" reinicia solo la seleccionada. En las primeras tres campañas elegís la dificultad al empezar. En Odisea se determina por el mundo en el que estás.

## Odisea

Cada tramo dura diez mundos. Incluso dentro del mismo tramo cambian el precio de los soldados, las construcciones, las mejoras, los alquileres, la producción, las metas y las fuerzas enemigas. Estos importes en monedas corresponden al inicio de cada tramo.

| Mundos | Dificultad | Soldado | Hábitat | Alquiler del hábitat por minuto | Transbordador |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 a 10 | Fácil | 7 | 240 | 54 | 100.000 |
| 11 a 20 | Normal | 23 | 600 | 82 | 1.783.000 |
| 21 a 30 | Difícil | 47 | 1.326 | 119 | 7.770.000 |
| 31 a 40 | Extremo | 80 | 2.652 | 164 | 20.538.000 |

**Antes de ganar**, consultá "Objetivos" para ver cuánto cuesta el próximo viaje, cuánto te falta y una estimación del tiempo de ahorro con tus ingresos actuales.

**Después de ganar**, elegí "Seguir jugando" para administrar tus propiedades, reclutar y, si ganaste por economía, completar la conquista militar. Podés volver al resultado con el botón junto a la victoria. Tu última base queda protegida después de ganar. Las demás siguen en disputa.

**Cuando decidas partir**, comprá el transbordador desde el resultado. La compra queda guardada aunque vuelvas al mapa o cierres el juego. Confirmá el despegue cuando estés listo. Cada uno de los 39 viajes consume un transbordador. El último cuesta 31.986.000 monedas. En el mundo 40 podés seguir jugando después del desenlace.

Los soldados, trabajadores, monedas y estadísticas pasan al siguiente mundo. Cada colonia anterior sigue produciendo con sus propias tarifas. Podés construir, mejorar, alquilar y vender en esos mundos desde "Propiedades". Sus mapas quedan en "Estadísticas". Al despegar se cierran las batallas del mundo que dejás.

### Bitácora y cartas de viaje

Cada mundo tiene un capítulo y cada sector un relato. Los primeros tres mapas tienen historias locales propias. En los demás se combinan testimonios de cada tramo con un objeto de la historia del planeta. Desde "Bitácora" podés volver a los capítulos, sectores y cartas anteriores.

Hay 18 cartas de viaje. Una carta modifica el saldo, los soldados en armas o la guarnición de Custodia al llegar a cada nuevo mundo. Se priorizan las cartas menos usadas y se excluyen las que no tendrían efecto. Podés recibir, por ejemplo, un pago por transportar correo o perder tropas que se quedan en una estación de relevo. El juego guarda el efecto exacto con el mapa. Volver a abrirlo o escuchar la narración no vuelve a aplicarlo.

## Dos caminos a la victoria

**Militar.** Ganás al dominar los 15 sectores. Atacá un sector conectado por una ruta. Si acepta rendirse, sus defensores se suman a tus filas. Si rechaza la oferta, los ejércitos combaten por diferencia. Con 200 en armas contra 50 quedan 150. Los trabajadores se mantienen al margen.

**Económica.** Desde "Objetivos" podés declarar la victoria. En una campaña individual y al principio de Odisea necesitás al menos 8 sectores y 6 propiedades alquiladas de nivel 2 o 3 en el mundo actual. Al mismo tiempo debés alcanzar la renta local y la reserva de monedas indicadas. Primero resolvé cualquier defensa pendiente. En las campañas de un solo mundo se aplican estos valores.

| Nivel | Soldado | Hábitat | Mercado orbital | Torre solar | Ingresos locales por minuto | Reserva de monedas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fácil | 7 | 240 | 600 | 1.200 | 800 | 5.000 |
| Normal | 10 | 300 | 750 | 1.500 | 1.500 | 10.000 |
| Difícil | 14 | 390 | 975 | 1.950 | 2.400 | 18.000 |
| Extremo | 20 | 510 | 1.275 | 2.550 | 3.600 | 30.000 |

En Odisea los requisitos crecen con los precios, la dificultad y el avance de la expedición. La reserva considera también el mayor ingreso por minuto registrado al llegar a un mundo. Se fija al entrar y tiene un límite para evitar que aumentar la producción haga inalcanzable la victoria. Para partidas anteriores se toma como primer registro el ingreso al retomar. Estas son las metas mínimas.

| Mundo | Sectores | Alquileres mejorados | De ellos al nivel 3 | Ingresos locales por minuto | Reserva mínima |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 8 | 6 | 0 | 800 | 5.000 |
| 11 | 9 | 11 | 3 | 4.421 | 231.790 |
| 21 | 10 | 16 | 6 | 14.531 | 1.631.701 |
| 31 | 11 | 22 | 10 | 34.448 | 5.956.020 |
| 40 | 12 | 27 | 13 | 62.951 | 12.161.390 |

## El turno de Custodia

La IA actúa al resolverse un ataque o cuando elegís "Pasar turno". Busca rutas hacia tus fronteras y da prioridad a tus sectores con edificios. Puede atacar incluso con menos soldados. Podés reclutar y retirar trabajadores antes de resolver la defensa. Si perdés una zona, también perdés sus propiedades. Perder la última base antes de la victoria termina la campaña.

Las guarniciones dependen de la dificultad, la etapa, la posición del sector y el tamaño de tu ejército al llegar. La IA y los independientes se refuerzan por turno. Si superás tu máximo de soldados por encima de 200, los rivales movilizan defensores adicionales. Antes de reclutar podés ver cuánto aumentará cada guarnición. Reponer bajas y reasignar trabajadores no disparan esa respuesta.

## Ejército, producción y construcción

En "Ejército" escribí una cantidad entera positiva y tocá "Asignar" para pasar soldados al trabajo o "Retirar" para que vuelvan a combatir. También podés movilizarlos a todos. El reclutamiento tiene un campo independiente, con precio total y botón "Máx.".

Al empezar ganás 120 monedas por minuto más 20 por sector y 4 por trabajador. Cada sector empieza con tres terrenos y admite ampliaciones pagas progresivas. La mejora al nivel 2 cuesta el 60 % del precio local de construcción y la del nivel 3 cuesta el precio completo. La renta depende del inmueble y del nivel. Al vender recuperás el 80 % del dinero invertido, incluidas las mejoras.

La producción usa el reloj del dispositivo y sigue al cerrar el juego, cambiar de campaña o ganar. La derrota detiene la producción. La IA espera tu turno.

## Propiedades y actividad durante la ausencia

Hay 22 tipos de inmuebles de vivienda, comercio, turismo, industria, energía, formación, finanzas e investigación. El catálogo muestra el costo, ingresos o capacidad de cada nivel y el consumo energético. Las instalaciones productivas necesitan energía.

"Mejorar al máximo posible" calcula cuántos niveles podés pagar. También podés elegir todos los inmuebles de un mundo o de toda la campaña. El presupuesto prioriza los contratos activos y luego los edificios disponibles. En cada grupo recorre los inmuebles un nivel por ronda, del más barato al más caro. Al confirmar se cobra exactamente lo presupuestado, aunque haya entrado más dinero. Las obras son instantáneas.

Construí una academia militar y una central que la alimente. La academia de nivel 1 forma 6 soldados por minuto; las de nivel 2 y 3, 12 y 18 respectivamente. En Odisea escala con el avance. Podés suspenderla o desactivar la formación desde Ejército. Los cursos previamente pagados se conservan hasta su finalización; el reclutamiento inmediato continúa disponible.

Cada campaña conserva su último resumen de ausencia desde un segundo. Se abre solo a partir de 30 segundos o si hubo logros o egresados. Muestra el tiempo, ingresos por fuente, egresados, logros y defensas pendientes. La acreditación se basa en el reloj local y el último instante liquidado. El resumen es de consulta y leerlo no genera otra acreditación.

## Logros, estadísticas y copias

El catálogo conserva los 21 logros individuales originales y reúne 44 desafíos por categoría. Los 24 generales admiten progreso individual y en línea cuando corresponde. Los 20 exclusivos en línea admiten logros privados y logros validados por el árbitro, con su origen identificado. El historial individual registra hasta 250 movimientos recientes por campaña, además de la bitácora y las estadísticas. Las estadísticas muestran combates, bajas, rendiciones, defensas, producción, gastos, alquileres y ventas. Las partidas de versiones anteriores conservan los turnos y las inversiones ya realizadas. Una Odisea antigua pasa a la dificultad de su mundo y mantiene el mapa actual. Los viajes ya hechos quedan saldados. Si completaste una ruta anterior de 10, 20 o 30 mundos, podés continuar desde esa victoria.

En "Ajustes" podés descargar las campañas y los 21 logros del formato clásico en un archivo JSON. Para restaurar, importá la copia y elegí las campañas. Se admiten las copias de las versiones 1.4, 1.5 y 1.6. Se valida el archivo completo, se combinan los logros y se guarda una copia previa local. Las campañas no seleccionadas quedan intactas. Al vincular el perfil, los guardados individuales se sincronizan automáticamente. Si dos equipos avanzaron por separado, elegí desde el botón de la nube y descargá la otra versión desde las copias de conflictos. Borrar los datos del sitio elimina las partidas y copias locales. Guardá el archivo descargado en otro lugar.

## Aplicación y audio

"Compartir" incluye QR local, enlace, mensaje con enlace y el menú para compartir del dispositivo cuando está disponible. Los enlaces apuntan al juego público. "Contacto y sugerencias" permite preparar y copiar un mensaje o abrir el correo. El envío queda a cargo del usuario.

"Ajustes" ofrece tema claro, oscuro o del sistema. La música original "Pulso orbital" (160 BPM, 96 segundos) se reproduce en bucle y se pausa en segundo plano. Podés regularla desde "Audio" y activar efectos, voces y narración de acciones por separado. Con "Leer" podés escuchar el texto de la pantalla y con "Parar" detenés la lectura. Para escuchar historias y diálogos sin conexión, elegí voces locales en el dispositivo.

## Desarrollo y publicación

Serví la raíz con `python -m http.server 8000` y abrí [localhost](http://localhost:8000/). En GitHub Pages se publica la raíz de main.

1. Actualizá la versión y el resumen en `pwa-release.json`. Si agregaste o quitaste archivos de la aplicación, ajustá `ASSETS` en `sw.js`.
2. Ejecutá `python tools/release.py` para sincronizar la versión visible, metadatos, historial y huellas SHA-256. Repetilo tras cualquier cambio de los recursos. La instalación rechaza archivos de otra versión.
3. Ejecutá los controles PWA y `node tests/imperium.cjs` con Playwright y Chromium instalados. Podés indicar una ruta de Chromium en la variable `IMPERIUM_CHROME`. El ensayo usa datos locales descartables y un reloj simulado.
4. Publicá todos los archivos juntos. Verificá la actualización, las copias y la reapertura sin conexión. Consultá [PLAN-CIERRE.md](PLAN-CIERRE.md) para los alcances de las pruebas.

Costas de Natural Earth (dominio público), simplificadas a partir de [world-atlas](https://github.com/topojson/world-atlas).
