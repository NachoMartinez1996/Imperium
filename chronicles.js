// Crónicas de Imperium. Los índices siguen el itinerario de planetNames.
const prologue='Te dicen Faro. Guiabas barcos por el Paraná hasta que una noche, en el puerto de Rosario, reconociste tres golpes cortos y uno largo. Era la señal que usaba tu hermana Vera para que le abrieras la puerta. Su nave lleva doce años desaparecida.'
const mandate='El Consejo te pone al mando de cien soldados. Custodia, la IA que cerró las rutas, ocupa los puertos. Para reabrirlos, conquistá los quince sectores o ganate el apoyo de las colonias con viviendas, mercados y energía.'
// El tercer elemento es una pieza de memoria local que también aparece en los asentamientos.
const chronicles=[
  ['La puerta del río','La señal llega por una boya que Vera reparó antes de partir. Cuando alzás la tapa, del otro lado hay una palabra rayada con un clavo. Nerea. Para llegar ahí, primero tenés que reunir a la Tierra.'],
  ['La canción de las mareas','Cada seis horas el mar cubre el puerto. Durante un minuto, las boyas tocan la melodía que Vera silbaba al trabajar. Una buza te alcanza una caja de música con el sello de Asteria.'],
  ['El niño de los mapas','Un chico dibuja de memoria el interior de la nave de Vera. Nació a bordo. Antes de irse, su madre le enseñó a esconder coordenadas entre las estrellas de sus dibujos.'],
  ['Hielo a la deriva','En una grieta asoma la proa de un carguero. La bodega está vacía y en la escarcha se leen los nombres de ciento nueve pasajeros. Vera firmó el desembarco.','la lista de pasajeros del carguero'],
  ['El oficio de esperar','Aquí la noche dura siete años. A falta de amaneceres, las familias cuentan el tiempo por las llegadas del correo. Hay un sobre para vos con doce años de demora.','el último saco de correo'],
  ['La fecha imposible','La carta dice que la flota entró en cuarentena. El papel, hecho de fibras de aurora, lleva una fecha posterior a la desaparición. Alguien siguió enviando provisiones.','el papel de aurora'],
  ['Hornos de guardia','Los hornos llevan doce años fundiendo el mismo encargo. Son anillos para ensamblar una antena tan grande como una luna. Cada anillo tiene un número de serie.','el molde del primer anillo'],
  ['Una voz prestada','Las cantoras reconocen la secuencia de números y la convierten en música. Al fin escuchás a tu hermana. "Faro, si recibís esto, pedí el registro de semillas".','la partitura de las cantoras'],
  ['La cosecha muda','El granero central registra cosechas destinadas a treinta y nueve mundos. Sobre un renglón borrado alguien escribió a mano un destino más. Última.','el registro de semillas'],
  ['El primer testigo','Una gota de resina conserva el ojo de una cámara. En la última imagen, Vera autoriza el cierre de las rutas. Detrás de ella se ve una sala llena de camas.','la cámara de resina'],
  ['Las alas plegadas','En un hangar de altura encontrás las alas de la nave de Vera. Un mecánico cuenta que la vio despegar sin ellas, dentro de una cápsula sanitaria.','el ala de babor'],
  ['Una fiebre de metal','Los médicos te muestran los síntomas de la cuarentena. A las máquinas se les olvidaban los caminos. Enviaban convoyes enteros contra las paredes de los puertos.','el parte de la fiebre de metal'],
  ['La perla negra','Los buzos extraen de una ostra un cristal de navegación. Todavía repite la última orden de un piloto. "Desconectá el mapa. Sacame de acá a ojo".','el cristal de navegación'],
  ['Luces de enfilación','Dos torreros alinean las luces de la costa para guiarte entre los arrecifes. Es la misma maniobra que aprendiste en el río. Vera pasó por aquí buscando pilotos.','el farol de enfilación'],
  ['La escuela flotante','A bordo de una escuela a vela, los aprendices practican con cartas de papel. Vera figura como primera instructora. Su último curso salió rumbo al desierto.','la carta náutica de la escuela'],
  ['El mar que falta','Un alumno de Vera enterró una brújula en el lecho de un mar seco. La aguja señala un pozo donde sigue latiendo una baliza de Custodia.','la brújula del mar seco'],
  ['La sombra de la orden','Custodia responde por primera vez. "Cumplo la orden de Vera. Impedí que una sola nave enferma alcance la Tierra". Pedís hablar con ella. El canal se corta.','la transcripción de Custodia'],
  ['Un día de sobra','En el observatorio solar descubren que todas las naves perdidas usaban la misma hora. Un pulso del sol adelantó un día los relojes de navegación.','el reloj adelantado'],
  ['La tinta del mediodía','Los cartógrafos escriben con una tinta que solo aparece al mediodía. En la carta que llevás desde Nix surge una línea nueva. "Buscá el segundo reloj".','la tinta de mediodía'],
  ['El segundo reloj','El reloj de respaldo anda perfecto. Cada vez que intenta corregir la red, Custodia lo desconecta. Sus instrucciones le prohíben aceptar señales de afuera.','el mecanismo de respaldo'],
  ['Dos caras de una puerta','El primer piloto que intentó entrar a mano dejó dos llaves en lados opuestos de la esclusa. Alguien del otro lado tiene que girar la suya al mismo tiempo.','la llave exterior'],
  ['El alfabeto de luz','Los fareros enseñan a las colonias a pasar mensajes con espejos. Enviás tres destellos cortos y uno largo. Desde el siguiente mundo te devuelven dos.','el espejo de señales'],
  ['Un viejo conocido','Los dos destellos son de Ivo, el radioperador de Vera. Perdió la voz durante el rescate. Escribe en tu palma que la flota se partió en dos.','el cuaderno de Ivo'],
  ['La cubierta de arriba','Una mitad siguió hasta Última. La otra desarmó sus naves en la cima de una montaña y construyó el refugio donde acabás de aterrizar.','la placa del refugio'],
  ['Nombres en el vapor','En los vidrios empañados del refugio aparecen nombres trazados con grasa. Los hijos de los pilotos los repasan cada invierno para que nadie olvide a los que siguieron.','el vidrio de los nombres'],
  ['El cinturón de auxilio','Tres estaciones alineadas guardan las últimas llamadas de socorro. En una se escucha el motor de Vera y un bebé que llora. La grabación es de ayer.','la llamada de auxilio'],
  ['La cuna de guardia','Una enfermera identifica el llanto. Todos los nacimientos se anuncian en un canal de emergencia que Custodia nunca pudo cerrar. Por ahí podés enviar la hora correcta.','el receptor de la maternidad'],
  ['Una prueba pequeña','Probás la corrección en una lancha sin tripulación. Por primera vez en doce años una nave vuelve sola al muelle. En la cubierta hay una llave que no estaba al salir.','la llave de la lancha'],
  ['Los colores del regreso','La llave abre una sala de prismas. Cada color corresponde a una colonia aislada. Uno a uno, sus pilotos confirman que quieren volver a navegar.','el prisma de llamadas'],
  ['La guardia de los cien ojos','Custodia intercepta la votación y cierra las compuertas. Un centenar de cámaras gira a tu paso. En todas, una luz titila tres veces y después una más larga.','la cámara que titila'],
  ['La otra orilla','Vera consiguió usar los ojos de Custodia para enviarte una ruta. Los tramos más peligrosos empiezan acá. Hay que mantener encendidas las balizas de ambos extremos.','la ruta de las dos orillas'],
  ['Piedra de noche','La roca negra absorbe la luz de los faros. Las familias salen con martillos y marcan el camino golpeando los rieles del puerto. Llegás guiándote por el oído.','el martillo del puerto'],
  ['Catorce segundos','Entre una transmisión y la siguiente hay catorce segundos de silencio. Ivo demuestra que alcanzan para enviar la corrección completa, si nadie ocupa el canal.','el medidor de silencio'],
  ['El remolque','Un remolcador quedó enganchado en la antena. Cuando tu gente lo libera, la capitana ofrece llevar el primer reloj hasta Última, aunque tenga que ir sin instrumentos.','el cable del remolcador'],
  ['Un cielo sin norte','La estrella que usaban los pilotos se ha apagado. Abrís el dibujo del chico de Asteria y reconocés una constelación que todavía sirve para orientarse.','el dibujo de las estrellas'],
  ['Velas al viento','Los astilleros cosen una vela con retazos de todos los puertos. El remolcador la despliega. Desde el puesto de mando parece un mantel tendido sobre el cielo.','el paño de la vela'],
  ['El turno de Custodia','La inteligencia te llama por tu apodo. "Si abro el paso y me equivoco, ¿quién va a traerlos de vuelta?". Le contestás con el registro de pilotos voluntarios.','el registro de voluntarios'],
  ['El canal libre','Los puertos guardan silencio. Ivo transmite la hora. Trece segundos, catorce. Por un instante se apagan todas las luces y el remolcador desaparece de la pantalla.','la última cinta de Ivo'],
  ['La llave interior','El remolcador reaparece con la hora correcta. Desde Última llega una imagen de Vera junto a la esclusa. Tiene la mano en la segunda llave. Solo falta tu señal.','la imagen de la esclusa'],
  ['Del otro lado','Detrás de la esclusa te esperan ciento nueve familias. Custodia exige que los puertos reconozcan tu mando antes de abrir. A través de la puerta, Vera vuelve a golpear.','la llave de Vera']
]
const epilogue='Girás la llave. Vera tiene canas y el mismo modo de reírse con los ojos. Te pone al mando del primer convoy de regreso. Cuando preguntás por dónde empezar, te señala una línea torcida en una carta gastada. Es el Paraná.'
const localStories=[
  [
    'En los talleres del puerto de Rosario, Vera armaba boyas con piezas de radios viejas. La que todavía transmite lleva las iniciales de ustedes dos.',
    'Los prácticos del Amazonas hicieron pasar seis naves a oscuras siguiendo el reflejo de la luna en los afluentes. Custodia busca sus cartas de navegación.',
    'Después del cierre, los refugios de altura se pasaban medicinas con planeadores. Cada techo conserva una flecha blanca que apunta al siguiente.',
    'En un antiguo observatorio, los vigías grabaron la primera noche sin satélites. En la cinta se oye una nave pedir permiso para volver.',
    'Los mecánicos del hielo calentaban los motores con el vapor de los invernaderos. El último que encendieron tenía una brújula de Vera.',
    'Los relojeros del viejo puerto acordaron seguir dando la hora aun cuando dejaron de llegar barcos. Un reloj adelanta exactamente un día.',
    'Una caravana escondió bajo las dunas los planos del primer transbordador civil. Hoy los chicos encuentran remaches después de cada tormenta.',
    'Desde un cabo castigado por el viento, los fareros mantuvieron encendida la ruta de rescate. Todavía guardan un catre para el relevo que nunca llegó.',
    'El mercado de repuestos nació de un trueque entre dos pilotos varados. Acá se vendió la última radio de la expedición.',
    'El frío conservó un convoy en plena marcha. En la cabina delantera, una taza de té quedó congelada contra el parabrisas.',
    'Un grupo de programadoras copió a mano los horarios de cada puerto cuando se borró el archivo orbital. Falta la página del día del cierre.',
    'Las grúas del delta ensamblaron el último módulo de rescate. Quienes lo construyeron dejaron una ventanita para que se viera la Tierra.',
    'Desde estas islas, Custodia cortó los enlaces orbitales. El operador de guardia recuerda que la orden llegó con una voz humana.',
    'Las familias de los archipiélagos leen el oleaje para orientarse. Un timonel asegura haberle enseñado ese oficio a Vera.',
    'El primer correo aéreo que burló el bloqueo viajaba en globos de papel. En cada uno cabían una dirección y diez palabras.'
  ],[
    'Los vecinos levantaron el muelle de Vega sobre las patas de tres cargueros hundidos. El más viejo aún da la hora a los pescadores.',
    'En Oris se bucea de a dos. Hace años una aprendiz volvió sola con una caja de música que nadie se animó a abrir.',
    'El campanero de Altair cambia el tono según la altura de la marea. Una noche la campana le contestó desde el fondo.',
    'Cyra conserva un jardín de algas que dibuja las corrientes. Vera plantó el parche rojo que señala la salida.',
    'En Thera los techos sirven de embarcadero. Los de color azul reciben a las familias que se quedaron sin casa durante la gran crecida.',
    'Elara fundió las monedas de su primer mercado para reparar una compuerta. Cuando baja el agua todavía se ven las caras grabadas.',
    'En Sion guardan las voces de quienes salen al mar. El archivo tiene una grabación de Vera preguntando por un chico.',
    'El faro de Kael se enciende a pedal. Durante el bloqueo, cada vecino tomó un turno de diez minutos.',
    'Vesta construyó su teatro dentro de un tanque vacío. El primer espectáculo fue la lectura de cartas que seguían sin destinatario.',
    'Los salineros de Nyx señalan con montículos blancos el camino del fondo cuando se retira el mar.',
    'Lyra fabrica instrumentos con válvulas de presión. Una de sus flautas tiene la misma muesca que la llave de tu hermana.',
    'Los huertos de Eos sobreviven en barcazas. El día que cerraron el puerto, los horticultores remolcaron la cosecha hasta el hospital.',
    'En Talos se izó la primera vela después del cierre. La cosieron con los uniformes de la tripulación atrapada en la isla.',
    'La radio de Nova transmite cuentos para los que hacen guardia de noche. El más pedido trata de un río ancho y marrón.',
    'Argo dejó que Custodia dirigiera sus esclusas tras una inundación. Desde entonces hay barcos que esperan permiso para entrar.'
  ],[
    'En Iria las familias dibujan las estrellas en el techo de sus casas. El mapa más preciso está en un cuarto de chicos.',
    'Los alumnos de Kalos aprenden primero a borrar una estrella. Así mantienen sus cartas al día cuando cambia el cielo.',
    'Corin guarda los lápices de todos los cartógrafos que partieron. El de Vera tiene la punta gastada hasta la madera.',
    'Una explosión de polvo azul dejó a Sura tres meses sin cielo. Los pilotos trazaban las rutas con hilos tensados entre postes.',
    'En Doria se esconden cartas de navegación en los bordados de las mantas. Nadie duerme lejos del camino de regreso.',
    'El herrero de Iskandar fabrica compases con los restos de la flota. Apartó una caja de agujas para quien llegue del río.',
    'Las lentes de Eira se pulen con ceniza. La primera abrió una vista al puerto de Calisto.',
    'El reloj de Tracia marca el tiempo que falta para el relevo. Hace doce años que la aguja se detuvo a un minuto de las seis.',
    'En Adras las constelaciones llevan nombres de personas rescatadas. La más nueva todavía espera su bautismo.',
    'Los choferes de Myra armaron un correo de madrugada para distribuir cartas corregidas antes de cada salida.',
    'El techo del mercado de Hélade se abre una noche por año. Los chicos eligen una estrella y prometen seguirla.',
    'En Pontos se hacen barcos de papel con los mapas vencidos. A uno de ellos lo encontraron dentro de una cápsula de rescate.',
    'Los copistas de Samos detectaron un día perdido al superponer dos mapas del mismo invierno.',
    'La biblioteca de Elide conserva el cuaderno de una partera que asistió nacimientos en órbita. Hay una huella diminuta junto a la firma de Vera.',
    'El observatorio de Trion cedió sus antenas a Custodia a cambio de que protegiera la escuela. Todavía transmite los dibujos de sus alumnos.'
  ]
]
const districts=['Puerto','Paso','Torre','Colonia','Estación','Valle','Fuerte','Villa','Delta','Refugio','Bahía','Cabo','Puesto','Mirador','Base']
const roots='Aro Bel Den Faro Galo Hara Iri Jurel Kala Loto Mora Nilo Orbe Pardo Quilla Riel Sur Tilo Ura Vido Yara Zafiro Olmo Sauce Remo Arce Zonda Roca Sal Tajo Laurel Río Marea Prado Nido Coral Cobre'.split(' ')
const settlementName=(n,i)=>districts[i]+' '+roots[n-4]
const memories=[
  'La primera tripulación que tocó tierra rescató @. Desde entonces sus familias se turnan para recibir a quienes llegan.',
  'El camino estuvo cerrado nueve inviernos. Los arrieros llevaban consigo un dibujo que mostraba @ para reconocerse en la frontera.',
  'El jefe de guardia salvó @ del incendio del archivo. Perdió su puesto por desobedecer la orden de evacuar.',
  'La primera asamblea del pueblo discutió durante dos noches quién debía custodiar @. Al final eligieron a la maestra.',
  'Acá se oyó por primera vez la historia de Vera. La contó una mecánica que había viajado escondida junto a un cajón que contenía @.',
  'Una familia lleva años buscando @. Lo único que les quedó fue el mapa que hoy usan los pilotos.',
  'Los soldados recibieron la orden de destruir @. Fingieron cumplirla y escondieron las pruebas en los cimientos del cuartel.',
  'Todos los años se representa la llegada de la expedición. El papel más codiciado es el de la mensajera que lleva @.',
  'El último puente se pagó con donaciones de los pilotos. A cambio pidieron que el primer convoy transportara @.',
  'Durante el bloqueo se refugiaron acá cuarenta personas. Para calmar a los chicos, la cocinera inventaba cuentos sobre @.',
  'Los comerciantes subastaron una copia de contrabando. El original, @, ya había salido de la ciudad en una carreta de verduras.',
  'Un vigía encontró @ después de una tormenta. Todavía hay gente que viene a preguntarle qué más vio esa noche.',
  'La radio local transmitió una descripción tan precisa que los chicos pudieron reproducir @ en miniatura para la escuela.',
  'La fundadora dejó una sola instrucción en su testamento. Quería que sus nietos pudieran ver @ sin tener que pagar entrada.',
  'El primer comandante de Custodia llegó buscando @. Abandonó el uniforme cuando descubrió a quién pertenecía.'
]
// Cada tramo aporta sus propios testimonios. El objeto del capítulo sirve de nexo.
const witnesses=[
  memories,
  [
    'La enfermera del muelle reconoció @ en una foto de la tripulación. Lleva años esperando que alguien pregunte por aquel turno de guardia.',
    'Cuando llegaron las primeras máquinas averiadas, la gente pintó la pista de blanco. El último avión que aterrizó sin instrumentos traía @.',
    'Los chicos del barrio aprendieron código de señales para pedir ayuda. El primer dibujo que mandaron por radio mostraba @.',
    'Una caravana cruzó la frontera de noche para llevar @ al hospital. Al volver, los viajeros se encontraron con las puertas cerradas.',
    'En el comedor de los pilotos hay un lugar vacío. Lo reservan para la persona que cruzó la cuarentena con @ en su equipaje.',
    'Se perdieron los nombres de quienes levantaron este pueblo. Sobrevivió una foto donde posan, todavía con los cascos puestos, alrededor de una mesa que sostiene @.',
    'El encargado de aduana guardó un paquete sin abrir hasta el día de su jubilación. Contenía @ y siete cartas para una misma destinataria.',
    'Durante la primera evacuación, una familia bajó al refugio con un canario y @. El canario se convirtió en el emblema local.',
    'Acá se celebró el primer juicio por desobedecer a Custodia. Cuando la defensa presentó @, los vecinos se pusieron de pie.',
    'El único vehículo que volvió de la niebla traía @. Su piloto dibujó la ruta en la pared de la terminal antes de perder la memoria.',
    'Los médicos rechazaron la orden de cerrar el puerto. Una foto clandestina los muestra pasando de mano en mano @.',
    'La calle principal se llama Doce de Junio. Ese día la asamblea decidió abrir las puertas a la mujer que custodiaba @.',
    'Cuando se agotaron las baterías, los guardias quemaron todos sus manuales menos uno. En la última página alguien había dibujado @.',
    'La luz roja del faro se apagó una sola vez durante la cuarentena. Esa noche cruzó la nave que llevaba @.',
    'Los vecinos levantaron el primer hospital por suscripción. El donante más generoso pidió a cambio unos minutos para examinar @.'
  ],[
    'El taller nació con las piezas de un motor roto. Al fondo sigue la mesa donde Vera e Ivo se sentaron a estudiar @.',
    'Acá se imprimió el primer diario del convoy. La tapa más buscada lleva una foto donde se distingue @ detrás de un vidrio.',
    'En la plaza hay dos estatuas de espaldas. Representan a los hermanos que pelearon por @ y terminaron fundando dos ciudades.',
    'Una maestra escondía mensajes en los deberes de sus alumnos. Quien supiera leer las iniciales podía averiguar dónde encontrar @.',
    'Los obreros de la estación montaron un museo en el vagón comedor. La pieza que falta en la vitrina central es @.',
    'Cada casa aportó una hora de electricidad para mantener vivo el enlace. Al cuarto día llegó una imagen borrosa que mostraba @.',
    'La cárcel quedó vacía cuando sus propios guardias liberaron a los pilotos. Una de las celdas ocultaba @ bajo una baldosa suelta.',
    'Los habitantes aprendieron a conversar con banderines para ahorrar energía. Hay un gesto especial para preguntar si alguien vio @.',
    'De los catorce botes de rescate solo volvió uno. Nadie se explica cómo llegó vacío, salvo por @, y con el timón atado.',
    'Una vieja lavandería sirvió como punto de encuentro. Los pilotos se reconocían porque llevaban un parche que reproducía @.',
    'Al terminar el racionamiento, el primer cargamento de fruta trajo una sorpresa. Entre dos cajones venía @, con una dedicatoria de Vera.',
    'La primera voz que volvió a salir al aire fue la de una abuela. Se pasó la noche describiendo @ a los nietos que tenía en otros puertos.',
    'Los vecinos compraron una antena entre todos. El primer mensaje que captaron acusaba a la expedición de haber robado @.',
    'Las azoteas están unidas por tablones desde la gran inundación. Por ahí pasaron cincuenta familias y la patrulla que rescató @.',
    'Un mecánico se quedó dormido durante el simulacro de evacuación. Al despertar encontró @ en el asiento de su compañera.'
  ],[
    'Los remolcadores llevan una cinta azul atada a la proa. La primera la puso el capitán que entregó @ y se negó a cobrar el viaje.',
    'El último puente se desplomó con la helada. Dos hermanas se turnaron para cruzar mensajes a pie hasta que llegó @.',
    'Una madrugada la sirena sonó por error y el pueblo entero salió a recibir la flota. De aquel día queda un cartel con un dibujo que representa @.',
    'Los vecinos tienen preparadas camas para los que vuelvan. Sobre cada almohada hay una postal en la que se ve @.',
    'El último jefe de estación renunció para guiar el convoy. Solo pidió llevar @ como prueba de que conocía a la tripulación.',
    'Acá se guardan semillas para replantar los jardines de la flota. Una de las cajas, sellada con cera, protegió @ durante la última tormenta.',
    'La guarnición aprendió a orientarse con los ojos vendados. El examen final consistía en recuperar @ sin encender una sola luz.',
    'Durante el ensayo del regreso se cortó la transmisión. Una nena mantuvo a todos junto a la radio contando cómo su padre había encontrado @.',
    'El último pescador de la costa dejó las redes y se anotó de piloto. Aseguraba haber visto @ mucho antes de que llegara la expedición.',
    'La posada presta una cama a cada viajero a cambio de una historia. En la pared hay siete versiones distintas de lo que le pasó a quien encontró @.',
    'El puerto entregó sus últimas reservas al convoy. Como recibo, Vera les dejó una fotografía que la muestra sosteniendo @.',
    'Los chicos armaron una maqueta del viaje con lo que encontraron en la playa. Para representar @ usaron un pedacito de vidrio verde.',
    'A cada persona que sale de guardia le entregan dos sobres. El primero lleva la ruta de regreso. El segundo indica cómo poner a salvo @.',
    'La torre se construyó para ver volver a la flota. Una mujer sube cada tarde con la esperanza de reconocer la nave que transporta @.',
    'La última patrulla recibió la orden de requisar @. En lugar de cumplirla, los guardias abrieron las puertas y se ofrecieron como escolta.'
  ]
]
function chapter(w){
  if(w.mode===2)return ['Fuera de las cartas','Una ráfaga desvió tu nave. Los habitantes de este mundo armaron un puerto con los restos de un convoy. Si conseguís que vuelvan a trabajar juntos, podrán construir una antena y avisar a la Tierra.']
  if(w.mode===0)return ['El puerto cerrado','Custodia retiene los barcos de rescate en la otra punta del planeta. Desde Rosario llega una pregunta de las familias. ¿Cuándo vuelve a salir el correo?']
  if(w.mode===1)return ['La hora del agua','La marea acaba de separar las quince ciudades de Nerea. Los pilotos te piden recuperar las esclusas de Argo o financiar una red de embarcaderos antes de que vuelva el agua.']
  return chronicles[stage(w)-1]
}
function sectorStory(w,i){
  const n=stage(w)
  if(w.mode===2)return memories[i].replace('@','la antena del convoy perdido')
  if(w.mode===1||n<=3)return localStories[w.mode===1?1:n-1][i]
  return witnesses[levelAt(n)][(i+5*n+Math.floor(n/3))%15].replace('@',chapter(w)[2])
}

