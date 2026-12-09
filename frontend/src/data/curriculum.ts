import type { CircuitElement, LabelSide, Point, Unit } from '../types/curriculum';

//Diagram helpers: W wire, R resistor, V voltage source, I current source, N node, G ground, A current arrow, M mesh current, T label.
const W = (...points: Point[]): CircuitElement => ({ kind: 'wire', points });
const R = (from: Point, to: Point, label: string, value: string, side?: LabelSide, highlight?: boolean): CircuitElement => ({
  kind: 'resistor', from, to, label, value, side, highlight,
});
//Voltage source: neg is the (-) terminal and pos the (+) terminal.
const V = (neg: Point, pos: Point, label: string, value: string, side?: LabelSide): CircuitElement => ({
  kind: 'vsource', from: neg, to: pos, label, value, side,
});
//Current source: the arrow points from `from` to `to`.
const I = (from: Point, to: Point, label: string, value: string, side?: LabelSide): CircuitElement => ({
  kind: 'isource', from, to, label, value, side,
});
const N = (at: Point, label?: string, side?: LabelSide, open?: boolean): CircuitElement => ({ kind: 'node', at, label, side, open });
const G = (at: Point): CircuitElement => ({ kind: 'ground', at });
const A = (from: Point, to: Point, label: string, side?: LabelSide, highlight?: boolean): CircuitElement => ({
  kind: 'arrow', from, to, label, side, highlight,
});
const M = (at: Point, label: string, ccw?: boolean): CircuitElement => ({ kind: 'mesh', at, label, ccw });
const T = (at: Point, text: string, anchor: 'start' | 'middle' | 'end' = 'middle', muted = false): CircuitElement => ({
  kind: 'text', at, text, anchor, muted,
});

//Fiore Example 7.2.1 circuit, shared by two level 6 exercises.
const FIORE_7_2_1_CIRCUIT = {
  type: 'circuit' as const,
  width: 420,
  height: 260,
  elements: [
    V([60, 210], [60, 60], 'E_1', '15 V', 'left'),
    R([60, 60], [210, 60], 'R_1', '1 kΩ'),
    R([210, 60], [360, 60], 'R_2', '4 kΩ'),
    V([360, 210], [360, 60], 'E_2', '6 V', 'right'),
    R([210, 60], [210, 210], 'R_3', '5 kΩ', 'right'),
    W([60, 210], [360, 210]),
    N([60, 60], 'a', 'top'),
    N([210, 60], 'b', 'top'),
    N([360, 60], 'c', 'top'),
    N([210, 210]),
    G([210, 210]),
  ],
};

