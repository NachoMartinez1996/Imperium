# Imperium

Juego futurista individual contra la computadora. Abrí index.html o serví esta carpeta en HTTPS para instalar la PWA. En GitHub Pages usá main y la raíz del repositorio. En Android abrí la URL publicada en Chrome y elegí Instalar aplicación. Para desarrollo local ejecutá `python -m http.server` y abrí http://localhost:8000.

Cada campaña tiene 15 sectores. Elegí la Tierra, Nerea o una distribución aleatoria de fronteras. Las rutas indican los ataques disponibles. La IA responde tras cada ofensiva y no ataca en ausencia del jugador. La producción y los alquileres se calculan por tiempo transcurrido con el reloj local. Una sola partida por navegador y origen, sin cuenta ni sincronización. Borrar los datos del sitio elimina la partida.

## Rendición y combate

Al elegir "Atacar", se abre un diálogo con los defensores. Podés cancelar sin perder el turno. Si enviás la propuesta, la guarnición decide si se rinde. La probabilidad figura en pantalla y aumenta con la ventaja de tus tropas en armas. Las guarniciones de la IA suelen ofrecer más resistencia que las independientes.

Si aceptan, obtenés el sector y todos los defensores se suman a tus tropas disponibles. Podés asignarlos al trabajo o mantenerlos en armas. Si rechazan la propuesta, el combate empieza en el acto y se resuelve por diferencia. Con 100 soldados contra 70, una rendición te deja con 170 y una victoria militar con 30. Tras la resolución, el rival juega su turno. Repetir o copiar el diálogo no altera el resultado.

## Voces y efectos

En "Audio" podés elegir y probar una voz para tu mando y otra para los defensores. La opción automática prioriza el español de Argentina y, si hay otra voz en español, la usa para los defensores. Las voces disponibles dependen del dispositivo y del navegador. Para jugar sin conexión, elegí voces locales. Si la voz elegida no está disponible, el juego intenta usar una alternativa sin borrar tu preferencia.

La narración de acciones incluye compras, alquileres, reclutamiento, cambios de tareas e informes. Podés desactivarla y mantener los diálogos. Los efectos de sonido se generan en el dispositivo y tienen su propio interruptor. Las preferencias se guardan por navegador, aparte de la partida. Si la lectura falla, el juego sigue en modo texto.

## Economía

Empezás con 800 monedas y ganás 140 por minuto (120 de base y 20 por el primer sector). Cada nuevo sector suma 20 por minuto y cada soldado que trabaja aporta 4. Los alquileres del hábitat, el mercado orbital y la torre solar generan 60, 180 y 420 monedas por minuto, respectivamente. El saldo se muestra cada medio segundo y también se acumula con el juego cerrado.

La versión 1.0.1 duplica los ingresos y mantiene los precios y las partidas guardadas.

## Cartografía

La Tierra usa costas simplificadas de Natural Earth (dominio público) vía https://github.com/topojson/world-atlas (countries-110m). Las divisiones militares son ficticias.

Para actualizar la caché, incrementá la versión en sw.js y en el pie de index.html.