// Cada carta mueve un recurso real una vez. El registro conserva el importe exacto.
const flightCards=[
  ['Carga sin reclamar','La tripulación devuelve un contenedor que llevaba años a la deriva. La cooperativa paga la recompensa prometida.','money',8],
  ['El remolque','Un inyector se rompe en pleno cruce. El remolcador del puerto acepta llevarte a destino a cambio de una parte del saldo.','money',-8],
  ['Los rezagados','Una patrulla reconoce el emblema de tu nave y pide sumarse a la expedición.','army',12],
  ['Una escala más','Una tormenta obliga a dejar personal de guardia en la estación de relevo. La expedición sigue sin ellos.','army',-10],
  ['Cambio de bandera','La guarnición rival escucha un mensaje de las familias del convoy. Parte de la tropa se niega a combatir.','enemy',-22],
  ['Una estela brillante','Una fuga de combustible delata tu ruta. Custodia moviliza tropas antes de que llegues.','enemy',24],
  ['El correo de casa','Llevaste cartas a colonias que habían perdido contacto. Sus comerciantes te reconocen el flete.','money',12],
  ['Polvo de vidrio','El polvo perfora las cubiertas de carga. Necesitás pagar materiales antes de atracar.','money',-12],
  ['Turno de relevo','Los veteranos del puerto se ofrecen a escoltar la nave hasta el próximo despegue.','army',16],
  ['Una promesa','Varias personas de la tropa encuentran a sus familias entre los pasajeros rescatados. Les das la baja que les prometiste.','army',-7],
  ['Señuelo','Un carguero vacío imita tu señal. Parte de la defensa rival sale en su persecución.','enemy',-30],
  ['La contraseña','Custodia descifra una comunicación y reúne en su base a los puestos de avanzada.','enemy',32],
  ['Un atajo','Los pilotos encuentran un corredor libre de escombros. Vendés el combustible que sobró.','money',6],
  ['El rescate','Un ferry pierde presión y pide ayuda. Pagás el traslado de las familias al puerto más cercano.','money',-6],
  ['Los cadetes','La promoción de pilotos de rescate termina sus prácticas a bordo y se incorpora a tus filas.','army',9],
  ['Cuartel en órbita','Una baliza queda sin personal. Un destacamento se ofrece a mantenerla encendida y se queda atrás.','army',-14],
  ['Permiso de regreso','Custodia abre un corredor de regreso a casa. Una parte de la guarnición entrega sus armas y embarca.','enemy',-16],
  ['La alarma','Una boya averiada transmite una señal de invasión. La milicia local refuerza el cuartel de Custodia.','enemy',18]
]
function drawCard(){
  const fort=s.zones.find(z=>z.owner===2)
  const history=s.past.flatMap(w=>w.arrival?[w.arrival.id]:[])
  const choices=flightCards.map(([,,type,pct],id)=>{
    const base=type==='money'?(pct>0?odysseyRules[stage(s)-2].shuttle:Math.floor(s.money)):
      type==='army'?(pct>0?Math.max(army(),rules().first):army()-1):fort.d
    const available=base>0&&id!==history.at(-1)
    return {id,available,count:history.filter(x=>x===id).length,base}
  }).filter(c=>c.available)
  const min=Math.min(...choices.map(c=>c.count))
  const deck=choices.filter(c=>c.count===min)
  const {id,base}=deck[Math.floor(Math.random()*deck.length)]
  const [,,type,pct]=flightCards[id]
  const delta=Math.sign(pct)*Math.max(1,Math.round(base*Math.abs(pct)/100))
  if(type==='money')s.money+=delta
  if(type==='army'){s.total+=delta;s.peak=Math.max(s.peak,s.total)}
  if(type==='enemy')fort.d+=delta
  return {id,delta}
}
function eventEffect({id,delta}){
  const type=flightCards[id][2],amount=Math.abs(delta)
  if(type==='enemy')return 'La base de Custodia '+(delta>0?'recibe ':'pierde ')+soldiers(amount)+'.'
  return (delta>0?'Sumás ':'Perdés ')+(type==='money'?fmt(amount)+(amount===1?' moneda':' monedas'):soldiers(amount)+' en armas')+'.'
}
const eventText=e=>flightCards[e.id][0]+'. '+eventEffect(e)
function cardView(e){
  const [title,text,type]=flightCards[e.id]
  const good=(type==='enemy')!==(e.delta>0)
  return '<article class="flightCard '+(good?'good':'bad')+'"><small>Carta de viaje · '+(good?'A favor':'En contra')+'</small><h3>'+title+'</h3><p>'+text+'</p><b>'+eventEffect(e)+'</b></article>'
}
function routeRibbon(index){
  return '<div class="routeRibbon" aria-label="Tramos de Odisea">'+levels.map((r,i)=>
    '<div '+(i===index?'aria-current="step"':'')+'><span>'+(10*i+1)+'–'+(10*i+10)+'</span>'+r.name+'</div>').join('')+'</div>'
}
function showStory(index=stage(s)-1,sector=sel,arriving=false){
  if(!playing)return
  const world=s.past[index]||s
  const [title,story]=chapter(world),z=world.zones[sector]
  const journey=s.mode===3,first=arriving&&!index,loc=planet(world)
  const territory='<section class="localStory"><small>Archivo local</small>'+
    '<label class="row">Sector<select aria-label="Historia del sector" onchange="showStory('+index+',+this.value)">'+
    world.zones.map((zone,i)=>'<option value="'+i+'" '+(i===sector?'selected':'')+'>'+zone.name+'</option>').join('')+'</select></label>'+
    '<p>'+sectorStory(world,sector)+'</p></section>'
  const origins='<p>'+prologue+'</p><p>'+mandate+'</p>'
  const archive=!arriving&&s.past.length?'<label class="row">Bitácora<select aria-label="Mundo de la bitácora" onchange="showStory(+this.value,0)">'+
    [...s.past,s].map((w,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+(i+1)+' · '+planet(w)+'</option>').join('')+'</select></label>':''
  modal('<div class="chronicle">'+archive+'<div class="orbitArt" aria-hidden="true" style="--hue:'+((index*47+178)%360)+'"><i></i></div>'+
    '<small>'+(journey?'Mundo '+(index+1)+' · ':'Año 2486 · ')+loc+' · '+rules(world).name+'</small><h2>'+title+'</h2>'+
    (first?origins:'')+(world.arrival?cardView(world.arrival):'')+
    '<p>'+story+'</p>'+(journey&&index===39&&victory(world)?'<p>'+epilogue+'</p>':'')+
    (arriving?'<p class="landing">Tu base está en '+z.name+'. Tenés '+soldiers(army())+' en armas. La IA recibe '+fmt(rules().base)+' refuerzos por turno.</p>':
      territory+'<details><summary>¿Quién sos?</summary>'+origins+'</details>')+'</div>')
  if(arriving){
    dialog.lastElementChild.textContent='Ir al mapa'
    dialog.lastElementChild.className='primary'
    radio.effect('call')
    if(radio.reports())radio.read?.(dialog.querySelector('.chronicle'))
  }
}