//Units and levels, in the order they unlock.
export const UNITS: Unit[] = [
  //Unit 1: Ohm's law basics.
  {
    id: 'u1',
    number: 1,
    title: 'Ley de Ohm y magnitudes básicas',
    description: 'Las tres magnitudes de todo circuito, de dónde salen sus unidades y la ley que las une.',
    levels: [
      //Level 1: voltage, current and resistance. Theory-only questions.
      {
        id: 'n1',
        number: 1,
        unitId: 'u1',
        title: 'Voltaje, corriente y resistencia',
        short: 'V, I y R',
        icon: 'bolt',
        theory: {
          intro: [
            "Imagina un circuito como una **pista cerrada por la que ruedan canicas**. Cada canica es una carga eléctrica (en un cable, las que de verdad se mueven son los electrones). La carga se cuenta en **coulombs (C)**, y un coulomb es un montón de canicas, alrededor de 6.242×10^{18} electrones.",
            "La **corriente (I)** se refiere a cuántas canicas pasan por un punto de la pista cada segundo. Muchas canicas por segundo = mucha corriente. Se mide en **amperes (A)**. 1 A es 1 coulomb por segundo, C/t.",
            "El **voltaje (V)**, también llamado **tensión**, es el 'empujón' que reciben las canicas para moverse de un punto a otro: la energía que se necesita por cada coulomb. Por eso siempre se habla del voltaje **entre dos puntos**. Se mide en **volts (V)**: 1 V es 1 joule por coulomb, J/C.",
            "La **resistencia (R)** es un tramo angosto de la pista, como un embudo. Se opone al paso de las canicas. Como la pista es una sola vuelta, un embudo hace que pasen menos canicas por segundo en toda la pista, no sólo en el embudo. Se mide en **ohms (Ω)**.",
          ],
          keyPoints: [
            "Todo está hecho de átomos con **protones (+)** y **electrones (−)**. Los dos tienen la misma carga, 1.602×10^{−19} C, sólo que de signo contrario. Si a un átomo le faltan electrones queda con carga positiva; si le sobran, con carga negativa.",
            "El **cable** es el **conductor**; el camino que deja pasar la corriente. Es la pista por donde ruedan las canicas, si se corta, el circuito queda abierto y la corriente no existe.",
            "La corriente se mide a través de un elemento y el voltaje se mide entre dos puntos.",
            "Una corriente está bien definida sólo si tiene **valor, signo y dirección**. Por convención la dirección sigue a las cargas positivas: −i hacia la derecha es lo mismo que +i hacia la izquierda. Si un resultado sale negativo, la corriente va al revés de la dirección indicada.",
            "Un voltaje está bien definido sólo si tiene **valor y su par de signos + y −**. V_{ab} = 4 V quiere decir que **a** es el + y **b** es el −. Si sólo hay un punto, como V_b, el otro es **tierra**.",
            "Las **fuentes de voltaje** son los únicos elementos con su + y su − ya marcados; a veces se les llama **E** porque en antaño al voltaje se le decía fuerza electromotriz. En los demás elementos los signos se deducen.",
            "Prefijos que vas a ver todo el tiempo: m (mili) = 10^{−3}, µ (micro) = 10^{−6}, k (kilo) = 10^{3}, M (mega) = 10^{6}.",
          ],
          formulas: [
            { tex: 'V = \\dfrac{J}{C}', vars: ['V: volts', 'J: joules', 'C: coulombs'] },
            { tex: 'I = \\dfrac{C}{t}', vars: ['I: corriente', 'C: coulombs', 't: tiempo en segundos'] },
            { tex: 'R = \\dfrac{V}{I}', vars: ['R: resistencia', 'V: voltaje', 'I: corriente'] },
          ],
          examples: [
            {
              title: 'Carga y número de electrones',
              statement: 'Un dispositivo entrega una corriente de 25 mA. ¿Cuánta carga transfiere en 2 s y a cuántos electrones equivale?',
              steps: [
                'Despeja los coulombs de $I = \\dfrac{C}{t}$: $C = I \\cdot t$.',
                'Sustituye en unidades base: $C = 0.025\\,\\text{A} \\times 2\\,\\text{s} = 0.05\\,\\text{C} = 50\\,\\text{mC}$.',
                'Cada coulomb son $6.242\\times10^{18}$ electrones: $0.05 \\times 6.242\\times10^{18} = 3.121\\times10^{17}$ electrones.',
              ],
              result: '50 mC ≈ 3.121×10^{17} electrones',
            },
          ],
        },
        exercises: [
          {
            id: 'n1e1',
            title: '¿Qué es la corriente?',
            prompt: '¿Cuál de estas frases describe la **corriente eléctrica**?',
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: 'La energía que recibe cada coulomb para moverse entre dos puntos' },
                { id: 'b', text: 'La cantidad de carga que pasa por un punto en cada segundo' },
                { id: 'c', text: 'La oposición de un material al paso de las cargas' },
                { id: 'd', text: 'La cantidad total de electrones que hay dentro de un cable' },
              ],
              correct: 'b',
            },
            hint: 'Piensa en las canicas: la corriente no es cuántas hay, sino cuántas pasan por un punto en cierto tiempo.',
            procedure: [
              'La corriente mide qué tan rápido se mueve la carga: $I = \\dfrac{C}{t}$.',
              'Por eso se mide en coulombs por segundo, es decir, en amperes (1 A = 1 C/s).',
              'Energía por coulomb es el voltaje y oposición al paso de las cargas es la resistencia.',
              'Un cable siempre tiene electrones, haya o no corriente: lo que importa es que se muevan.',
            ],
            result: 'La carga que pasa por un punto cada segundo',
          },
          {
            id: 'n1e2',
            title: '¿Qué es el voltaje?',
            prompt: '¿Cuál de estas frases describe el **voltaje** entre dos puntos?',
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: 'La velocidad a la que viajan los electrones por el cable' },
                { id: 'b', text: 'La cantidad de carga que pasa por un punto en cada segundo' },
                { id: 'c', text: 'La resistencia que hay entre esos dos puntos' },
                { id: 'd', text: 'La energía que se necesita por cada coulomb para mover la carga de un punto al otro' },
              ],
              correct: 'd',
            },
            hint: 'Recuerda la fórmula $V = \\dfrac{J}{C}$: joules entre coulombs.',
            procedure: [
              'El voltaje es energía por unidad de carga: $V = \\dfrac{J}{C}$.',
              'Por eso 1 V = 1 J/C: un volt le da un joule de energía a cada coulomb.',
              'Carga por segundo es la corriente; la resistencia es otra magnitud.',
              'El voltaje es el empujón, no la velocidad de los electrones (que de hecho es muy lenta).',
            ],
            result: 'La energía por coulomb para mover la carga entre dos puntos',
          },
          {
            id: 'n1e3',
            title: '¿Qué es un ohm?',
            prompt: 'Las unidades eléctricas se definen unas a partir de otras. ¿Cuál es la definición correcta de **1 ohm (Ω)**?',
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: 'La carga de 1 coulomb que pasa por un punto cada segundo' },
                { id: 'b', text: 'La energía de 1 joule que recibe cada coulomb de carga' },
                { id: 'c', text: 'La resistencia por la que circula 1 A cuando entre sus extremos hay 1 V' },
                { id: 'd', text: 'La resistencia de un cable de cobre de 1 metro de largo' },
              ],
              correct: 'c',
            },
            hint: 'Dos de las opciones describen otras unidades: una es el ampere y otra el volt. El ohm sale directo de $R = \\dfrac{V}{I}$.',
            procedure: [
              'De $R = \\dfrac{V}{I}$: si $V = 1\\,\\text{V}$ e $I = 1\\,\\text{A}$, entonces $R = 1\\,\\Omega$. Por eso $1\\,\\Omega = 1\\,\\text{V}/A$.',
              '1 C por segundo es la definición del ampere y 1 J por coulomb la del volt.',
              'La resistencia de un cable depende de su material, largo y grosor, así que no sirve como definición.',
            ],
            result: '1 Ω = 1 V/A: pasa 1 A cuando hay 1 V',
          },
          {
            id: 'n1e4',
            title: 'El papel del cable',
            prompt: 'En un circuito, ¿qué función cumple el **cable**?',
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: 'Es el conductor: el camino que permite que pase la corriente' },
                { id: 'b', text: 'Genera el voltaje que empuja a las cargas' },
                { id: 'c', text: 'Frena la corriente para proteger a los demás elementos' },
                { id: 'd', text: 'Guarda la carga mientras el circuito está apagado' },
              ],
              correct: 'a',
            },
            hint: 'Vuelve a la pista de canicas: ¿qué parte del circuito es la pista por la que ruedan?',
            procedure: [
              'Un circuito son elementos unidos en una trayectoria cerrada por hilos llamados **conductores eléctricos**: los cables. Suelen ser de cobre, por el que los electrones se mueven con facilidad.',
              'Es la pista que une la fuente con los demás elementos; si se corta, el circuito queda abierto y no hay corriente.',
              'El voltaje lo da la fuente, frenar la corriente es tarea del resistor, y el cable no guarda carga.',
            ],
            result: 'Es el conductor que permite el paso de la corriente',
          },
        ],
      },
      //Level 2: Ohm's law and power.
      {
        id: 'n2',
        number: 2,
        unitId: 'u1',
        title: 'Ley de Ohm y potencia',
        short: 'Ohm y potencia',
        icon: 'ohm',
        theory: {
          intro: [
            "La corriente **sube con el voltaje** y **baja con la resistencia**, $I = \\dfrac{V}{R}$, o despejando, **V = I · R**. En otras palabras, si empujas más fuerte, pasan más canicas; si el embudo es más angosto, pasan menos.",
            "Truco para recordar las fórmulas: Viva la Revolución y la Independencia V = R·I. De esta fórmula se pueden sacar todas las demás, como: I = V/R y R = V/I.",
            "La **potencia (P)** es qué tan rápido se gasta (o se entrega) la energía. Se mide en **watts (W)**: un foco de 100 W gasta energía el doble de rápido que uno de 50 W.",
            "En un resistor esa energía se vuelve calor: las canicas que se atoran en el embudo lo calientan. Por eso cada resistor aguanta una potencia máxima antes de quemarse.",
          ],
          keyPoints: [
            "La ley de Ohm se aplica **a un resistor**: V es el voltaje entre sus extremos e I la corriente que lo atraviesa.",
            "**Convención de signos pasiva:** en un resistor el + se marca por donde **entra** la corriente y - por donde **sale**. Con esa regla, si P = V·I sale **positiva** el elemento **consume** potencia, y si sale **negativa** la **genera**, aunque un resistor siempre consume al ser **pasivo**.",
            "Revisa por cuál terminal entra la corriente. Si entra por el +, el elemento absorbe potencia (como un foco o un resistor). Si sale por el +, la genera (como una batería que empuja).",
            "Las fuentes son elementos **activos**: entregan energía. Los resistores son **pasivos**: la consumen. La potencia que entregan las fuentes es igual a la que consumen los resistores; si sumas todas las potencias con su signo, da cero.",
            "Las tres fórmulas de la potencia dan lo mismo; usa la que tenga los datos que ya conoces.",
            "Una fuente de corriente decide cuántas canicas pasan; el voltaje en sus terminales lo decide el resto del circuito.",
          ],
          formulas: [
            { tex: 'I = \\dfrac{V}{R}', vars: ['I: corriente en amperes (A)', 'V: voltaje en volts (V)', 'R: resistencia en ohms (Ω)'], desc: 'Ley de Ohm: la corriente es directamente proporcional al voltaje e inversamente proporcional a la resistencia.' },
            { tex: 'V = IR', desc: 'Ley de Ohm despejando el voltaje.' },
            { tex: 'P = VI', vars: ['P: potencia en watts (W)', 'V: voltaje en volts (V)', 'I: corriente en amperes (A)'], desc: 'Potencia eléctrica. Con la convención pasiva: positiva consume, negativa genera.' },
            { tex: 'P = \\dfrac{V^2}{R}', desc: 'Potencia en un resistor cuando conoces su voltaje.' },
            { tex: 'P = I^2 R', desc: 'Potencia en un resistor cuando conoces su corriente.' },
            { tex: 'w = pt', desc: 'Energía con potencia constante durante un tiempo t.' },
          ],
          examples: [
            {
              title: 'Batería de 9 V y resistor de 40 Ω',
              statement: 'Una batería de 9 V se conecta a un resistor de 40 Ω. Calcula la corriente y la potencia mínima que debe soportar el resistor.',
              diagram: {
                type: 'circuit',
                width: 320,
                height: 230,
                elements: [
                  V([60, 180], [60, 60], 'E', '9 V', 'left'),
                  W([60, 60], [250, 60]),
                  R([250, 60], [250, 180], 'R', '40 Ω', 'right'),
                  W([250, 180], [60, 180]),
                  A([110, 60], [190, 60], 'I', 'top', true),
                ],
              },
              steps: [
                'Ley de Ohm: $I = \\dfrac{V}{R} = \\dfrac{9\\,\\text{V}}{40\\,\\Omega} = 0.225\\,\\text{A}$ (225 mA).',
                'Potencia: $P = V \\cdot I = 9\\,\\text{V} \\times 0.225\\,\\text{A} = 2.025\\,\\text{W}$.',
                'Comprobación: $P = \\dfrac{V^2}{R} = \\dfrac{81}{40} = 2.025\\,\\text{W}$. El resistor debe aguantar al menos 2.025 W (en la práctica se elige uno mayor, por ejemplo de 3 W o 5 W).',
              ],
              result: 'I = 225 mA,  P = 2.025 W'
            },
          ],
        },
        exercises: [
          {
            id: 'n2e1',
            title: 'Resistencia de una plancha',
            prompt: 'Una plancha eléctrica consume 2 A cuando se conecta a 120 V. ¿Cuál es su resistencia? Escribe el resultado y elige su unidad.',
            answer: { type: 'numeric', quantity: 'resistance', value: 60, symbol: 'R' },
            hint: 'Despeja R de la ley de Ohm: $R = \\dfrac{V}{I}$.',
            procedure: ['$R = \\dfrac{V}{I}$', '$R = \\dfrac{120\\,\\text{V}}{2\\,\\text{A}}$', '$R = 60\\,\\Omega$'],
            result: '$R = 60\\,\\Omega$',
          },
          {
            id: 'n2e2',
            title: 'Corriente en un resistor',
            prompt: 'En el circuito, calcula la corriente i que circula por el resistor de 5 kΩ.',
            diagram: {
              type: 'circuit',
              width: 320,
              height: 230,
              elements: [
                V([60, 180], [60, 60], 'v_s', '30 V', 'left'),
                W([60, 60], [250, 60]),
                R([250, 60], [250, 180], 'R', '5 kΩ', 'right'),
                W([250, 180], [60, 180]),
                A([110, 60], [190, 60], 'i', 'top', true),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: "6 A" },
                { id: 'b', text: "0.6 mA" },
                { id: 'c', text: "6 mA" },
                { id: 'd', text: "150 A" },
              ],
              correct: 'c',
            },
            hint: '$i = \\dfrac{v}{R}$. Convierte 5 kΩ a 5000 Ω, o recuerda que volts entre kilohms da miliamperes.',
            procedure: [
              'El resistor está directamente conectado a la fuente: v = 30 V.',
              '$i = \\dfrac{v}{R} = \\dfrac{30\\,\\text{V}}{5\\,\\text{k}\\Omega} = 6\\,\\text{mA}$',
              'De paso, la potencia es $p = v \\cdot i = 30\\,\\text{V} \\times 6\\,\\text{mA} = 180\\,\\text{mW}$.',
            ],
            result: '$i = 6\\,\\text{mA}$',
          },
          {
            id: 'n2e3',
            title: 'Potencia con fuente de corriente',
            prompt: 'Una fuente de corriente de 10 mA alimenta un resistor de 2.2 kΩ. ¿Qué potencia disipa el resistor? Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 320,
              height: 230,
              elements: [
                I([60, 180], [60, 60], 'I_s', '10 mA', 'left'),
                W([60, 60], [250, 60]),
                R([250, 60], [250, 180], 'R', '2.2 kΩ', 'right', true),
                W([250, 180], [60, 180]),
              ],
            },
            answer: { type: 'numeric', quantity: 'power', value: 0.22, symbol: 'P' },
            hint: 'Con corriente y resistencia, usa $P = I^2 R$. Trabaja en A y Ω: 10 mA = 0.01 A y 2.2 kΩ = 2200 Ω.',
            procedure: [
              'Voltaje en el resistor: $V = I \\cdot R = 10\\,\\text{mA} \\times 2.2\\,\\text{k}\\Omega = 22\\,\\text{V}$',
              'Potencia: $P = I^2 R = (0.01\\,\\text{A})^2 \\times 2200\\,\\Omega = 0.22\\,\\text{W}$',
              'Comprobación: $P = V \\cdot I = 22\\,\\text{V} \\times 0.01\\,\\text{A} = 0.22\\,\\text{W}$',
            ],
            result: '$P = 0.22\\,\\text{W}$ (220 mW)',
          },
          {
            id: 'n2e4',
            title: 'Resistor para una potencia dada',
            prompt: 'Una fuente de corriente de 2 A alimenta un resistor R. ¿Qué valor debe tener R para que la fuente entregue 24 W?',
            diagram: {
              type: 'circuit',
              width: 320,
              height: 230,
              elements: [
                I([60, 180], [60, 60], 'I_s', '2 A', 'left'),
                W([60, 60], [250, 60]),
                R([250, 60], [250, 180], 'R', '?', 'right', true),
                W([250, 180], [60, 180]),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '12 Ω' },
                { id: 'b', text: '48 Ω' },
                { id: 'c', text: '6 Ω' },
                { id: 'd', text: '3 Ω' },
              ],
              correct: 'c',
            },
            hint: 'La potencia que entrega la fuente es la que disipa R. Despeja R de $P = I^2 R$; no olvides elevar la corriente al cuadrado.',
            procedure: [
              'La potencia generada por la fuente = potencia disipada por R.',
              '$R = \\dfrac{P}{I^2} = \\dfrac{24\\,\\text{W}}{(2\\,\\text{A})^2} = \\dfrac{24}{4} = 6\\,\\Omega$',
              'Comprobación: $V = 2\\,\\text{A} \\times 6\\,\\Omega = 12\\,\\text{V}$ y $P = 12\\,\\text{V} \\times 2\\,\\text{A} = 24\\,\\text{W}$.',
            ],
            result: '$R = 6\\,\\Omega$',
          },
        ],
      },
    ],
  },
  //Unit 2: connections.
  {
    id: 'u2',
    number: 2,
    title: 'Conexiones',
    description: 'Cómo se combinan los resistores y cómo se reparten voltaje y corriente.',
    levels: [
      //Level 3: resistors in series and parallel. Resistors only, no sources.
      {
        id: 'n3',
        number: 3,
        unitId: 'u2',
        title: 'Serie y paralelo',
        short: 'Serie y paralelo',
        icon: 'series',
        theory: {
          intro: [
            "**En serie** la pista no tiene desvíos, por lo que **la corriente es la misma**, cada canica pasa por todos los resistores, uno tras otro. Por eso la corriente es **la misma** en todos lados, y cada embudo que agregas suma resistencia. Para comprobarlo, imagina una corriente de prueba: si sólo tiene **un camino** para cruzarlos, están en serie. Dicho de otro modo, dos resistores están en serie si comparten un nodo al que no se conecta nada más.",
            "**En paralelo** la pista se abre en varios carriles que salen del mismo punto y llegan al mismo punto, entonces cada camino **comparte el voltaje**. Cada canica elige un carril. Todos los carriles reciben **el mismo voltaje**, y entre más carriles abras, más fácil pasan las canicas: la resistencia total **baja**. Para comprobarlo: si los dos extremos de cada resistor tocan **los mismos dos nodos**, están en paralelo, aunque en el dibujo no se vean uno junto al otro.",
            "Un grupo de resistores se puede cambiar por uno solo que haga exactamente lo mismo, la **resistencia equivalente**. Es como resumir varios embudos en uno.",
          ],
          keyPoints: [
            "En paralelo el total siempre es **menor** que el resistor más chico. Si te sale mayor, revisa tus cuentas.",
            "En serie el total siempre es **mayor** que el resistor más grande. Similar pero contrario al caso de el paralelo",
            "Si los n resistores son **iguales**: en serie el total es n·R y en paralelo es R/n.",
            "R_1 ∥ R_2 se lee R_1 en paralelo con R_2; es la forma corta de escribir producto entre suma.",
            "Las fuentes también se pueden sumar, cada una con su signo. Las de voltaje se suman cuando están **en serie** y las de corriente cuando están **en paralelo**, de otra forma es imposible.",
          ],
          formulas: [
            { tex: 'R_{eq} = R_1 + R_2 + \\cdots + R_n', desc: 'Resistencias en serie: se suman todas.' },
            { tex: 'R_{eq} = nR_n', desc: 'n resistencias iguales en serie.' },
            { tex: 'R_{eq} = \\dfrac{1}{\\dfrac{1}{R_1} + \\dfrac{1}{R_2} + \\cdots + \\dfrac{1}{R_n}}', desc: 'Resistencias en paralelo: inverso de la suma de los inversos. Siempre sale menor que la más chica.' },
            { tex: 'R_{eq} = \\dfrac{R_1 R_2}{R_1 + R_2}', desc: 'Dos resistencias en paralelo: producto entre suma.' },
            { tex: 'R_{eq} = \\dfrac{R_n}{n}', desc: 'n resistencias iguales en paralelo.' },
            { tex: 'R_{eq} = R_1 \\parallel R_2', desc: 'Notación: R_1 en paralelo con R_2.' },
          ],
          examples: [
            {
              title: 'Tres resistores en paralelo',
              statement: 'Determina la resistencia equivalente de 2 kΩ, 6 kΩ y 12 kΩ conectados en paralelo.',
              diagram: {
                type: 'circuit',
                width: 460,
                height: 220,
                elements: [
                  W([50, 50], [420, 50]),
                  W([50, 170], [420, 170]),
                  R([180, 50], [180, 170], 'R_1', '2 kΩ', 'right'),
                  R([300, 50], [300, 170], 'R_2', '6 kΩ', 'right'),
                  R([420, 50], [420, 170], 'R_3', '12 kΩ', 'right'),
                  N([50, 50], 'a', 'left', true),
                  N([50, 170], 'b', 'left', true),
                  N([180, 50]), N([300, 50]), N([180, 170]), N([300, 170]),
                ],
              },
              steps: [
                'Fórmula de recíprocos (en kΩ): $\\dfrac{1}{R_{eq}} = \\dfrac{1}{2} + \\dfrac{1}{6} + \\dfrac{1}{12} = \\dfrac{6 + 2 + 1}{12} = \\dfrac{9}{12}$',
                'Se voltea la fracción: $R_{eq} = \\dfrac{12}{9}\\,\\text{k}\\Omega = 1.333\\,\\text{k}\\Omega$.',
                'Otra vía (producto entre suma, por pares): $6 \\parallel 12 = \\dfrac{6\\cdot12}{6+12} = 4\\,\\text{k}\\Omega$; luego $2 \\parallel 4 = \\dfrac{2\\cdot4}{2+4} = 1.333\\,\\text{k}\\Omega$.',
                'Comprobación: 1.333 kΩ es menor que el resistor más pequeño (2 kΩ), como debe ser.',
              ],
              result: 'R_{eq} ≈ 1.333 kΩ',
            },
          ],
        },
        exercises: [
          {
            id: 'n3e1',
            title: 'Cadena de resistores en serie',
            prompt: 'Calcula la resistencia equivalente entre las terminales a y b. Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 420,
              height: 250,
              elements: [
                R([60, 60], [200, 60], 'R_1', '120 Ω'),
                R([200, 60], [340, 60], 'R_2', '390 Ω'),
                R([340, 60], [340, 190], 'R_3', '560 Ω', 'right'),
                R([340, 190], [200, 190], 'R_4', '470 Ω', 'bottom'),
                W([200, 190], [60, 190]),
                N([60, 60], 'a', 'left', true),
                N([60, 190], 'b', 'left', true),
              ],
            },
            answer: { type: 'numeric', quantity: 'resistance', value: 1540, symbol: 'R_{eq}' },
            hint: 'Todos los resistores están en un solo camino: en serie, las resistencias simplemente se suman.',
            procedure: [
              '$R_{eq} = R_1 + R_2 + R_3 + R_4$',
              '$R_{eq} = 120 + 390 + 560 + 470$',
              '$R_{eq} = 1540\\,\\Omega = 1.54\\,\\text{k}\\Omega$',
            ],
            result: '$R_{eq} = 1540\\,\\Omega$',
          },
          {
            id: 'n3e2',
            title: 'Dos resistores en paralelo',
            prompt: 'Calcula la resistencia equivalente entre las terminales a y b.',
            diagram: {
              type: 'circuit',
              width: 380,
              height: 230,
              elements: [
                W([50, 50], [320, 50]),
                W([50, 180], [320, 180]),
                R([190, 50], [190, 180], 'R_1', '600 Ω', 'right'),
                R([320, 50], [320, 180], 'R_2', '400 Ω', 'right'),
                N([50, 50], 'a', 'left', true),
                N([50, 180], 'b', 'left', true),
                N([190, 50]), N([190, 180]),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '1000 Ω' },
                { id: 'b', text: '240 Ω' },
                { id: 'c', text: '500 Ω' },
                { id: 'd', text: '0.0042 Ω' },
              ],
              correct: 'b',
            },
            hint: 'Son dos resistores en paralelo: usa producto entre suma.',
            procedure: [
              'Dos resistores en paralelo: $R_{eq} = \\dfrac{R_1 \\cdot R_2}{R_1 + R_2}$',
              '$R_{eq} = \\dfrac{600 \\cdot 400}{600 + 400} = \\dfrac{240\\,000}{1000}$',
              '$R_{eq} = 240\\,\\Omega$, menor que el más chico (400 Ω), como debe ser.',
            ],
            result: '$R_{eq} = 240\\,\\Omega$',
          },
          {
            id: 'n3e3',
            title: 'Cuatro resistores en paralelo',
            prompt: 'Calcula la resistencia equivalente entre las terminales a y b. Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 520,
              height: 230,
              elements: [
                W([50, 50], [470, 50]),
                W([50, 180], [470, 180]),
                R([170, 50], [170, 180], 'R_1', '200 Ω', 'right'),
                R([270, 50], [270, 180], 'R_2', '200 Ω', 'right'),
                R([370, 50], [370, 180], 'R_3', '600 Ω', 'right'),
                R([470, 50], [470, 180], 'R_4', '600 Ω', 'right'),
                N([50, 50], 'a', 'left', true),
                N([50, 180], 'b', 'left', true),
                N([170, 50]), N([270, 50]), N([370, 50]), N([170, 180]), N([270, 180]), N([370, 180]),
              ],
            },
            answer: { type: 'numeric', quantity: 'resistance', value: 75, symbol: 'R_{eq}' },
            hint: 'Junta los iguales: dos de 200 Ω en paralelo dan la mitad, y lo mismo con los de 600 Ω.',
            procedure: [
              'Iguales en paralelo dan la mitad: $200 \\parallel 200 = 100\\,\\Omega$ y $600 \\parallel 600 = 300\\,\\Omega$',
              '$R_{eq} = 100 \\parallel 300 = \\dfrac{100 \\cdot 300}{100 + 300} = 75\\,\\Omega$',
            ],
            result: '$R_{eq} = 75\\,\\Omega$',
          },
          {
            id: 'n3e4',
            title: 'Serie y paralelo juntos',
            prompt: 'Calcula la resistencia equivalente entre las terminales a y b.',
            diagram: {
              type: 'circuit',
              width: 420,
              height: 240,
              elements: [
                R([50, 60], [220, 60], 'R_1', '8 Ω'),
                W([220, 60], [360, 60]),
                R([220, 60], [220, 190], 'R_2', '3 Ω', 'right'),
                R([360, 60], [360, 190], 'R_3', '6 Ω', 'right'),
                W([360, 190], [50, 190]),
                N([50, 60], 'a', 'left', true),
                N([50, 190], 'b', 'left', true),
                N([220, 60]), N([220, 190]),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '17 Ω' },
                { id: 'b', text: '10 Ω' },
                { id: 'c', text: '1.6 Ω' },
                { id: 'd', text: '4.24 Ω' },
              ],
              correct: 'b',
            },
            hint: 'Primero resuelve el paralelo (3 Ω y 6 Ω) y después súmale el de 8 Ω, que está en serie.',
            procedure: [
              'Paralelo: $3 \\parallel 6 = \\dfrac{3 \\cdot 6}{3 + 6} = 2\\,\\Omega$',
              'Serie con el de 8 Ω: $R_{eq} = 8 + 2 = 10\\,\\Omega$',
            ],
            result: '$R_{eq} = 10\\,\\Omega$',
          },
        ],
      },
      //Level 4: voltage and current dividers, with circuits where the divider skips steps.
      {
        id: 'n4',
        number: 4,
        unitId: 'u2',
        title: 'Divisores de voltaje y corriente',
        short: 'Divisores',
        icon: 'divider',
        theory: {
          intro: [
            "En un circuito en **serie**, el voltaje de la fuente se reparte entre los resistores. Cada uno se lleva una parte proporcional a su valor, así que entre más grande sea la resistencia, mayor voltaje le toca. Para esto se usa el **divisor de voltaje**",
            "En **paralelo** pasa algo similar pero con la corriente, la corriente se reparte entre los carriles disponibles. Como la corriente prefiere ir por el camino de menor resistencia, por la resistencia más chica pasa más corriente. Eso es el **divisor de corriente**.",
            "Los divisores permiten sacar el voltaje o la corriente de una parte del circuito sin tener que calcular todo lo demás.",
          ],
          keyPoints: [
            "El divisor de voltaje sólo se puede aplicar cuando las resistencias están **en serie**.",
            "En el divisor de corriente para dos ramas, arriba de la fracción siempre va la resistencia **de la otra rama**. Por eso el camino más 'angosto' recibe menos corriente.",
            "La fórmula del divisor de corriente es para **dos** ramas en paralelo. Si hay más, se sacan resistencias equivalentes y luego se aplica en la rama de interés.",
          ],
          formulas: [
            { tex: 'V_{R_x} = V_T\\left(\\dfrac{R_x}{R_T}\\right)', desc: 'Divisor de voltaje para resistencias en serie. Arriba va la resistencia donde buscas el voltaje.' },
            { tex: 'I_1 = I_T\\left(\\dfrac{R_2}{R_1 + R_2}\\right)', desc: 'Divisor de corriente para la rama 1 (dos resistencias en paralelo).' },
            { tex: 'I_2 = I_T\\left(\\dfrac{R_1}{R_1 + R_2}\\right)', desc: 'Divisor de corriente para la rama 2. Recuerda que arriba va la resistencia de la otra rama.' },
          ],
          examples: [
            {
              title: 'Voltaje en el resistor de 100 Ω',
              statement: 'Encuentra el voltaje V_b en el nodo b (en el resistor de 100 Ω) y la corriente del circuito.',
              diagram: {
                type: 'circuit',
                width: 340,
                height: 250,
                elements: [
                  V([60, 190], [60, 60], 'E', '12 V', 'left'),
                  R([60, 60], [260, 60], 'R_1', '200 Ω'),
                  R([260, 60], [260, 190], 'R_2', '100 Ω', 'right', true),
                  W([260, 190], [60, 190]),
                  N([260, 60], 'b', 'top'),
                  G([160, 190]),
                  N([160, 190]),
                ],
              },
              steps: [
                'Camino 1 (ley de Ohm): $R_T = 300\\,\\Omega \\Rightarrow I = \\dfrac{12\\,\\text{V}}{300\\,\\Omega} = 40\\,\\text{mA} \\Rightarrow V_b = 40\\,\\text{mA} \\times 100\\,\\Omega = 4\\,\\text{V}$.',
                'Camino 2 (divisor de voltaje): $V_b = 12\\,\\text{V}\\left(\\dfrac{100\\,\\Omega}{300\\,\\Omega}\\right) = 4\\,\\text{V}$, sin calcular antes la corriente.',
                'Comprobación con LVK: el resistor de 200 Ω tiene 8 V y 8 V + 4 V = 12 V.',
              ],
              result: 'V_b = 4 V,  I = 40 mA',
            },
          ],
        },
        exercises: [
          {
            id: 'n4e1',
            title: 'Divisor de voltaje con dos resistores',
            prompt: 'Usa el divisor de voltaje para encontrar el voltaje en $R_1$ (2 Ω).',
            diagram: {
              type: 'circuit',
              width: 360,
              height: 240,
              elements: [
                V([60, 190], [60, 60], 'V_T', '20 V', 'left'),
                R([60, 60], [260, 60], 'R_1', '2 Ω', 'top', true),
                R([260, 60], [260, 190], 'R_2', '3 Ω', 'right'),
                W([260, 190], [60, 190]),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '8 V' },
                { id: 'b', text: '12 V' },
                { id: 'c', text: '10 V' },
                { id: 'd', text: '4 V' },
              ],
              correct: 'a',
            },
            hint: 'En serie el voltaje se reparte según el tamaño: $V_{R_x} = V_T\\left(\\dfrac{R_x}{R_T}\\right)$ con $R_T = 2 + 3$.',
            procedure: [
              '$R_T = 2 + 3 = 5\\,\\Omega$',
              '$V_{R1} = V_T\\left(\\dfrac{R_1}{R_T}\\right) = 20\\,\\text{V}\\left(\\dfrac{2\\,\\Omega}{5\\,\\Omega}\\right) = 8\\,\\text{V}$',
              'El resto se lo queda $R_2$: $20 - 8 = 12\\,\\text{V}$ ✓',
            ],
            result: '$V_{R1} = 8\\,\\text{V}$',
          },
          {
            id: 'n4e2',
            title: 'Divisor de voltaje con tres resistores',
            prompt: 'Usa la regla del divisor de voltaje para encontrar la caída de voltaje en $R_2$. Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 380,
              height: 270,
              elements: [
                V([60, 200], [60, 60], 'V_T', '45 V', 'left'),
                R([60, 60], [290, 60], 'R_1', '5 kΩ'),
                R([290, 60], [290, 200], 'R_2', '10 kΩ', 'right', true),
                R([290, 200], [60, 200], 'R_3', '7.5 kΩ', 'bottom'),
              ],
            },
            answer: { type: 'numeric', quantity: 'voltage', value: 20, symbol: 'V_{R2}' },
            hint: 'Suma las tres resistencias para tener $R_T$ y aplica $V_{R_x} = V_T\\left(\\dfrac{R_x}{R_T}\\right)$ con $R_x = R_2$.',
            procedure: [
              '$R_T = 5 + 10 + 7.5 = 22.5\\,\\text{k}\\Omega$',
              '$V_{R2} = 45\\,\\text{V}\\left(\\dfrac{10\\,\\text{k}\\Omega}{22.5\\,\\text{k}\\Omega}\\right) = 20\\,\\text{V}$',
              'Las otras caídas: $V_{R1} = 10\\,\\text{V}$ y $V_{R3} = 15\\,\\text{V}$; $10 + 20 + 15 = 45\\,\\text{V}$ ✓',
            ],
            result: '$V_{R2} = 20\\,\\text{V}$',
          },
          {
            id: 'n4e3',
            title: 'Divisor de corriente con fuente de corriente',
            prompt: 'La fuente entrega 10 A a dos resistores en paralelo. ¿Cuánta corriente pasa por $R_1$ (15 Ω)? Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 380,
              height: 240,
              elements: [
                I([60, 190], [60, 60], 'I_T', '10 A', 'left'),
                W([60, 60], [330, 60]),
                W([60, 190], [330, 190]),
                R([200, 60], [200, 190], 'R_1', '15 Ω', 'right', true),
                R([330, 60], [330, 190], 'R_2', '5 Ω', 'right'),
                N([200, 60]), N([200, 190]),
              ],
            },
            answer: { type: 'numeric', quantity: 'current', value: 2.5, symbol: 'I_1' },
            hint: 'Divisor de corriente: $I_1 = I_T\\left(\\dfrac{R_2}{R_1 + R_2}\\right)$. Arriba va la resistencia de la otra rama.',
            procedure: [
              '$I_1 = I_T\\left(\\dfrac{R_2}{R_1 + R_2}\\right) = \\dfrac{10\\,\\text{A} \\cdot 5\\,\\Omega}{15\\,\\Omega + 5\\,\\Omega} = 2.5\\,\\text{A}$',
              '$I_2 = I_T\\left(\\dfrac{R_1}{R_1 + R_2}\\right) = \\dfrac{10\\,\\text{A} \\cdot 15\\,\\Omega}{20\\,\\Omega} = 7.5\\,\\text{A}$',
              'Comprobación: $2.5 + 7.5 = 10\\,\\text{A}$ ✓ (el carril angosto, 15 Ω, recibe menos).',
            ],
            result: '$I_1 = 2.5\\,\\text{A}$',
          },
          {
            id: 'n4e4',
            title: 'Reparto de corriente entre dos ramas',
            prompt: 'Al paralelo entran 3 A. ¿Cuánta corriente pasa por $R_2$ (6 Ω)?',
            diagram: {
              type: 'circuit',
              width: 380,
              height: 230,
              elements: [
                W([50, 50], [330, 50]),
                W([50, 180], [330, 180]),
                R([200, 50], [200, 180], 'R_1', '3 Ω', 'right'),
                R([330, 50], [330, 180], 'R_2', '6 Ω', 'right', true),
                N([50, 50], undefined, 'left', true),
                N([50, 180], undefined, 'left', true),
                N([200, 50]), N([200, 180]),
                A([70, 50], [150, 50], 'I_T = 3 A', 'top', true),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '2 A' },
                { id: 'b', text: '1 A' },
                { id: 'c', text: '1.5 A' },
                { id: 'd', text: '3 A' },
              ],
              correct: 'b',
            },
            hint: 'Para la rama de 6 Ω, arriba va la resistencia de la otra rama: $I_2 = I_T\\left(\\dfrac{R_1}{R_1 + R_2}\\right)$.',
            procedure: [
              '$I_2 = I_T\\left(\\dfrac{R_1}{R_1 + R_2}\\right) = \\dfrac{3\\,\\text{A} \\cdot 3\\,\\Omega}{3\\,\\Omega + 6\\,\\Omega} = 1\\,\\text{A}$',
              'Por el de 3 Ω pasa el resto: $I_1 = 3 - 1 = 2\\,\\text{A}$ ✓',
            ],
            result: '$I_2 = 1\\,\\text{A}$',
          },
        ],
      },
    ],
  },
  //Unit 3: network analysis.
  {
    id: 'u3',
    number: 3,
    title: 'Análisis de redes',
    description: 'Las leyes de Kirchhoff y los métodos sistemáticos para circuitos con varias fuentes.',
    levels: [
      //Level 5: Kirchhoff's laws. Each exercise asks for one missing voltage or current.
      {
        id: 'n5',
        number: 5,
        unitId: 'u3',
        title: 'Leyes de Kirchhoff',
        short: 'Kirchhoff',
        icon: 'kirchhoff',
        theory: {
          intro: [
            "La **Ley de Corrientes de Kirchhoff (LCK)** dice que toda la corriente que entra a un nodo tiene que ser igual a la que sale. En otras palabras, en un cruce de la pista (un nodo) no aparecen ni desaparecen canicas.",
            "La **Ley de Voltajes de Kirchhoff (LVK)** redacta que la suma de voltajes en un circuito cerrado es igual a cero. Piensa en el voltaje como **puntos**: al cruzar una fuente de − a + ganas puntos, viceversa se pierden; y al pasar por un resistor los gastas. Si das una vuelta completa y regresas al mismo punto, lo que ganaste menos lo que gastaste siempre da **cero**.",
            "Antes de empezar, propón un sentido para cada corriente. Si al final el resultado es negativo, no pasa nada, solo significa que en realidad va en dirección contraria.",
          ],
          keyPoints: [
            "**Nodo:** punto donde se unen dos o más elementos. El cable por sí solo no cuenta como elemento, así que un tramo continuo de cable sigue siendo **el mismo nodo** aunque tenga varias esquinas.",
            "**Rama:** camino entre dos nodos vecinos (hay una por cada elemento). **Lazo o trayectoria cerrada:** camino que sale de un nodo y vuelve al mismo sin pasar dos veces por otro.",
            "En la LCK necesitas ponerle dirección a la corriente de cada rama. Las fuentes de corriente ya tienen dirección; en las demás, se proponen.",
            "En la LVK marca los signos + y − de cada resistor con la convención pasiva (+ por donde entra tu corriente). Al recorrer el lazo, a cada voltaje se le pone **el primer signo que te encuentres**: entrar a una fuente por el − es −E y entrar a un resistor por el + es +IR.",
            "Puedes recorrer el circuito cerrado en sentido horario o antihorario, el resultado es igual y sólo cambian los signos de toda la ecuación.",
            "En un circuito en serie, las fuentes que se oponen se restan y la más grande decide hacia dónde va la corriente.",
            "Lo mismo aplica para la potencia, lo que entregan las fuentes siempre es igual a lo que absorben los resistores.",
          ],
          formulas: [
            { tex: '\\sum I_{\\text{entran}} = \\sum I_{\\text{salen}}', desc: 'LCK: la suma de corrientes que entran a un nodo es igual a la suma de las que salen.' },
            { tex: '\\sum V_{\\text{trayectoria}} = 0\\ \\text{V}', desc: 'LVK: la suma de todos los voltajes en una trayectoria cerrada siempre da cero.' },
          ],
          examples: [
            {
              title: 'Lazo con dos fuentes opuestas',
              statement: 'Encuentra la corriente del lazo y verifica la LVK.',
              diagram: {
                type: 'circuit',
                width: 380,
                height: 260,
                elements: [
                  V([60, 200], [60, 60], 'E_1', '12 V', 'left'),
                  R([60, 60], [310, 60], 'R_1', '100 Ω'),
                  V([310, 200], [310, 60], 'E_2', '1.5 V', 'right'),
                  R([310, 200], [60, 200], 'R_2', '400 Ω', 'bottom'),
                  M([185, 130], 'I'),
                ],
              },
              steps: [
                'Las fuentes se oponen (ambas con + arriba): fuente neta = 12 V − 1.5 V = 10.5 V; domina la de 12 V, así que la corriente circula en sentido horario.',
                '$R_T = 100\\,\\Omega + 400\\,\\Omega = 500\\,\\Omega \\Rightarrow I = \\dfrac{10.5\\,\\text{V}}{500\\,\\Omega} = 21\\,\\text{mA}$.',
                'Caídas: $V_{100} = 21\\,\\text{mA} \\times 100\\,\\Omega = 2.1\\,\\text{V}$,  $V_{400} = 21\\,\\text{mA} \\times 400\\,\\Omega = 8.4\\,\\text{V}$.',
                'LVK: puntos ganados = 12 V; puntos gastados = 2.1 + 1.5 + 8.4 = 12 V ✓',
              ],
              result: 'I = 21 mA (sentido horario)',
            },
          ],
        },
        exercises: [
          {
            id: 'n5e1',
            title: 'Corriente que sale de un nodo',
            prompt: 'Al nodo llegan dos corrientes. ¿Cuánto vale la corriente $I$ que sale?',
            diagram: {
              type: 'circuit',
              width: 400,
              height: 220,
              elements: [
                W([50, 130], [200, 130]),
                W([200, 30], [200, 130]),
                W([200, 130], [350, 130]),
                N([200, 130]),
                A([70, 130], [150, 130], '2 mA', 'bottom', true),
                A([200, 45], [200, 105], '3 mA', 'right', true),
                A([230, 130], [320, 130], 'I = ?', 'bottom', true),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '1 mA' },
                { id: 'b', text: '5 mA' },
                { id: 'c', text: '6 mA' },
                { id: 'd', text: '0 mA' },
              ],
              correct: 'b',
            },
            hint: 'Todas las canicas que entran al nodo tienen que salir: suma lo que entra.',
            procedure: [
              'LCK: $\\sum I_{\\text{entran}} = \\sum I_{\\text{salen}}$',
              '$2\\,\\text{mA} + 3\\,\\text{mA} = I$',
              '$I = 5\\,\\text{mA}$',
            ],
            result: '$I = 5\\,\\text{mA}$',
          },
          {
            id: 'n5e2',
            title: 'La corriente que falta',
            prompt: 'La corriente total se reparte en tres ramas. Conoces dos de ellas: ¿cuánto vale $I_2$? Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 520,
              height: 250,
              elements: [
                V([60, 200], [60, 60], 'E', '', 'left'),
                W([60, 60], [470, 60]),
                W([60, 200], [470, 200]),
                R([170, 60], [170, 200], 'R_1', '', 'right'),
                R([320, 60], [320, 200], 'R_2', '', 'right', true),
                R([470, 60], [470, 200], 'R_3', '', 'right'),
                N([170, 60]), N([320, 60]), N([170, 200]), N([320, 200]),
                A([80, 60], [140, 60], 'I_T = 11 mA', 'top', true),
                A([148, 95], [148, 165], '6 mA', 'left', true),
                A([298, 95], [298, 165], 'I_2 = ?', 'left', true),
                A([448, 95], [448, 165], '3 mA', 'left', true),
              ],
            },
            answer: { type: 'numeric', quantity: 'current', value: 0.002, symbol: 'I_2' },
            hint: 'Lo que entra al nodo de arriba (11 mA) es igual a la suma de lo que baja por las tres ramas.',
            procedure: [
              'LCK en el nodo de arriba: $I_T = I_1 + I_2 + I_3$',
              '$11\\,\\text{mA} = 6\\,\\text{mA} + I_2 + 3\\,\\text{mA}$',
              '$I_2 = 11 - 6 - 3 = 2\\,\\text{mA}$',
            ],
            result: '$I_2 = 2\\,\\text{mA}$',
          },
          {
            id: 'n5e3',
            title: 'El voltaje que falta',
            prompt: 'En cada resistor se indica su caída de voltaje. ¿Cuánto voltaje cae en $R_2$? Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 380,
              height: 270,
              elements: [
                V([60, 200], [60, 60], 'E', '45 V', 'left'),
                R([60, 60], [300, 60], 'R_1', '10 V'),
                R([300, 60], [300, 200], 'R_2', '?', 'right', true),
                R([300, 200], [60, 200], 'R_3', '15 V', 'bottom'),
                M([180, 130], 'I'),
              ],
            },
            answer: { type: 'numeric', quantity: 'voltage', value: 20, symbol: 'V_{R2}' },
            hint: 'En una vuelta completa, los puntos que da la fuente se gastan todos en los resistores: $\\sum V = 0$.',
            procedure: [
              'LVK: $E - V_{R1} - V_{R2} - V_{R3} = 0$',
              '$45 - 10 - V_{R2} - 15 = 0$',
              '$V_{R2} = 45 - 10 - 15 = 20\\,\\text{V}$',
            ],
            result: '$V_{R2} = 20\\,\\text{V}$',
          },
          {
            id: 'n5e4',
            title: 'Voltaje faltante con dos fuentes',
            prompt: 'En $R_1$ y $R_3$ se indica su caída de voltaje. Recorre el lazo y encuentra cuánto voltaje cae en $R_2$.',
            diagram: {
              type: 'circuit',
              width: 400,
              height: 270,
              elements: [
                R([60, 210], [60, 60], 'R_3', '4 V', 'left'),
                R([60, 60], [190, 60], 'R_1', '2 V'),
                V([330, 60], [190, 60], 'V_1', '12 V', 'top'),
                R([330, 60], [330, 210], 'R_2', '?', 'right', true),
                V([330, 210], [190, 210], 'V_2', '24 V', 'bottom'),
                W([190, 210], [60, 210]),
                M([195, 135], 'I'),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '6 V' },
                { id: 'b', text: '18 V' },
                { id: 'c', text: '30 V' },
                { id: 'd', text: '42 V' },
              ],
              correct: 'a',
            },
            hint: 'Sigue la flecha: $V_2$ te da 24 V de puntos (pasas de − a +). Después gastas puntos en $R_1$, en $V_1$ (pasas de + a −), en $R_2$ y en $R_3$. Al final debe quedar cero.',
            procedure: [
              'LVK siguiendo la flecha: puntos ganados = puntos gastados',
              '$$\\begin{aligned} \\text{ganados} &= 24\\,\\text{V} \\quad (V_2) \\\\ \\text{gastados} &= 2\\,\\text{V} + 12\\,\\text{V} + V_{R2} + 4\\,\\text{V} \\quad (R_1,\\ V_1,\\ R_2,\\ R_3) \\end{aligned}$$',
              '$24 = 2 + 12 + V_{R2} + 4$',
              '$V_{R2} = 24 - 2 - 12 - 4 = 6\\,\\text{V}$',
            ],
            result: '$V_{R2} = 6\\,\\text{V}$',
          },
        ],
      },
      //Level 6: introduction to nodal and mesh analysis.
      {
        id: 'n6',
        number: 6,
        unitId: 'u3',
        title: 'Introducción a nodos y mallas',
        short: 'Nodos y mallas',
        icon: 'mesh',
        theory: {
          intro: [
            "Cuando un circuito tiene varias fuentes y varios caminos ya no alcanza con reducir serie y paralelo. Para esos casos existen dos métodos ordenados que siempre llegan al resultado.",
            "**Análisis de nodos:** escoges un nodo como **tierra** (referencia de 0 V) y piensas en el voltaje de los demás nodos como su altura respecto a ese piso. En cada nodo aplicas la LCK escribiendo cada corriente como diferencia de voltajes entre la resistencia: si supones que va del nodo x al nodo y, vale (V_x − V_y)/R.",
            "**Análisis de mallas:** cada ventana cerrada del circuito es una malla. Imaginas que en cada una da vueltas su propia corriente de malla y le aplicas la LVK. En un resistor compartido por dos mallas, la corriente real es la resta de las dos corrientes.",
          ],
          keyPoints: [
            "Si el circuito tiene n nodos, sólo necesitas n − 1 ecuaciones porque el nodo de referencia ya vale 0 V.",
            "Para la referencia conviene elegir el nodo que tenga **más elementos conectados** o **más fuentes de voltaje**, así te ahorras cuentas.",
            "Desde el inicio define hacia dónde supones cada corriente y respétalo en todas las ecuaciones para no revolver signos.",
            "**Nodos paso a paso:** 1) escoge tierra (0 V), nombra los demás nodos y dibuja flechas en las ramas con resistores; 2) aplica LCK en cada nodo que no sea referencia usando (V_x − V_y)/R; 3) resuelve el sistema de ecuaciones.",
            "Si una fuente de voltaje va directo de un nodo a tierra, ese nodo ya tiene su voltaje definido (el de la fuente con su signo) y no necesita ecuación.",
            "**Mallas paso a paso:** 1) dibuja una corriente en cada malla (de preferencia todas en sentido horario) y pon signos con la convención pasiva; 2) aplica LVK en cada malla, y en una resistencia compartida usa tu corriente menos la vecina, R(I_1 − I_2); 3) resuelve el sistema.",
            "¿Cuál método conviene usar? Las fuentes de voltaje facilitan el análisis de nodos y las de corriente el de mallas. También revisa cuál te deja menos ecuaciones, mallas contra nodos − 1.",
            "**Supermalla:** cuando hay una fuente de corriente entre dos mallas, las juntas en una sola ecuación rodeando la fuente y agregas la condición que te da esa misma fuente (por ejemplo, I_3 − I_2 = 1.5 A).",
          ],
          formulas: [
            { tex: '(n - 1)\\ \\text{ecuaciones}', desc: 'Con n nodos sólo se escriben n − 1 ecuaciones porque el nodo de referencia ya vale 0 V.' },
            { tex: 'I_1 = \\dfrac{v_a - v_b}{R_1}', desc: 'Corriente de una rama cuando supones que va del nodo a al nodo b.' },
            { tex: '\\sum I_{\\text{entran}} = \\sum I_{\\text{salen}}', desc: 'LCK aplicada en cada nodo (análisis de nodos).'},
            { tex: '\\sum V_{\\text{trayectoria}} = 0\\ \\text{V}', desc: 'LVK aplicada en cada malla (análisis de mallas).' },
            { tex: '-V_A + R_1 I_1 + R_2(I_1 - I_2) = 0\\ \\text{V}', desc: 'Ejemplo de ecuación de malla: en la resistencia compartida R_2 va tu corriente menos la de la malla vecina.' },
          ],
          examples: [
            {
              title: 'Análisis nodal con dos fuentes de corriente',
              statement: 'Obtén los voltajes de nodo v_1 y v_2.',
              diagram: {
                type: 'circuit',
                width: 500,
                height: 260,
                elements: [
                  I([320, 45], [160, 45], 'I_1', '5 A', 'top'),
                  W([160, 45], [160, 125]),
                  W([320, 45], [320, 125]),
                  R([160, 125], [320, 125], 'R_2', '4 Ω', 'bottom'),
                  R([160, 125], [160, 220], 'R_1', '2 Ω', 'left'),
                  R([320, 125], [320, 220], 'R_3', '6 Ω', 'left'),
                  W([320, 125], [430, 125]),
                  I([430, 220], [430, 125], 'I_2', '10 A', 'right'),
                  W([160, 220], [430, 220]),
                  N([160, 125]), N([320, 125]), N([240, 220]),
                  G([240, 220]),
                  T([138, 116], 'v_1', 'end'),
                  T([342, 116], 'v_2', 'start'),
                ],
              },
              steps: [
                'Referencia: nodo inferior. Incógnitas: v_1 y v_2.',
                'LCK en el nodo 1 (entran 5 A): $5 = \\dfrac{v_1 - v_2}{4} + \\dfrac{v_1}{2} \\Rightarrow 3v_1 - v_2 = 20$.',
                'LCK en el nodo 2 (entran 10 A y la corriente del resistor de 4 Ω; salen 5 A y la del de 6 Ω): $\\dfrac{v_1 - v_2}{4} + 10 = 5 + \\dfrac{v_2}{6} \\Rightarrow -3v_1 + 5v_2 = 60$.',
                'Sistema de ecuaciones: $$\\begin{cases} 3v_1 - v_2 = 20 \\\\ -3v_1 + 5v_2 = 60 \\end{cases}$$',
                'Sumando ambas ecuaciones: $4v_2 = 80 \\Rightarrow v_2 = 20\\,\\text{V}$. Sustituyendo: $3v_1 = 40 \\Rightarrow v_1 = 13.333\\,\\text{V}$.',
              ],
              result: 'v_1 = 13.333 V,  v_2 = 20 V',
            },
            {
              title: 'Análisis de mallas con dos baterías',
              statement: 'Encuentra las corrientes de malla y la corriente en R_2.',
              diagram: {
                type: 'circuit',
                width: 420,
                height: 260,
                elements: [
                  V([60, 200], [60, 60], 'B_1', '28 V', 'left'),
                  R([60, 60], [210, 60], 'R_1', '4 Ω'),
                  R([210, 60], [210, 200], 'R_2', '2 Ω', 'right'),
                  R([210, 60], [360, 60], 'R_3', '1 Ω'),
                  V([360, 200], [360, 60], 'B_2', '7 V', 'right'),
                  W([60, 200], [360, 200]),
                  N([210, 60]), N([210, 200]),
                  M([135, 135], 'I_1'),
                  M([290, 135], 'I_2'),
                ],
              },
              steps: [
                'Ambas mallas en sentido horario. Malla 1: $28 = 4I_1 + 2(I_1 - I_2) \\Rightarrow 6I_1 - 2I_2 = 28$.',
                'Malla 2: $B_2$ se recorre de + a − (gasta puntos): $0 = 2(I_2 - I_1) + I_2 + 7 \\Rightarrow -2I_1 + 3I_2 = -7$.',
                'Sistema de ecuaciones: $$\\begin{cases} 6I_1 - 2I_2 = 28 \\\\ -2I_1 + 3I_2 = -7 \\end{cases}$$',
                'Resolviendo: $I_1 = 5\\,\\text{A}$, $I_2 = 1\\,\\text{A}$.',
                'Corriente en R_2: I_1 − I_2 = 4 A (hacia abajo) → V_{R2} = 8 V. Verificación LVK: 28 − 20 − 8 = 0 ✓ y 8 − 1 − 7 = 0 ✓',
              ],
              result: 'I_1 = 5 A,  I_2 = 1 A,  I_{R2} = 4 A',
            },
          ],
        },
        videos: [
          {
            youtubeId: 'XbKcrCH1Z8s',
            tab: 'Video mallas',
            title: 'Mallas en Circuitos Eléctricos',
            description: 'Para el método de mallas, tenemos un video de LAFO sobre análisis de mallas, está muy bueno.',
          },
          {
            youtubeId: '35G4Wy8XOiw',
            tab: 'Video nodos',
            title: 'Nodos en Circuitos Eléctricos',
            description: 'Mientras que en el método de análisis de nodos también hay un video de LAFO sobre el tema, también está chévere.',
          },
        ],
        exercises: [
          {
            id: 'n6e1',
            title: 'Plantear la ecuación nodal',
            prompt: 'Tomando tierra como referencia, ¿cuál es la ecuación de LCK correcta en el nodo b?',
            diagram: FIORE_7_2_1_CIRCUIT,
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '$\\dfrac{V_b - 15}{1\\,\\text{k}\\Omega} + \\dfrac{V_b - 6}{4\\,\\text{k}\\Omega} = \\dfrac{V_b}{5\\,\\text{k}\\Omega}$' },
                { id: 'b', text: '$\\dfrac{15 - V_b}{1\\,\\text{k}\\Omega} + \\dfrac{6 - V_b}{4\\,\\text{k}\\Omega} = \\dfrac{V_b}{5\\,\\text{k}\\Omega}$' },
                { id: 'c', text: '$\\dfrac{15}{1\\,\\text{k}\\Omega} + \\dfrac{6}{4\\,\\text{k}\\Omega} = \\dfrac{V_b}{5\\,\\text{k}\\Omega}$' },
                { id: 'd', text: '$\\dfrac{15 - V_b}{1\\,\\text{k}\\Omega} = \\dfrac{6 - V_b}{4\\,\\text{k}\\Omega} + \\dfrac{V_b}{5\\,\\text{k}\\Omega}$' },
              ],
              correct: 'b',
            },
            hint: 'Supón que las corrientes de $R_1$ y $R_2$ entran al nodo b y la de $R_3$ sale hacia tierra. La que entra por $R_1$ es $\\dfrac{V_a - V_b}{R_1}$ con $V_a = 15\\,\\text{V}$.',
            procedure: [
              'Nodos fijados por fuentes: V_a = 15 V, V_c = 6 V. Única incógnita: V_b.',
              'Corrientes que entran a b: $\\dfrac{15 - V_b}{1\\,\\text{k}\\Omega}$ por $R_1$ y $\\dfrac{6 - V_b}{4\\,\\text{k}\\Omega}$ por $R_2$.',
              'Corriente que sale de b hacia tierra: $\\dfrac{V_b}{5\\,\\text{k}\\Omega}$.',
              'LCK: $\\dfrac{15 - V_b}{1\\,\\text{k}\\Omega} + \\dfrac{6 - V_b}{4\\,\\text{k}\\Omega} = \\dfrac{V_b}{5\\,\\text{k}\\Omega}$',
            ],
            result: '$\\dfrac{15 - V_b}{1\\,\\text{k}\\Omega} + \\dfrac{6 - V_b}{4\\,\\text{k}\\Omega} = \\dfrac{V_b}{5\\,\\text{k}\\Omega}$',
          },
          {
            id: 'n6e2',
            title: 'Resolver el voltaje de nodo',
            prompt: 'Resuelve la ecuación nodal del circuito y encuentra V_b. Escribe el resultado y elige su unidad.',
            diagram: FIORE_7_2_1_CIRCUIT,
            answer: { type: 'numeric', quantity: 'voltage', value: 11.379, symbol: 'V_b' },
            hint: 'Trabaja en kΩ y multiplica toda la ecuación por 20 para quitar las fracciones: $20(15 - V_b) + 5(6 - V_b) = 4V_b$.',
            procedure: [
              'En kΩ: $\\dfrac{15 - V_b}{1} + \\dfrac{6 - V_b}{4} = \\dfrac{V_b}{5}$',
              'Multiplica todo por 20 para quitar las fracciones: $20(15 - V_b) + 5(6 - V_b) = 4V_b$',
              '$300 + 30 = 29V_b \\Rightarrow V_b = \\dfrac{330}{29} \\approx 11.379\\,\\text{V}$',
              'Comprobación: entran 3.621 mA por R_1; salen 1.345 mA por R_2 (su sentido real es hacia la fuente de 6 V) y 2.276 mA por R_3 ✓',
            ],
            result: 'V_b ≈ 11.38 V',
          },
          {
            id: 'n6e3',
            title: 'Corriente en la rama compartida',
            prompt: 'Usa análisis de mallas (i_1 e i_2 en sentido horario). ¿Cuánto vale la corriente I_3 en la rama central (10 Ω y fuente de 10 V)?',
            diagram: {
              type: 'circuit',
              width: 420,
              height: 270,
              elements: [
                V([60, 220], [60, 60], 'V_1', '15 V', 'left'),
                R([60, 60], [210, 60], 'R_1', '5 Ω'),
                R([210, 60], [210, 130], 'R_2', '10 Ω', 'right'),
                V([210, 220], [210, 130], 'V_2', '10 V', 'right'),
                R([210, 60], [360, 60], 'R_3', '6 Ω'),
                R([360, 60], [360, 220], 'R_4', '4 Ω', 'right'),
                W([60, 220], [360, 220]),
                N([210, 60]), N([210, 220]),
                M([135, 140], 'i_1'),
                M([290, 140], 'i_2'),
                A([190, 70], [190, 120], 'I_3', 'left', true),
              ],
            },
            answer: {
              type: 'choice',
              options: [
                { id: 'a', text: '1 A' },
                { id: 'b', text: '2 A' },
                { id: 'c', text: '0 A' },
                { id: 'd', text: '0.5 A' },
              ],
              correct: 'c',
            },
            hint: 'Escribe la LVK de cada malla: $$\\begin{aligned} \\text{Malla 1:}\\ & -15 + 5i_1 + 10(i_1 - i_2) + 10 = 0 \\\\ \\text{Malla 2:}\\ & 6i_2 + 4i_2 + 10(i_2 - i_1) - 10 = 0 \\end{aligned}$$ Luego $I_3 = i_1 - i_2$.',
            procedure: [
              'Malla 1: $-15 + 5i_1 + 10(i_1 - i_2) + 10 = 0 \\Rightarrow 3i_1 - 2i_2 = 1$',
              'Malla 2: $6i_2 + 4i_2 + 10(i_2 - i_1) - 10 = 0 \\Rightarrow -i_1 + 2i_2 = 1$',
              'Sistema de ecuaciones: $$\\begin{cases} 3i_1 - 2i_2 = 1 \\\\ -i_1 + 2i_2 = 1 \\end{cases}$$',
              'Sumando: $2i_1 = 2 \\Rightarrow i_1 = 1\\,\\text{A}$; entonces $i_2 = 1\\,\\text{A}$',
              '$I_3 = i_1 - i_2 = 0\\,\\text{A}$: por la rama central no circula corriente.',
            ],
            result: 'I_3 = 0 A  (i_1 = i_2 = 1 A)',
          },
          {
            id: 'n6e4',
            title: 'Puente resistivo',
            prompt: 'Calcula el voltaje del nodo b respecto a tierra. Puedes usar tres mallas o dos nodos (b y c). Escribe el resultado y elige su unidad.',
            diagram: {
              type: 'circuit',
              width: 420,
              height: 290,
              elements: [
                V([60, 240], [60, 50], 'E', '12 V', 'left'),
                W([60, 50], [340, 50]),
                R([180, 50], [180, 145], 'R_1', '1 kΩ', 'left'),
                R([340, 50], [340, 145], 'R_3', '3 kΩ', 'right'),
                R([180, 145], [340, 145], 'R_5', '5 kΩ', 'bottom'),
                R([180, 145], [180, 240], 'R_2', '2 kΩ', 'left'),
                R([340, 145], [340, 240], 'R_4', '4 kΩ', 'right'),
                W([60, 240], [340, 240]),
                N([180, 50]), N([180, 145], 'b', 'left'), N([340, 145], 'c', 'right'), N([180, 240]),
                N([260, 240]),
                G([260, 240]),
              ],
            },
            answer: { type: 'numeric', quantity: 'voltage', value: 7.897, symbol: 'V_b' },
            hint: 'Por mallas (en kΩ y mA): $$\\begin{cases} 3I_1 - I_2 - 2I_3 = 12 \\\\ -I_1 + 9I_2 - 5I_3 = 0 \\\\ -2I_1 - 5I_2 + 11I_3 = 0 \\end{cases}$$ Luego $V_b = 2\\,\\text{k}\\Omega\\,(I_1 - I_3)$.',
            procedure: [
              'Mallas en sentido horario: malla 1 (fuente, R_1, R_2), malla 2 (R_1, R_3, R_5), malla 3 (R_5, R_4, R_2).',
              'Sistema de ecuaciones: $$\\begin{cases} 3I_1 - I_2 - 2I_3 = 12 \\\\ -I_1 + 9I_2 - 5I_3 = 0 \\\\ -2I_1 - 5I_2 + 11I_3 = 0 \\end{cases}$$',
              'Solución: I_1 ≈ 5.729 mA, I_2 ≈ 1.626 mA, I_3 ≈ 1.781 mA',
              '$V_b = 2\\,\\text{k}\\Omega \\times (I_1 - I_3) = 2\\,\\text{k}\\Omega \\times 3.948\\,\\text{mA} \\approx 7.897\\,\\text{V}$',
              'Comprobación nodal: LCK en b y c da V_b ≈ 7.897 V y V_c ≈ 7.123 V, así que V_{bc} ≈ 0.774 V ✓',
            ],
            result: 'V_b ≈ 7.90 V',
          },
        ],
      },
    ],
  },
];

export const LEVELS = UNITS.flatMap((u) => u.levels);

export const findLevel = (levelId: string) => LEVELS.find((l) => l.id === levelId);

//Lessons per level: one theory lesson plus one per exercise.
export const lessonCount = (levelId: string) => 1 + (findLevel(levelId)?.exercises.length ?? 0);