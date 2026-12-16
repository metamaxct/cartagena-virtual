// Zonas de carga. El juego dibuja el relieve, las calles y los edificios por cuadros, según la cercanía de la
// cámara. La zona prioritaria va siempre primero y no se descarga nunca. Abarca el puerto, de la dársena de
// Navantia y el Arsenal hasta Santa Lucía, La Curra y la bocana (Faro de Navidad), y el centro hasta el eje
// Alameda de San Antón – Calle Real – Capitanes Ripoll. En las demás zonas (barrios, Escombreras, la costa y
// las rutas) cada cuadro se levanta al acercarse y se libera al alejarse.
export const ZONAS = [
  { n: 'Puerto y centro', prioridad: true, box: [-1260, 1100, -1600, 1820] },
];

const inside = (x, z, [a, b, c, d]) => x >= a && x <= b && z >= c && z <= d;

// Un cuadro de lado size con esquina (x, z) es prioritario si toca la zona.
export function prioritaria(x, z, size = 0) {
  return ZONAS.some(({ prioridad, box: [a, b, c, d] }) => prioridad && x + size >= a && x <= b && z + size >= c && z <= d);
}

export function zonaDe(x, z) {
  return ZONAS.find(({ box }) => inside(x, z, box))?.n ?? null;
}
