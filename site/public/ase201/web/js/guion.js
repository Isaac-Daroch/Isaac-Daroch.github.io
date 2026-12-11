// Guion del orador por estación (solo en español, para Isaac).
// idea: la frase que debe quedar · puntos: qué decir, en orden · cifras: datos a mano · paso: frase de transición
export const GUION = {
  portada: {
    idea: 'Estudio cómo coordinar varias redes neuronales que deciden dentro de sistemas robóticos, desde un robot hasta un equipo heterogéneo.',
    puntos: [
      'Me presento: Isaac Daroch, Doctorado en Ingeniería de Sistemas Avanzados, becario ANID.',
      'Mi aporte es computacional: redes neuronales, algoritmos y metaheurísticas. Los robots son el banco de pruebas.',
      'Aplicación: inspección estructural después de un sismo, cuando la comunicación falla.',
      'Recorrido de hoy: problema, brecha, pregunta, hipótesis, objetivos y plan.'
    ],
    cifras: [],
    paso: 'Parto por el problema real.'
  },
  sismo: {
    idea: 'Inspeccionar después de un sismo es lento y peligroso, y ocurre justo cuando la red de comunicación falla.',
    puntos: [
      '27F de 2010: magnitud 8,8, una de las mayores registradas.',
      'Pérdidas cercanas a US$ 30 mil millones, alrededor del 18 % del PIB, y unas 500 mil viviendas con daño grave.',
      'Hoy la inspección es mayormente manual y expone a personas.',
      'Un equipo de dron, vehículo terrestre y cuadrúpedo podría hacerlo, pero debe coordinarse con enlaces intermitentes.'
    ],
    cifras: [['Mw 8,8', '27F'], ['US$ 30 mil M', 'pérdidas'], ['≈ 18 %', 'del PIB'], ['≈ 500 mil', 'viviendas con daño grave']],
    paso: 'Antes de mirar el equipo, miro dentro de un solo robot.'
  },
  robot: {
    idea: 'Un robot ya es un sistema multiagente: varias redes deciden y la física del cuerpo las acopla.',
    puntos: [
      'La propuesta ANID era coordinar dron, terrestre y cuadrúpedo con conectividad degradada.',
      'Pero un cuadrúpedo puede tener una red por pata, o un planificador lento y un controlador rápido.',
      'Esas redes están acopladas por el cuerpo; en un equipo, en cambio, no hay acoplamiento físico.',
      'Pregunta de fondo: cuándo y cómo dividir el control, con qué supuestos y a qué costo de cómputo.',
      'Mostrar los tres estados: ensamblado, despiece y agentes (clic en la figura o flecha).'
    ],
    cifras: [],
    paso: 'Hago zoom al Go2 real del laboratorio.'
  },
  go2: {
    idea: 'Cuatro patas, cuatro decisores posibles en un mismo cuerpo.',
    puntos: [
      'Es el modelo real del Go2 que tenemos en el Laboratorio de Robótica.',
      'Separar las patas: cada una puede ser una política π₁ … π₄.',
      'Comparten cuerpo: lo que hace una pata cambia lo que sienten las demás.',
      'Es aprendizaje multiagente con acoplamiento físico.'
    ],
    cifras: [],
    paso: '¿Cuánto interés tiene esto en la comunidad?'
  },
  campo: {
    idea: 'Mi tema está en el cruce de dos comunidades que crecen muy rápido.',
    puntos: [
      'Trabajos por año en OpenAlex, 2018 a 2026, por título, resumen o palabras clave.',
      'IA corporizada: de 195 trabajos en 2023 a 6.985 en 2026, unas 36 veces más.',
      'Aprendizaje por refuerzo multiagente: de 1.873 a 6.120 en el mismo período.',
      'RL jerárquico en robots, lo más cercano a varias redes dentro de un cuerpo, sigue en 130 al año.',
      'La revisión sistemática es el puente entre ambas comunidades.'
    ],
    cifras: [['6.985', 'IA corporizada 2026'], ['6.120', 'MARL 2026'], ['×36', 'desde 2023'], ['130', 'RL jerárquico 2026']],
    paso: 'Cómo construí la pregunta.'
  },
  pregunta: {
    idea: 'La pregunta se afinó por iteraciones fechadas y justificadas, sin mirar resultados.',
    puntos: [
      'Partí de la propuesta ANID 2025.',
      'PICOC v0.2 (26-11): dentro y entre robots, con red profunda.',
      'Un cribado preliminar de 5.814 registros mostró dónde estaba la evidencia.',
      'PICOC v0.3 (29-11): al menos dos decisores dentro de un robot.',
      'Precisiones (a)–(h) fijadas al leer textos completos; PICOC v1.0 el 9-12.',
      'Las enmiendas del 10 y 11 de diciembre agregaron el módulo de acoplamiento y la Parte F, sin cambiar la pregunta principal.'
    ],
    cifras: [['5.814', 'registros del cribado preliminar'], ['v1.0', '9-12-2026']],
    paso: 'Con qué método la respondí.'
  },
  metodo: {
    idea: 'Un andamiaje estándar de revisión sistemática, con la IA bajo control humano.',
    puntos: [
      'PICOC para formular; PRESS 2015 para revisar las búsquedas.',
      'La búsqueda principal la revisó un par, Iván García; las complementarias, una IA, con corrección medida de +1,7 %.',
      'PRISMA-S y PRISMA 2020 para informar; pauta propia de riesgo de sesgo.',
      'SWiM: síntesis sin metaanálisis, porque tareas y métricas son heterogéneas.',
      'GRADE y ROB-ME para la certeza y el sesgo de reporte.',
      'IA declarada con RAISE: cita literal en cada dictamen, segundo lector ciego y conciliación humana.'
    ],
    cifras: [['+1,7 %', 'corrección PRESS complementarias']],
    paso: 'El resultado del cribado.'
  },
  prisma: {
    idea: 'De 23.620 registros llegué a 231 estudios incluidos.',
    puntos: [
      'Bases: Scopus, Web of Science, IEEE Xplore, ACM DL, arXiv, búsqueda de citas y Elicit.',
      '12.071 registros únicos tras eliminar duplicados.',
      '1.534 evaluados a texto completo.',
      '231 estudios incluidos.',
      '28 excluidos por criterio ético: nada con propósito, financiamiento o benchmark militar.'
    ],
    cifras: [['23.620', 'identificados'], ['12.071', 'únicos'], ['1.534', 'texto completo'], ['231', 'incluidos'], ['28', 'exclusión ética']],
    paso: '¿Cómo organizan el control esos 231 estudios?'
  },
  territorio: {
    idea: 'La taxonomía 3S muestra zonas vacías: nadie combina división temporal o funcional con comunicación aprendida.',
    puntos: [
      'Split: cómo se divide el control (espacial, temporal, funcional o híbrida).',
      'Sync: cómo se coordinan (implícita por la física, observación compartida, señal descendente o comunicación aprendida).',
      'Share: si comparten parámetros.',
      'Dominan espacial con coordinación implícita (84) y temporal con señal descendente (63).',
      'Las celdas vacías son agenda abierta. 74 % de los estudios es solo simulación; 36 % usa cuerpos de MuJoCo.'
    ],
    cifras: [['84', 'espacial × implícita'], ['63', 'temporal × descendente'], ['0', 'temporal o funcional × comunicación'], ['74 %', 'solo simulación']],
    paso: '¿Funciona dividir el control?'
  },
  sintesis: {
    idea: 'Dividir el control suele rendir más, pero casi nadie compara organizaciones entre sí.',
    puntos: [
      'SWiM con 166 contrastes en 130 informes; voto por dirección con IC95 de Wilson.',
      'G1, frente a una red central: 85 de 95 (89 %). Certeza GRADE muy baja.',
      'G2, frente a no comunicarse: 18 de 21 (86 %). Certeza alta.',
      'G3, al quitar un decisor: 28 de 31 (90 %). Certeza moderada.',
      'G4, organización frente a organización: 13 de 19 (68 %), el intervalo cruza el 50 %. Certeza baja.',
      'G4 es justo la comparación que mi tesis necesita.'
    ],
    cifras: [['166', 'contrastes'], ['89 %', 'G1'], ['68 %', 'G4 [46–85]'], ['19', 'contrastes G4']],
    paso: 'Y lo que todavía no sabemos.'
  },
  reporte: {
    idea: 'No sabemos si la ventaja viene de la organización o solo de usar más capacidad.',
    puntos: [
      'El 95 % de los 401 decisores no informa su número de parámetros.',
      'Solo el 10 % de los estudios informa el cómputo completo: pasos, semillas, hardware y tiempo.',
      'Riesgo de sesgo alto en 51 %; código público en 34 %.',
      'Sin igualar el cómputo la comparación no es justa y el costo energético es invisible.',
      'Por eso H1 y H5 exigen cómputo igualado.'
    ],
    cifras: [['95 %', 'sin parámetros'], ['10 %', 'cómputo completo'], ['51 %', 'riesgo alto'], ['34 %', 'código público']],
    paso: '¿Es lo mismo un cuerpo que un equipo?'
  },
  cuerpoequipo: {
    idea: 'Misma técnica, práctica distinta: los equipos comparten pesos y comunican más; un cuerpo usa más roles distintos.',
    puntos: [
      'Los algoritmos usados son casi los mismos (JSD 0,045).',
      'Pesos compartidos: OR 12,64 [6,19; 25,82]. GNN o atención: OR 6,41 [3,21; 12,82].',
      'Comunicación aprendida: OR 3,1 [1,7; 5,5].',
      'Organización jerárquica, funcional o mixta: OR 0,27 [0,15; 0,49], más frecuente en un cuerpo.',
      'Las cuatro diferencias sobreviven a Holm.',
      'Comunicar ayuda en ambos casos (37/41 equipos; 11/13 cuerpos). El ranking de algoritmos: τ 0,42 frente a 0,58 entre tareas, pero solo 4 artículos. Hacen falta experimentos controlados.'
    ],
    cifras: [['OR 12,6', 'pesos compartidos'], ['OR 0,27', 'organización'], ['JSD 0,045', 'algoritmos']],
    paso: '¿Por qué importa compartir pesos? La teoría.'
  },
  teoria: {
    idea: 'Sin simetría, compartir la red sin identificador puede excluir el óptimo.',
    puntos: [
      'Teorema 1: un cuerpo tiene grafo de acoplamiento conexo; un equipo, sin aristas. Son problemas distintos.',
      'Teorema 2, contraejemplo: r = −(a₁−1)² − (a₂+1)². El óptimo es 0 en (1, −1).',
      'Compartir sin identificador obliga a a₁ = a₂; lo mejor posible es r = −2.',
      'Demostración: «Aprender» llega al óptimo; con «Compartir» queda en la diagonal con r = −2.',
      'H_rol mide la información de rol perdida: equipo homogéneo 0, cuadrúpedo 2,58, hexápodo 8,49 y brazo 9,49 bits.',
      'Vale también para un equipo heterogéneo dron–terrestre–Go2. En el corpus: 11/29 frente a 3/33, p = 0,013.'
    ],
    cifras: [['r = 0', 'óptimo'], ['r = −2', 'compartiendo'], ['2,58 bits', 'cuadrúpedo'], ['9,49 bits', 'brazo']],
    paso: 'De estas cuatro brechas sale la pregunta.'
  },
  brecha: {
    idea: 'Leer la pregunta completa, despacio.',
    puntos: [
      'B1, organizaciones casi nunca comparadas → H5 y OE2.',
      'B2, cómputo sin igualar ni informar → H1, H5 y OE2, OE4.',
      'B3, simetría ignorada al compartir pesos → H4 y OE1.',
      'B4, conectividad degradada poco estudiada → H1, H2, H3 y OE3, OE4.'
    ],
    cifras: [],
    paso: 'Cinco hipótesis falsables.'
  },
  hipotesis: {
    idea: 'Cada hipótesis dice cómo podría fallar.',
    puntos: [
      'H1: el coordinador consciente de la conectividad degrada de forma acotada; se rechaza si su caída no es menor que la del ingenuo (IQM, IC95).',
      'H2: la representación 3D multimodal reduce el error de daño; se rechaza si no baja frente a lo unimodal.',
      'H3: la ventaja se mantiene en otras geometrías y fallos; se rechaza si desaparece en escenarios reservados.',
      'H4: compartir sin identificador rinde peor con plataformas heterogéneas (Teorema 2); se rechaza si cae en el margen de equivalencia.',
      'H5: la búsqueda metaheurística supera al diseño manual con igual cómputo, contando el costo de la búsqueda.',
      'H1–H3 vienen de ANID; H4 del Teorema 2; H5 es mi aporte en metaheurísticas.'
    ],
    cifras: [],
    paso: 'Los objetivos.'
  },
  objetivos: {
    idea: 'Los objetivos ANID se mantienen y se actualizan con la evidencia, hacia redes, algoritmos y metaheurísticas.',
    puntos: [
      'OE1: modelo matemático de acoplamiento, comunicación y simetría, con teoremas.',
      'OE2: algoritmos MARL de coordinación y búsqueda metaheurística de la organización con cómputo igualado.',
      'OE3: exploración activa como aprendizaje y optimización con recursos limitados.',
      'OE4: se mantiene como comprometido: gemelo digital 3D y benchmark abierto.',
      'Alternar ANID / actualizado con la flecha.'
    ],
    cifras: [],
    paso: 'Cómo se vería en terreno.'
  },
  ciudad: {
    idea: 'Ilustración de H1: con enlaces caídos, un coordinador consciente de la red reparte zonas y evita repetir.',
    puntos: [
      'Un dron, un vehículo terrestre y un cuadrúpedo inspeccionan una manzana dañada.',
      'Bajar la conectividad a 20–30 %: el ingenuo repite visitas (celdas rojas).',
      'Con «Consciente de la red» cada robot toma su sector cuando pierde contacto.',
      'Comparar los tiempos de ambos debajo de los botones.',
      'Es la hipótesis hecha visible, no un resultado. Se validará en simulación y en el laboratorio.'
    ],
    cifras: [],
    paso: 'El plan a tres años.'
  },
  ruta: {
    idea: 'Tres años, un artículo por tramo.',
    puntos: [
      '2027: teoría y entorno (OE1). Artículo 1: la revisión sistemática; artículo 2: teoría de acoplamiento y simetría.',
      'Candidatura: 4 de diciembre de 2027.',
      '2028: un robot con cómputo igualado (OE2), artículo 3.',
      '2028–29: equipo heterogéneo en inspección y benchmark abierto (OE2–OE4), artículos 4 y 5.',
      'Defensa: diciembre de 2029.',
      'Laboratorio: Go2, Scout, LIMO, hexápodos, brazos y dron DJI. ODS 11.5, 9.1 y 9.5, 8.8.'
    ],
    cifras: [['4-12-2027', 'candidatura'], ['12-2029', 'defensa'], ['5', 'artículos']],
    paso: 'Cierro.'
  },
  cierre: {
    idea: 'Dividir el control rinde. Falta saber cuándo, con qué supuestos y a qué costo.',
    puntos: [
      'Dividir rinde: 89 % frente a una red central.',
      'Pero casi nadie compara organizaciones (G4: 19 contrastes) y el cómputo no se informa (95 %).',
      'Y sin simetría, compartir la red puede costar el óptimo (Teorema 2).',
      'La tesis lo responde con teoría, algoritmos y metaheurísticas, validando en inspección post-sismo.',
      'Próximo hito: candidatura, 4 de diciembre de 2027. Gracias, quedo atento a sus preguntas.'
    ],
    cifras: [],
    paso: ''
  }
};

