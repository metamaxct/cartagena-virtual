// Dónde hay ciudad: cuadros de 30 m que, con sus vecinos, tienen al menos 4 edificios. Con los barrios, las rutas y la
// costa el mapa tiene carreteras de monte, pistas y viales de puerto y de astillero, sin aceras, farolas ni gente.
const URBAN = { cell: 30, reach: 1, min: 4 };
export function urbanIndex(buildings) {
  const count = new Map();
  for (const b of buildings) {
    if (b.gone) continue;
    const [x, z] = b.p[0];
    const key = `${Math.floor(x / URBAN.cell)},${Math.floor(z / URBAN.cell)}`;
    count.set(key, (count.get(key) ?? 0) + 1);
  }
  return (x, z) => {
    const cx = Math.floor(x / URBAN.cell), cz = Math.floor(z / URBAN.cell);
    let n = 0;
    for (let i = cx - URBAN.reach; i <= cx + URBAN.reach; i++) for (let j = cz - URBAN.reach; j <= cz + URBAN.reach; j++) n += count.get(`${i},${j}`) ?? 0;
    return n >= URBAN.min;
  };
}
