# Imperium

Juego futurista individual contra la computadora. Abrí index.html o serví esta carpeta en HTTPS para instalar la PWA. En GitHub Pages usá main y la raíz del repositorio. En Android abrí la URL publicada en Chrome y elegí Instalar aplicación. Para desarrollo local ejecutá `python -m http.server` y abrí http://localhost:8000.

## Campañas y guardado

Cada mundo guarda una campaña independiente. Tierra usa regiones reales, Países ficticios tiene las fronteras fijas de Nerea y Mundo aleatorio genera un mapa al comenzar una partida nueva. Al continuar una partida aleatoria, volvés al mismo mapa.

Tocá "Menú" para cambiar de mundo. Elegí una campaña y tocá "Continuar". Para reiniciarla, elegí "Nueva campaña" en ese mundo y confirmá con "Reemplazar y jugar". Los otros dos guardados se conservan. Las partidas en curso siguen acumulando producción y alquileres según el reloj local, incluso mientras jugás en otro mundo. La IA solo avanza cuando jugás en su campaña.

Las rutas indican los ataques disponibles. Ganás al conquistar los 15 sectores y perdés si te quedás sin territorios. El resultado queda guardado. Con "Ver resultado" podés volver al mapa y consultar el informe final hasta que decidas empezar de nuevo en ese mundo.

Desde la versión 1.3.0, Imperium importa en el mundo correspondiente la última campaña que conserve el navegador, incluso si terminó. Las partidas reemplazadas antes de actualizar no se pueden recuperar. Los guardados son locales, sin cuenta ni sincronización entre dispositivos. Borrar los datos del sitio elimina las tres campañas.

## Dificultad y refuerzos

Elegí la dificultad al iniciar la campaña o cambiala desde el selector del mapa. Los cambios durante la partida influyen en los turnos siguientes. Las partidas anteriores a la versión 1.2.0 continúan en Normal.

| Dificultad | Primera guarnición vecina | Refuerzos de la IA por turno | Por sector adicional de la IA | Por sector independiente |
| --- | ---: | ---: | ---: | ---: |
| Fácil | 50 | 60 | 8 | 5 |
| Normal | 70 | 120 | 15 | 10 |
| Difícil | 90 | 220 | 25 | 18 |
| Extremo | 120 | 350 | 40 | 30 |

La IA distribuye los refuerzos entre sus territorios y prioriza las fronteras. Las guarniciones que acaban de perder soldados en una batalla conservan el remanente de ese combate. Si la IA anuncia una ofensiva, podés reclutar o retirar trabajadores antes de elegir "Resolver defensa". El ataque queda pendiente aunque cierres el juego. La defensa se resuelve por diferencia sin generar otro turno.

Al superar tu máximo histórico de soldados por encima de 200, cada territorio rival recibe refuerzos adicionales. Los porcentajes de ese incremento son del 25, 45, 60 y 75 % para la IA y del 15, 30, 42 y 55 % para las zonas independientes, en orden creciente de dificultad. La pantalla de reclutamiento anticipa esas cantidades. Reponer bajas o reasignar trabajadores no vuelve a generar refuerzos. También se aplica a tropas incorporadas por rendición y al abrir por primera vez una partida de una versión previa.

## Rendición y combate

Al elegir "Atacar", se abre un diálogo con los defensores. Podés cancelar sin perder el turno. Si enviás la propuesta, la guarnición decide si se rinde. La probabilidad figura en pantalla y aumenta con la ventaja de tus tropas en armas. Las guarniciones de la IA suelen ofrecer más resistencia que las independientes.

Si aceptan, obtenés el sector y todos los defensores se suman a tus tropas disponibles. Podés asignarlos al trabajo o mantenerlos en armas. Si rechazan la propuesta, el combate empieza en el acto y se resuelve por diferencia. Con 200 en armas contra 50, una victoria militar te deja con 150. Si los defensores se rinden sin combatir, pasan a tus filas y quedan 250. Los trabajadores se mantienen aparte. El informe muestra las bajas y la respuesta rival por separado. Repetir el diálogo no altera el resultado.

## Música, voces y efectos

La pista original "Pulso orbital" (160 BPM, 96 segundos) se reproduce en bucle mientras jugás. Se pausa cuando volvés al menú o dejás la aplicación en segundo plano. La PWA guarda la pista para usarla sin conexión. En "Audio" podés probarla desde el menú, ajustar su volumen o silenciarla. Las voces y los efectos empiezan desactivados y se pueden activar por separado.

En "Audio" podés elegir y probar una voz para tu mando y otra para los defensores. La opción automática prioriza el español de Argentina y, si hay otra voz en español, la usa para los defensores. Las voces disponibles dependen del dispositivo y del navegador. Para jugar sin conexión, elegí voces locales. Si la voz elegida no está disponible, el juego intenta usar una alternativa sin borrar tu preferencia.

La narración de acciones incluye compras, alquileres, reclutamiento, cambios de tareas e informes. Podés desactivarla y mantener los diálogos. Los efectos de sonido se generan en el dispositivo y tienen su propio interruptor. Las preferencias se guardan por navegador, aparte de la partida. Si la lectura falla, el juego sigue en modo texto.

## Economía

Empezás con 800 monedas y ganás 140 por minuto (120 de base y 20 por el primer sector). Cada nuevo sector suma 20 por minuto y cada soldado que trabaja aporta 4. Los alquileres del hábitat, el mercado orbital y la torre solar generan 60, 180 y 420 monedas por minuto, respectivamente. El saldo se muestra cada medio segundo y también se acumula con el juego cerrado.

Podés reclutar por cantidad o tocar "Máx." para ver cuántos soldados podés comprar a 10 monedas por soldado. Con 20.000 monedas podés reclutar 2.000.

Podés vender un inmueble libre o alquilado por el 80 % del precio de compra. Al confirmar, cobrás la renta generada hasta ese instante y el valor de venta. El contrato termina y el terreno queda libre.

## Cartografía

La Tierra usa costas simplificadas de Natural Earth (dominio público) vía https://github.com/topojson/world-atlas (countries-110m). Las divisiones militares son ficticias.

Para actualizar la caché, incrementá la versión en sw.js y en el pie de index.html.
