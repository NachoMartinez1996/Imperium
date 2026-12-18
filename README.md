# Imperium

Juego futurista individual contra la computadora. Abrí index.html o serví esta carpeta en HTTPS para instalar la PWA. En GitHub Pages usá main y la raíz del repositorio. En Android abrí la URL publicada en Chrome y elegí Instalar aplicación. Para desarrollo local ejecutá `python -m http.server` y abrí http://localhost:8000.

Cada campaña tiene 15 sectores. Elegí la Tierra, Nerea o una distribución aleatoria de fronteras. Las rutas indican los ataques disponibles. La IA responde tras cada ofensiva y no ataca en ausencia del jugador. La producción y los alquileres se calculan por tiempo transcurrido con el reloj local. Una sola partida por navegador y origen, sin cuenta ni sincronización. Borrar los datos del sitio elimina la partida.

## Economía

Empezás con 800 monedas y ganás 140 por minuto (120 de base y 20 por el primer sector). Cada nuevo sector suma 20 por minuto y cada soldado que trabaja aporta 4. Los alquileres del hábitat, el mercado orbital y la torre solar generan 60, 180 y 420 monedas por minuto, respectivamente. El saldo se muestra cada medio segundo y también se acumula con el juego cerrado.

La versión 1.0.1 duplica los ingresos y mantiene los precios y las partidas guardadas.

## Cartografía

La Tierra usa costas simplificadas de Natural Earth (dominio público) vía https://github.com/topojson/world-atlas (countries-110m). Las divisiones militares son ficticias.

Para actualizar la caché, incrementá la versión en sw.js y en el pie de index.html.
