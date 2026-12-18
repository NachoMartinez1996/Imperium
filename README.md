# Imperium · Conquista orbital

[Jugar a Imperium](https://nachomartinez1996.github.io/Imperium/)

Juego futurista individual contra la computadora. Para instalarlo en Android, abrí el enlace en Chrome y tocá "Instalar Imperium". En iPhone o iPad, abrilo en Safari y elegí Compartir y "Agregar a inicio". El pie de página informa si están disponibles los archivos necesarios para jugar sin conexión.

## Cuatro campañas independientes

- **Tierra** usa costas reales y divisiones militares ficticias.
- **Países ficticios** tiene las fronteras fijas de Nerea.
- **Mundo aleatorio** genera un mapa nuevo al reiniciar la campaña y conserva ese mismo mapa al continuar.
- **Odisea** empieza en la Tierra, sigue por Nerea y Asteria y continúa con mundos generados al azar. La dificultad determina la duración del recorrido.

Cada campaña tiene su propio guardado. Tocá "Menú" para cambiar de campaña y "Continuar" para retomar una. Para reiniciar una partida, elegí "Nueva campaña" y confirmá "Reemplazar y jugar". Solo se reemplaza la seleccionada. Las anteriores a 1.4.0 conservan su progreso y quedan en su última dificultad.

En Odisea, al completar una etapa podés revisar el resultado antes de avanzar. El siguiente mapa empieza con una base. Conservás las monedas, el ejército, los trabajadores, las colonias, los inmuebles, las mejoras, los alquileres y las estadísticas. Los territorios anteriores siguen produciendo. Administralos desde el selector de mundo en Propiedades o revisá sus mapas finales en Estadísticas. Los rivales aumentan sus guarniciones y refuerzos en cada etapa. Si perdés el último sector del mundo actual, termina la campaña.

## Dificultad

Se elige al iniciar la campaña y queda fija. La tabla muestra los precios en monedas y el refuerzo base por turno en el primer mundo.

| Nivel | Mundos de Odisea | Soldado | Hábitat | Mercado orbital | Torre solar | Refuerzos de la IA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fácil | 10 | 7 | 240 | 600 | 1.200 | 60 |
| Normal | 20 | 10 | 300 | 750 | 1.500 | 120 |
| Difícil | 30 | 14 | 390 | 975 | 1.950 | 220 |
| Extremo | 40 | 20 | 510 | 1.275 | 2.550 | 350 |

La IA concentra sus refuerzos cerca de las fronteras. También se refuerzan los independientes. Cuando superás tu máximo de soldados por encima de 200, los rivales movilizan defensores adicionales. Antes de reclutar, podés ver cuánto aumentaría cada guarnición. Reponer bajas y reasignar trabajadores no disparan esa respuesta.

## Dos caminos a la victoria

**Militar.** Al dominar los 15 sectores ganás automáticamente. Atacá un sector conectado por una ruta. Si acepta la rendición, los defensores se suman a tus filas. Si la rechaza, los ejércitos combaten por diferencia. Con 200 en armas contra 50 quedan 150. Los trabajadores se mantienen al margen. Podés reclutar o retirar trabajadores antes de resolver un ataque de la IA.

**Económica.** Desde "Objetivos" podés declarar la victoria al controlar al menos 8 sectores y tener 6 propiedades alquiladas de nivel 2 o 3 en el mundo actual, además de cumplir estas metas simultáneas. Primero resolvé cualquier defensa pendiente.

| Dificultad | Renta local por minuto | Reserva de monedas |
| --- | ---: | ---: |
| Fácil | 800 | 5.000 |
| Normal | 1.500 | 10.000 |
| Difícil | 2.400 | 18.000 |
| Extremo | 3.600 | 30.000 |

Cada mundo posterior de Odisea aumenta la renta requerida en 100 por minuto y la reserva en el 50 % de la meta inicial. Podés combinar vías de victoria durante el viaje. El informe de cada etapa y el resultado final quedan accesibles en el juego.

## Ejército, producción y construcción

En "Ejército" escribí una cantidad entera positiva y tocá "Asignar" para pasar soldados al trabajo o "Retirar" para que vuelvan a combatir. También podés movilizarlos a todos. El reclutamiento tiene un campo independiente, con precio total y botón "Máx.".

Empezás con 800 monedas y 100 soldados. Ganás 120 monedas por minuto más 20 por sector y 4 por trabajador. Cada sector admite tres propiedades. Los alquileres de nivel 1 producen 60, 180 o 420 monedas por minuto según el inmueble. La mejora al nivel 2 cuesta el 60 % del precio base y duplica la renta inicial. La mejora al nivel 3 cuesta el precio base y triplica la renta inicial. Al vender, recuperás el 80 % de lo invertido, con las mejoras incluidas. Se conserva el precio histórico de los edificios anteriores a esta actualización.

La producción se calcula con el reloj del dispositivo y sigue mientras la campaña está en curso, incluso al cerrar el juego o cambiar de campaña. La IA solo actúa durante tus turnos. Los resultados definitivos quedan congelados.

## Logros, estadísticas y copias

Los 13 logros se conservan en el dispositivo aunque reinicies una campaña. Las estadísticas muestran combates, bajas, rendiciones, defensas, producción, gastos, alquileres y ventas. Las partidas migradas conservan sus turnos. Los contadores nuevos registran las acciones a partir de la actualización.

En "Ajustes" podés descargar las partidas y los logros en un archivo JSON. Para restaurar, importá la copia y elegí las campañas. Se valida el archivo completo, se combinan los logros y se guarda una copia previa local. Las campañas no seleccionadas quedan intactas. Sin cuentas ni sincronización remota. Borrar los datos del sitio elimina las partidas y copias locales. Guardá el archivo descargado en otro lugar.

## Aplicación y audio

"Compartir" incluye QR local, enlace, mensaje con enlace y el menú para compartir del dispositivo cuando está disponible. Los enlaces apuntan al juego público. "Contacto y sugerencias" permite preparar y copiar un mensaje o abrir el correo. El envío queda a cargo del usuario.

"Ajustes" ofrece tema claro, oscuro o del sistema. La música original "Pulso orbital" (160 BPM, 96 segundos) se reproduce en bucle y se pausa en segundo plano. Podés regularla desde "Audio" y activar efectos, voces y narración de acciones por separado. Para escuchar diálogos sin conexión, elegí voces locales.

## Desarrollo y publicación

Serví la raíz con `python -m http.server 8000` y abrí [localhost](http://localhost:8000/). En GitHub Pages se publica la raíz de main.

1. Actualizá la versión y el resumen en `pwa-release.json`. Si agregaste o quitaste archivos de la aplicación, ajustá `ASSETS` en `sw.js`.
2. Ejecutá `python tools/release.py` para sincronizar la versión visible, metadatos, historial y huellas SHA-256. Repetilo tras cualquier cambio de los recursos. La instalación rechaza archivos de otra versión.
3. Ejecutá los controles PWA y `node tests/imperium.cjs` con Playwright y Chromium instalados. Podés indicar una ruta de Chromium en la variable `IMPERIUM_CHROME`. El ensayo usa datos locales descartables y un reloj simulado.
4. Publicá todos los archivos juntos. Verificá la actualización, las copias y la reapertura sin conexión. Consultá [PLAN-CIERRE.md](PLAN-CIERRE.md) para los alcances de las pruebas.

Costas de Natural Earth (dominio público), simplificadas a partir de [world-atlas](https://github.com/topojson/world-atlas).
