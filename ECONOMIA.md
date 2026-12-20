# Imperium 3.0.0 · Economía, energía y producción

Diseño basado en la propuesta de Exe y Nacho: el desarrollo energético permite sostener infraestructura económica y militar. La red representa **capacidad**, no una reserva que se acumula con el paso del tiempo. Cada mundo tiene su propia red. La disponibilidad y el cálculo de la producción son deterministas; no hay clima, baterías o intercambios de electricidad entre mundos.

## Funcionamiento

- Cada campaña empieza con 800 monedas y 100 soldados. Desde 3.0.2, cada campaña nueva dispone además de 4 unidades de capacidad básica por imperio y mundo, incluida cada nueva colonia de Odisea. No se acumula ni se transfiere entre mundos. Permite alimentar dos viviendas de nivel 1 o un banco de nivel 1, pero no una academia (6), ni una fábrica de nivel 1 (8). Una planta solar eleva la capacidad a 12. Custodia conserva su estrategia y red propias. La base, los territorios y el trabajo mantienen los ingresos mínimos anteriores sin requerir electricidad. En nivel Normal, el ingreso mínimo inicial es 140 monedas/min en solitario o por ciclo de cinco minutos/ronda en línea. Así siempre se puede ahorrar para una central, aun sin soldados. Perder el último territorio sigue significando derrota.
- Se pueden construir instalaciones sin energía suficiente; quedan inactivas hasta contar con capacidad. Construir, mejorar, vender, cambiar prioridades o suspender una instalación recalcula la red tras liquidar el intervalo anterior. El saldo de monedas nunca se debita por electricidad.
- La red utiliza primero las centrales activas; ordena consumidores por prioridad Alta, Normal o Baja, y en caso de empate por posición de mapa y terreno. Si no alcanza para una instalación completa, se intenta alimentar las siguientes. No hay consumo parcial, negativo ni producción fantasma. Las instalaciones suspendidas no consumen.
- Las viviendas, comercios y turismo requieren contrato. Industrias, bancos y centros científicos operan sin alquiler. El centro científico aumenta hasta 5 % por nivel los ingresos de instalaciones alimentadas del mismo mundo, acumulable hasta 20 %. Las centrales producen electricidad, no dinero.
- En nivel Normal los costos base por instalación son:

| Instalación | Monedas N1 | Energía N1 | N2 | N3 |
|---|---:|---:|---:|---:|
| Planta solar | 400 | +8 | +16 | +24 |
| Parque eólico | 950 | +16 | +32 | +48 |
| Torre solar | 1.500 | +24 | +48 | +72 |
| Central hidroeléctrica | 2.300 | +32 | +64 | +96 |
| Central de fusión | 4.300 | +60 | +120 | +180 |
| Academia militar | 1.250 | −6 | −12 | −18 |
| Banco | 1.100 | −4 | −8 | −12 |
| Centro de investigación | 1.400 | −4 | −8 | −12 |

La planta solar cuesta 320/400/520/680 monedas en Fácil/Normal/Difícil/Extremo en el primer mundo. Las 22 propiedades tienen descripción, icono, costo, capacidad, consumo y beneficios por nivel en el catálogo. Los precios mantienen los multiplicadores de dificultad y Odisea, y los niveles 2/3 conservan sus costos de 60 %/100 % de construcción. Los generadores de mayor capacidad ahorran terrenos; los pequeños permiten iniciar con menor inversión. Se conserva la devolución del 80 % en venta. Las mejoras masivas calculan un presupuesto y su efecto previsto; las instalaciones sin energía pueden seguir esperando o suspenderse.

## Ampliación territorial (3.1.0)

Las campañas existentes y nuevas conservan tres terrenos iniciales por sector. En Propiedades se puede comprar un terreno adicional por vez; el costo se calcula como el precio local del Mercado orbital multiplicado por el cuadrado del número de ampliación del territorio. En Normal, primer mundo: 750, 3.000, 6.750, 12.000 monedas. La dificultad y Odisea ajustan el precio base. Construir el edificio se paga por separado.

El terreno ampliado pertenece al territorio y persiste al vender edificios, conquistar o transferir el sector. Las reglas de pérdida de inmuebles no cambian. En una Odisea individual se pueden ampliar también los mundos archivados gestionables. En multijugador se respeta el ritmo, turno y validación de órdenes; una oferta territorial previa debe renovarse si se amplía el terreno. Los compradores pueden recibir inmuebles en parcelas añadidas. La IA usa terrenos que estén disponibles, incluso conquistados, pero no compra ampliaciones automáticamente en esta versión.