export const PREGUNTAS = [
  ['¿Por qué no hizo metaanálisis?', 'Las tareas, métricas y bancos de prueba son muy heterogéneos. Por eso usé SWiM: voto por dirección con IC95 de Wilson y certeza GRADE.'],
  ['¿Cómo controló el uso de IA en la revisión?', 'Cita literal en cada dictamen, segundo lector ciego y conciliación humana, declarado según RAISE. La búsqueda principal la revisó un par (PRESS); en las complementarias medí la corrección: +1,7 %.'],
  ['¿Cuál es el aporte en computación?', 'Teoremas sobre acoplamiento y simetría, algoritmos de coordinación MARL evaluados con cómputo igualado, y búsqueda metaheurística de la organización (H5), contando su costo.'],
  ['¿Por qué separar un cuerpo de un equipo?', 'Teorema 1: el grafo de acoplamiento de un cuerpo es conexo; el de un equipo no. Y los datos muestran prácticas distintas (cuatro OR significativas tras Holm).'],
  ['¿Cómo va a validar?', 'En simulación (MuJoCo, Isaac Lab, ROS 2) y luego con los robots del Laboratorio de Robótica: Go2, Scout, LIMO, hexápodos, brazos y dron.'],
  ['¿Qué pasa si H1 falla?', 'Cada hipótesis tiene criterio de rechazo explícito; un resultado negativo con cómputo igualado también se publica, y el benchmark abierto queda igual.'],
  ['¿Qué significa «cómputo igualado»?', 'Comparar arquitecturas con el mismo presupuesto total: pasos de entrenamiento, semillas y hardware, incluido el costo de buscar la organización.']
];

