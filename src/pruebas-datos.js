// Recorridos de las pruebas contra el reloj. Coordenadas del mapa en metros (x al este, z al sur).
// Son trazados de juego sobre lugares reales, no competiciones que existan.
// boyas: eje del eslalon; cada `cada` metros sale una puerta, desplazada `vaiven` metros a un lado y al otro.
const BAHIA = [[-20, 640], [-40, 800], [10, 960], [150, 1060], [320, 1030], [420, 900], [380, 760], [250, 690], [130, 760]];
const FUERA = [[100, 2330], [70, 2560], [160, 2800], [330, 3000], [340, 3250], [180, 3430], [-40, 3400], [-150, 3200], [-90, 2960]];

import {missions} from './salvamento.js';
export const TRIALS = [
  ...missions,
  { id: 'boyas-bahia', kind: 'boyas', vehicle: 'lancha', type: 'Lancha · eslalon', title: 'Eslalon de la bahía', weather: 'clear',
    description: 'Pasa entre cada pareja de boyas, dentro de la bahía y con buen tiempo.', line: BAHIA, cada: 96, vaiven: 10, ancho: 10 },
  { id: 'boyas-bahia-temporal', kind: 'boyas', vehicle: 'lancha', type: 'Lancha · eslalon', title: 'La bahía con temporal', weather: 'storm',
    description: 'Las mismas aguas con lluvia, rayos y marejadilla.', line: BAHIA, cada: 96, vaiven: 9, ancho: 11 },
  { id: 'boyas-fuera', kind: 'boyas', vehicle: 'lancha', type: 'Lancha · eslalon', title: 'Eslalon de mar abierto', weather: 'clear',
    description: 'Al otro lado de la bocana, con las puertas más abiertas y a más velocidad.', line: FUERA, cada: 112, vaiven: 13, ancho: 11 },
  { id: 'boyas-fuera-temporal', kind: 'boyas', vehicle: 'lancha', type: 'Lancha · eslalon', title: 'Mar brava', weather: 'storm',
    description: 'Fuera de la bahía y con temporal: apunta antes de saltar, que en el aire no hay timón.', line: FUERA, cada: 128, vaiven: 11, ancho: 15 },

  // aros: [x, z, metros sobre lo que haya debajo]
  { id: 'aros-puerto', kind: 'aros', vehicle: 'dron', type: 'Dron · aros', title: 'Aros del puerto', radio: 5.5,
    description: 'Un vuelo por el muelle y la dársena, subiendo y bajando de aro en aro.',
    rings: [[-88, 330, 14], [-20, 375, 20], [60, 410, 12], [140, 440, 22], [225, 470, 30], [290, 540, 20], [250, 620, 12], [150, 640, 20], [50, 600, 30], [-20, 530, 18], [-60, 440, 12]] },
  { id: 'aros-bocana', kind: 'aros', vehicle: 'dron', type: 'Dron · aros', title: 'Vuelo a la bocana', radio: 6,
    description: 'A toda velocidad sobre el agua hasta la salida al mar, con cambios de altura.',
    rings: [[-20, 620, 15], [-10, 730, 28], [40, 840, 16], [130, 940, 8], [160, 1060, 24], [100, 1170, 40], [60, 1290, 30], [100, 1410, 14], [60, 1530, 24], [90, 1650, 40], [100, 1780, 22]] },
  { id: 'aros-centro', kind: 'aros', vehicle: 'dron', type: 'Dron · aros', title: 'Sobre los tejados', radio: 6,
    description: 'Del puerto al ensanche por encima del casco antiguo.',
    rings: [[-70, 200, 16], [-60, 90, 34], [-40, -30, 40], [0, -150, 34], [60, -260, 40], [90, -380, 32], [40, -490, 40], [-60, -560, 34], [-170, -610, 28], [-290, -640, 34]] },

  // carretera: puntos de paso; la ruta entre ellos sale de la red de calles del mapa.
  { id: 'carrera-centro', kind: 'carretera', vehicle: 'coche', vehicles: ['coche', 'tesla', 'moto'], type: 'Coches · carrera', title: 'Vuelta a Cartagena', rivals: 'coche',
    description: 'Contra tres rivales, con las calles cortadas al tráfico: paseo de Alfonso XIII, plaza de España, calle Real y el paseo de Alfonso XII.',
    via: [[-19, -755], [-600, -447], [-5, 243], [687, -295]] },
  { id: 'carrera-ensanche', kind: 'carretera', vehicle: 'coche', vehicles: ['coche', 'tesla', 'moto'], type: 'Coches · carrera', title: 'Esprint del Ensanche', rivals: 'coche',
    description: 'Una carrera más corta y rápida por la alameda de San Antón y las avenidas del norte.',
    via: [[-574, -761], [-800, -1338], [-600, -1030], [-137, -1092], [9, -511]] },

  { id: 'bici-resistencia', kind: 'pedales', vehicle: 'bici', type: 'Bici · resistencia', title: 'A golpe de pedal', rivals: 'bici',
    description: 'Alterna dos botones para pedalear (Q y E, LB y RB, o los dos pedales en pantalla). La bici sigue sola el camino: tú guardas las fuerzas.',
    via: [[-19, -755], [-600, -447]], largo: 750 },
  { id: 'bici-balizas', kind: 'balizas', vehicle: 'bici', type: 'Bici · balizas', title: 'Ruta de las balizas',
    description: 'Llega a cada baliza antes de que se acabe el tiempo. Cada una te da unos segundos más.',
    via: [[-5, 243], [240, 234], [553, -415], [371, -310]], cada: 170 },
];