Para proteger el almacenamiento de Firebase y las copias extensas, la cota técnica es de 30 terrenos por sector y 2.400 parcelas añadidas por campaña individual. No hay aumento retroactivo de capacidad ni cobro por migración. La ampliación se registra como inversión inmobiliaria, no como un edificio construido. Actualizá ambos dispositivos antes de comprar terrenos en una partida compartida.

## Formación y ritmo

Cada academia activa y con energía suficiente forma 6 soldados/min por nivel, o 30 por nivel y ciclo de cinco minutos/ronda en línea. Cada cinco mundos de Odisea aumenta el multiplicador de formación en uno. Se acumula el resto temporal entero para que muchas aperturas, cierres o actualizaciones no dupliquen ni pierdan la fracción de un soldado. La formación se activa inicialmente; se puede pausar globalmente o por edificio. No hay cobro por curso; el costo es infraestructura y capacidad. El reclutamiento directo y la movilización permanecen.

Los turnos asincrónicos solo contabilizan producción al completarse la ronda. Las partidas privadas en tiempo real liquidan cronológicamente los intervalos en Firestore al volver o al dar órdenes. No hay servidor autónomo cuando ambos dispositivos están cerrados. Odisea individual mantiene las redes de las colonias anteriores, gestionables; las Odiseas en línea mantienen el ingreso histórico y una cuota de formación consolidada al viajar, sin administrar edificios de mundos archivados. Las metas económicas siguen exigiendo los contratos mejorados operativos y los ingresos locales, ahora también productivos. Las metas energéticas en Objetivos son orientativas.

La IA tiene un presupuesto, construye generadores, academias y edificios económicos, mejora instalaciones y usa el saldo para reclutar. La dificultad ajusta precios, fuerza y ritmo de desarrollo. Sigue actuando al avanzar turnos individuales o ciclos multijugador.

## Migración

No se sustituyen los guardados. En 3.0.2 no se asigna capacidad básica a campañas anteriores, ni a las futuras etapas de sus Odiseas. Las invitaciones de duelos creadas antes de la actualización conservan sus condiciones para ambos jugadores al incorporarse el invitado. Los índices 0–17, costos anteriores, inversión y datos se conservan; se agregan índices 18–21. La primera apertura de una campaña liquida su ausencia según las tarifas anteriores y marca `power:1`. Cada propiedad económica anteriormente alquilada recibe autonomía transitoria igual a su carga de entonces: sirve solo a esa instalación y no cubre ampliaciones ni otras instalaciones. No es una bonificación monetaria. Las centrales y academias dejan de alquilarse. Los cursos ya pagados se incorporan una sola vez al finalizar. Se valida el nuevo formato junto con el anterior en copias y sincronización.

Una partida multijugador existente sigue con la economía clásica hasta que ambos jugadores, usando 3.0.0, aceptan "Actualizar economía" en la partida. Se conservan estado, saldo, tropas, propiedades, plazos y cursos en curso. Los contratos especiales entre imperios deben vencer primero. No se recrean activos de mundos descartados por versiones anteriores. Actualizar ambos dispositivos antes de modificar una partida es importante; los clientes antiguos no implementan las nuevas reglas.

## Niebla de guerra

En la creación de un encuentro, junto a sus opciones, se puede activar (predeterminada) o desactivar "Niebla de guerra". Con ella, el defensor no conoce el número exacto de tropas de una expedición pendiente y no ve las reservas militares/económicas del rival. El atacante ve sus propias tropas; los resultados de batallas muestran sus cifras. Espionaje y alianzas permiten obtener inteligencia según las reglas vigentes. Sin ella se ven los efectivos y las reservas del rival. En partidas existentes se conserva la visibilidad original. La niebla es una regla de interfaz en partidas privadas: el documento compartido contiene el estado para ambos clientes, no es un secreto criptográfico ni un mecanismo antitrampas.

## Logros y límites

Se incorporan Primera chispa, Red imperial, Energía diversificada y Ciudad de cadetes al catálogo unificado: 48 logros. Se conservan fechas y progresos anteriores. Ciudad diversa cuenta ahora categorías de inmuebles, no solo contratos, porque varias categorías ya no se alquilan. Las partidas privadas siguen siendo de confianza; no se requieren nuevas colecciones, cambios de reglas, servidores ni facturación. El equilibrio de partidas reales requiere observación adicional. No se simulan baterías ni clima, porque el modelo es de capacidad instantánea.