// Tarjetas emergentes: al hacer clic en un elemento con data-card="clave".
// t: título · b: párrafos · cif: cifras · di: frase sugerida para decir
export const CARDS = {
  sismo: {
    s0: { t: 'Terremoto del 27F (2010)', b: ['Magnitud de momento 8,8, frente a la costa del Maule, a las 03:34.', 'Es uno de los sismos más grandes registrados con instrumentos.', 'Lo uso como caso motivador: después de un evento así hay que revisar miles de estructuras en poco tiempo.'], di: 'Chile vive con esto; la inspección posterior es un problema real y recurrente.' },
    s1: { t: 'Pérdidas económicas', b: ['Cerca de US$ 30 mil millones, alrededor del 18 % del PIB de la época.'], di: 'Inspeccionar rápido también es ahorrar.' },
    s2: { t: 'Viviendas con daño grave', b: ['Unas 500 mil viviendas quedaron con daño grave.', 'Hoy la inspección es mayormente manual: personas entrando a estructuras dañadas.'], di: 'Aquí entra un equipo de robots: dron, vehículo terrestre y cuadrúpedo.' },
    onda: { t: 'El sismograma', b: ['Es una señal ilustrativa: silencio, llegada de la onda y decaimiento.', 'La línea naranja marca el instante del 27F.', 'Haz clic para repetir la animación.'], di: 'Justo cuando más se necesita coordinar, la red de comunicación falla.' }
  },
  robot: {
    e0: { t: 'Ensamblado: un robot', b: ['Desde afuera vemos un solo robot.', 'Pero dentro puede haber varias redes neuronales que deciden: una por pata, o un planificador lento y un controlador rápido.'], di: 'La pregunta es cómo se organizan esas redes.' },
    e1: { t: 'Despiece: una red por pata', b: ['Cada pata tiene su propia red (política).', 'Están unidas por el cuerpo: lo que hace una pata cambia lo que sienten las otras.', 'Eso es acoplamiento físico, y es lo que distingue a un cuerpo de un equipo.'], di: 'Un robot ya es un pequeño sistema multiagente.' },
    e2: { t: 'Agentes π₁ … π₄', b: ['Vistos como agentes, las cuatro políticas se coordinan de dos formas: implícitamente, a través de la física del cuerpo (centro), y con mensajes (arcos naranjos).', 'En un equipo de robots no existe el centro físico: solo quedan los mensajes.'], di: 'Misma matemática, distinto grafo de acoplamiento: eso formaliza el Teorema 1.' }
  },
  go2: {
    central: { t: 'Una red central', b: ['Una sola red recibe todo el estado y decide las 12 articulaciones a la vez (3 por pata: cadera, muslo y rodilla).', 'Es la opción clásica: simple, pero la red crece con el cuerpo y no se reutiliza.'], cif: [['1', 'decisor'], ['12', 'articulaciones que controla']], di: 'Este es el punto de comparación G1 de la síntesis.' },
    cuatro: { t: 'Cuatro redes, una por pata', b: ['Cada pata tiene su política π₁ … π₄ con 3 articulaciones.', 'Se coordinan por la física del cuerpo y, si se quiere, con mensajes aprendidos (puntos naranjos).', 'Pueden compartir pesos o no: esa elección es la del Teorema 2.'], cif: [['4', 'decisores'], ['3', 'articulaciones cada uno']], di: 'Dividir rinde en 89 % de los contrastes contra una red central.' },
    separar: { t: 'Separar patas', b: ['Las patas se separan para ver dónde vive cada red.', 'El modelo es el Go2 real del laboratorio (MuJoCo Menagerie), con su cinemática de cadera, muslo y pantorrilla.', 'Puedes girarlo arrastrando.'], di: 'Cuatro patas, cuatro decisores posibles en un mismo cuerpo.' },
    p0: { t: 'π₁ · pata delantera izquierda', b: ['Controla cadera, muslo y rodilla de esa pata.', 'Trota en par diagonal con π₄: sus decisiones deben coincidir en el tiempo.'], di: 'La coordinación no se programa: emerge o se aprende.' },
    p1: { t: 'π₂ · pata delantera derecha', b: ['Forma par diagonal con π₃.', 'Es simétrica a π₁: por eso compartir pesos parece natural aquí.'], di: 'En un cuadrúpedo la simetría ayuda; en un dron con un cuadrúpedo, no.' },
    p2: { t: 'π₃ · pata trasera izquierda', b: ['Recibe el efecto de lo que hacen las delanteras a través del cuerpo.', 'Esa señal implícita es coordinación por la física.'], di: 'El cuerpo es un canal de comunicación gratuito.' },
    p3: { t: 'π₄ · pata trasera derecha', b: ['Par diagonal con π₁.', 'Si comparte red con las demás sin un identificador, solo puede distinguir su rol por lo que observa (H_rol = 2,58 bits en un cuadrúpedo).'], di: 'Eso conecta con la teoría que viene después.' }
  },
  campo: {
    c0: { t: 'IA corporizada y modelos fundacionales para robots', b: ['Trabajos por año en OpenAlex con esos términos en título, resumen o palabras clave.', 'De 195 en 2023 a 6.985 en 2026: unas 36 veces más.'], di: 'Es la comunidad que más crece.' },
    c1: { t: 'Aprendizaje por refuerzo multiagente (MARL)', b: ['De 1.873 en 2023 a 6.120 en 2026.', 'Es la comunidad de donde vienen los algoritmos de coordinación.'], di: 'Mi tema está donde estas dos curvas se cruzan.' },
    c2: { t: 'RL en patas, humanoides y manos', b: ['1.197 trabajos en 2026.', 'Robots con muchas articulaciones: candidatos naturales a dividir el control.'], di: 'Es el banco de pruebas natural.' },
    c3: { t: 'RL jerárquico en robots', b: ['Solo 130 trabajos en 2026.', 'Es lo más cercano a “varias redes dentro de un cuerpo” y sigue siendo pequeño.'], di: 'Hay espacio para aportar.' }
  },
  pregunta: {
    q0: { t: 'Propuesta ANID (2025)', b: ['Punto de partida: coordinar un equipo de dron, vehículo terrestre y cuadrúpedo con conectividad degradada, para inspección post-sismo.', 'Sus objetivos se mantienen; la revisión los actualiza.'], di: 'No abandoné la propuesta; la precisé.' },
    q1: { t: 'PICOC v0.2 · 26-11', b: ['Primera formulación: control dentro y entre robots, con redes profundas.', 'Era demasiado amplia para una revisión sistemática.'], di: 'La primera versión siempre es grande.' },
    q2: { t: 'Cribado preliminar · 27-11', b: ['5.814 registros revisados para ver dónde estaba la evidencia.', 'Sirvió para ubicar dónde estaba la evidencia antes de fijar la pregunta.'], cif: [['5.814', 'registros']], di: 'Miré el terreno antes de fijar la pregunta.' },
    q3: { t: 'PICOC v0.3 · 29-11', b: ['Se fija el núcleo: al menos dos decisores dentro de un robot.', 'Los equipos de robots entran como comparación, no como foco.'], di: 'Aquí la pregunta toma su forma actual.' },
    q4: { t: 'Precisiones (a)–(h) · 7 y 9-12', b: ['Reglas de inclusión que surgieron al leer textos completos.', 'Quedaron fechadas y justificadas antes de sintetizar resultados.'], di: 'Cada regla tiene fecha; ninguna se cambió por los resultados.' },
    q5: { t: 'PICOC v1.0 · 9-12', b: ['Pregunta descriptiva y comparativa, con la Parte F de comparación cuerpo–equipo.', 'Es la versión registrada.'], di: 'Esta es la pregunta que respondo hoy.' },
    q6: { t: 'Enmiendas · 10 y 11-12', b: ['Se agregó el módulo de acoplamiento y la Parte F.', 'No cambió la pregunta principal; se documentaron como enmiendas.'], di: 'Transparencia: todo cambio queda escrito.' },
    walker: { t: 'El agente que camina', b: ['Representa la pregunta recorriendo sus versiones.', 'Haz clic en cualquier parada para llevarlo ahí y ver el detalle.'], di: 'La pregunta se construyó por iteraciones.' }
  },
  metodo: {
    core: { t: 'La pregunta en el centro', b: ['Todas las herramientas sirven a la pregunta PICOC v1.0.', 'El punto naranjo recorre el método en el orden en que lo apliqué: formular, buscar, revisar, evaluar, sintetizar, calificar, informar y declarar.', 'Haz clic en una herramienta para detener el recorrido ahí; clic aquí para reanudar.'], di: 'Un andamiaje estándar, con la IA bajo control humano.' },
    t0: { t: 'PICOC · formular', b: ['Población, Intervención, Comparación, Resultado y Contexto.', 'Define qué estudios entran: robots con al menos dos decisores basados en redes neuronales.'], di: 'Primero se fija qué se pregunta.' },
    t1: { t: 'PRESS 2015 · revisar búsquedas', b: ['Guía para que otra persona revise las cadenas de búsqueda.', 'La búsqueda principal la revisó un par, Iván García. Las complementarias, una IA, y medí su corrección: +1,7 %.'], cif: [['+1,7 %', 'corrección']], di: 'Las búsquedas no las revisé solo.' },
    t2: { t: 'PRISMA-S · informar la búsqueda', b: ['Lista de chequeo para reportar bases, fechas, cadenas y filtros.', 'Bases: Scopus, Web of Science, IEEE Xplore, ACM DL, arXiv, búsqueda de citas y Elicit.'], di: 'Cualquiera puede repetir la búsqueda.' },
    t4: { t: 'Pauta propia · riesgo de sesgo', b: ['Pauta de riesgo de sesgo propia, adaptada a estudios de aprendizaje en robots.', 'Resultado: riesgo alto en 51 %; código público solo en 34 %.'], cif: [['51 %', 'riesgo alto'], ['34 %', 'código público']], di: 'La calidad de la evidencia es parte del hallazgo.' },
    t5: { t: 'SWiM · síntesis sin metaanálisis', b: ['Las tareas y métricas son demasiado heterogéneas para promediar efectos.', 'Por eso: voto por dirección con IC95 de Wilson, en 166 contrastes de 130 informes.'], cif: [['166', 'contrastes']], di: 'No promedio peras con manzanas.' },
    t6: { t: 'GRADE · ROB-ME · certeza', b: ['GRADE califica cuánto confiar en cada conclusión (alta, moderada, baja, muy baja).', 'ROB-ME evalúa el sesgo por resultados no reportados.'], di: 'Cada resultado va con su nivel de certeza.' },
    t3: { t: 'PRISMA 2020 · informar la revisión', b: ['Estándar para reportar la revisión completa, con su diagrama de flujo.', 'De 23.620 registros a 231 estudios.'], di: 'Es el diagrama que viene a continuación.' },
    t7: { t: 'RAISE · declarar la IA', b: ['Declaro dónde y cómo usé IA.', 'Cada dictamen asistido lleva cita literal del texto, un segundo lector ciego y conciliación humana.'], di: 'La IA ayudó; las decisiones fueron humanas.' }
  },
  prisma: {
    e0: { t: '23.620 registros identificados', b: ['Suma de todas las bases y búsquedas complementarias.'], di: 'Partí de una red muy amplia.' },
    e1: { t: '12.071 registros únicos', b: ['Tras eliminar duplicados entre bases.', 'Se cribaron por título y resumen.'], di: 'Casi la mitad eran duplicados.' },
    e2: { t: '1.534 textos completos', b: ['Los que pasaron el cribado se leyeron completos.', 'Aquí se aplicaron las precisiones (a)–(h).'], di: 'Uno de cada ocho llegó a lectura completa.' },
    e3: { t: '231 estudios incluidos', b: ['Cada uno es un agente en la animación.', 'Además, 28 se excluyeron por criterio ético: nada con propósito, financiamiento o benchmark militar.'], cif: [['231', 'incluidos'], ['28', 'exclusión ética']], di: 'Esta es la base de evidencia de la tesis.' }
  },
  sintesis: {
    g0: { t: 'G1 · frente a una red central', b: ['85 de 95 contrastes (89 %) favorecen dividir el control.', 'Certeza GRADE muy baja.'], cif: [['85/95', 'mejora'], ['89 %', 'proporción']], di: 'Dividir suele rendir, pero con cautela.' },
    g1: { t: 'G2 · frente a no comunicarse', b: ['18 de 21 (86 %): comunicarse ayuda.', 'Certeza alta.'], di: 'Es el resultado más sólido.' },
    g2: { t: 'G3 · al quitar un decisor', b: ['28 de 31 (90 %): quitar un decisor empeora.', 'Certeza moderada. Indica que cada decisor aporta.'], di: 'Los decisores no sobran.' },
    g3: { t: 'G4 · organización frente a organización', b: ['13 de 19 (68 %), con IC95 que cruza el 50 %.', 'Certeza baja: casi nadie compara organizaciones entre sí.'], cif: [['19', 'contrastes'], ['46–85 %', 'IC95']], di: 'Esta es exactamente la comparación que mi tesis necesita.' }
  },
  reporte: {
    heads: { t: '401 decisores', b: ['Cada cabeza es una red que decide dentro de algún estudio.', 'El 95 % no informa su número de parámetros (cabezas vacías).'], cif: [['95 %', 'sin parámetros']], di: 'No sabemos si la ventaja viene de la organización o de usar más capacidad.' },
    bat: { t: '231 baterías', b: ['Cada batería es un estudio; llena si informa el cómputo completo: pasos, semillas, hardware y tiempo.', 'Solo 23 (10 %) lo hacen.'], cif: [['10 %', 'cómputo completo']], di: 'Sin igualar el cómputo, la comparación no es justa. Por eso H1 y H5 lo exigen.' }
  },
  cuerpoequipo: {
    o0: { t: 'Pesos compartidos', b: ['OR 12,64 [6,19; 25,82]: mucho más frecuente en equipos que en cuerpos.', 'Sobrevive a la corrección de Holm.'], di: 'Los equipos comparten pesos por costumbre; el Teorema 2 muestra cuándo eso cuesta.' },
    o1: { t: 'GNN o atención entre decisores', b: ['OR 6,41 [3,21; 12,82]: más frecuente en equipos.'], di: 'Los equipos invierten más en arquitectura de comunicación.' },
    o2: { t: 'Comunicación aprendida', b: ['OR 3,1 [1,7; 5,5]: más frecuente en equipos.', 'Pero comunicar ayuda en ambos: 37/41 en equipos y 11/13 en cuerpos.'], di: 'Un cuerpo podría beneficiarse más de lo que hoy se usa.' },
    o3: { t: 'Organización jerárquica, funcional o mixta', b: ['OR 0,27 [0,15; 0,49]: más frecuente en un cuerpo.', 'Un cuerpo usa más roles distintos.'], di: 'Misma técnica, práctica distinta.' },
    jar: { t: 'Lo que comparten cuerpo y equipo', b: ['Los algoritmos usados son casi los mismos (JSD 0,045).', 'El ranking de algoritmos se parece poco (τ 0,42 frente a 0,58 entre tareas), pero solo con 4 artículos.'], di: 'Hacen falta experimentos controlados: eso es OE2.' }
  },
  teoria: {
    t1: { t: 'Teorema 1 · cuerpo ≠ equipo', b: ['En un cuerpo, el grafo de acoplamiento entre decisores es conexo: la física los une.', 'En un equipo sin contacto físico, el grafo no tiene aristas.', 'Por eso no son el mismo problema, aunque usen los mismos algoritmos.'], di: 'La diferencia no es de grado, es de estructura.' },
    t2: { t: 'Teorema 2 · compartir puede excluir el óptimo', b: ['Contraejemplo: r = −(a₁−1)² − (a₂+1)². El óptimo es r = 0 en (1, −1).', 'Si los dos agentes comparten la red sin identificador, deben actuar igual: a₁ = a₂. Lo mejor posible es r = −2.', 'Botón «Aprender»: llega al óptimo. Botón «Compartir»: se queda en la diagonal.'], cif: [['0', 'óptimo'], ['−2', 'compartiendo']], di: 'Sin simetría, compartir la red cuesta el óptimo.' },
    hrol: { t: 'H_rol · información de rol', b: ['Bits de información de rol que se pierden al compartir sin identificador: log₂(n! / |Sym|).', 'Equipo homogéneo 0; cuadrúpedo 2,58; hexápodo 8,49; brazo de 6 articulaciones 9,49.', 'En el corpus: 11/29 frente a 3/33, p = 0,013.'], di: 'Mientras menos simétrico el cuerpo, más cuesta compartir.' }
  },
  brecha: {
    b0: { t: 'B1 · organizaciones casi nunca comparadas', b: ['Solo 19 contrastes comparan una organización contra otra (G4).', 'La responden H5 y OE2.'], di: 'Comparar organizaciones es el corazón de la tesis.' },
    b1: { t: 'B2 · cómputo sin igualar ni informar', b: ['95 % sin parámetros; 10 % con cómputo completo.', 'La responden H1, H5, OE2 y OE4.'], di: 'Toda comparación que haga será con cómputo igualado.' },
    b2: { t: 'B3 · simetría ignorada al compartir pesos', b: ['Compartir pesos es mucho más común en equipos (OR 12,6), sin revisar si hay simetría.', 'La responden H4 y OE1 (Teorema 2).'], di: 'La teoría dice cuándo compartir es seguro.' },
    b3: { t: 'B4 · conectividad degradada poco estudiada', b: ['Casi nadie evalúa qué pasa cuando los mensajes se pierden.', 'La responden H1, H2, H3, OE3 y OE4: el caso post-sismo.'], di: 'Es justo la condición del terreno real.' }
  },
  ruta: {
    r0: { t: '2027 · teoría y entorno (OE1)', b: ['Formalizar acoplamiento, comunicación y simetría.', 'Artículo 1: la revisión sistemática. Artículo 2: teoría de acoplamiento y simetría.'], di: 'El primer año asienta la base.' },
    r1: { t: 'Candidatura · 4-12-2027', b: ['Examen de candidatura con la revisión y la teoría listas.'], di: 'Es el próximo hito formal.' },
    r2: { t: '2028 · un robot (OE2)', b: ['Comparar organizaciones de control dentro de un robot con cómputo igualado, incluida la búsqueda metaheurística (H5).', 'Artículo 3.'], di: 'Primero dentro de un cuerpo.' },
    r3: { t: '2028–29 · un equipo (OE2–OE4)', b: ['Equipo heterogéneo de dron, terrestre y Go2 en inspección con conectividad degradada.', 'Gemelo digital 3D y benchmark abierto. Artículos 4 y 5.'], di: 'Luego entre cuerpos, en el caso real.' },
    r4: { t: 'Defensa · diciembre 2029', b: ['Tres años, cinco artículos.'], di: 'Un artículo por tramo.' },
    lab: { t: 'Laboratorio de Robótica', b: ['Go2, Scout, LIMO, hexápodos, brazos y dron DJI.', 'Validación en simulación (MuJoCo, Isaac Lab, ROS 2) y luego en robots reales.'], di: 'Los robots son el banco de pruebas, no el objeto.' }
  }
};
Object.assign(CARDS.ruta, {
  pub0: { t: 'Artículo 1 · revisión sistemática', b: ['La revisión de 231 estudios: taxonomía 3S, síntesis SWiM y comparación cuerpo–equipo.', 'Revista objetivo: IEEE TNNLS.'], di: 'Es lo que presento hoy.' },
  pub1: { t: 'Artículo 2 · teoría de acoplamiento y simetría', b: ['Teoremas 1 y 2 y la medida H_rol.', 'Destino: AAMAS o JAIR.'], di: 'La base formal de la tesis (OE1).' },
  pub2: { t: 'Artículo 3 · un robot, cómputo igualado', b: ['Comparación de organizaciones de control dentro de un robot, con presupuesto de cómputo igual y búsqueda metaheurística (H5).', 'Destino: CoRL, ICRA o RA-L.'], di: 'Responde B1 y B2 dentro de un cuerpo.' },
  pub3: { t: 'Artículo 4 · equipo heterogéneo en inspección', b: ['Dron, terrestre y Go2 inspeccionando con conectividad degradada (H1–H3).', 'Destino: T-RO o Automation in Construction.'], di: 'El caso post-sismo.' },
  pub4: { t: 'Artículo 5 · benchmark abierto', b: ['Gemelo digital 3D y tareas abiertas para que otros comparen con cómputo igualado (OE4).', 'Destino: NeurIPS, track de datasets.'], di: 'Deja una herramienta para la comunidad.' }
});
CARDS.objetivos = {
  oe0: { t: 'OE1 · modelo del problema', b: ['ANID: modelar el problema de coordinación.', 'Actualizado: modelo matemático de acoplamiento, comunicación y simetría, con teoremas (Teoremas 1 y 2, H_rol).', 'Responde a B3 y H4.'], di: 'Primero entender el problema con matemática.' },
  oe1: { t: 'OE2 · algoritmos de coordinación', b: ['Actualizado: algoritmos MARL de coordinación y búsqueda metaheurística de la organización, siempre con cómputo igualado.', 'Responde a B1, B2 y H5.'], di: 'Aquí está mi aporte en algoritmia y metaheurísticas.' },
  oe2: { t: 'OE3 · exploración activa', b: ['Actualizado: exploración activa como aprendizaje y optimización con recursos limitados (batería, tiempo, enlaces).', 'Responde a B4 y H1–H3.'], di: 'Decidir dónde mirar cuando no se puede mirar todo.' },
  oe3: { t: 'OE4 · gemelo digital y benchmark', b: ['Se mantiene como estaba comprometido en ANID: gemelo digital 3D y benchmark abierto.', 'Responde a B2 y B4.'], di: 'Una herramienta para que otros comparen en igualdad.' }
};
