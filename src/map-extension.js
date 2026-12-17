// Carga los recuadros añadidos (avance-costa, escombreras) sin cambiar los índices de los edificios antiguos.
export function extendMap(map, extension) {
  if (!extension) return map;
  const { buildings, roads, limits, landmarks = [], areas = [], tanks = [], stacks = [] } = extension;
  // El relieve llega celda a celda ([ix, iz, y]) o por filas ([iz, ix0, y0, y1, ...]).
  const relief = extension.relief ?? [];
  const runs = extension.reliefRows ?? [];
  map.industry ??= { tanks: [], stacks: [] };
  map.industry.tanks.push(...tanks);
  map.industry.stacks.push(...stacks);
  for (const [key, values] of Object.entries({ buildings, roads, limits, landmarks, areas })) (map[key] ??= []).push(...values);
  const grid = map.far;
  // Las celdas se cuentan desde el origen de la rejilla del mapa base (extension.x0); si una ampliación cae fuera
  // de sus columnas, la rejilla se ensancha y su origen se corre a la izquierda.
  grid.baseX0 ??= grid.x0;
  const shift = Math.round(((extension.x0 ?? grid.baseX0) - grid.x0) / grid.step);
  const pad = extension.pad ?? -40;
  // Sin «...» sobre listas largas: el relieve de Escombreras tiene más de cien mil celdas.
  // Filas al norte del origen (iz negativo, contado desde el origen de la rejilla base): se anteponen sin dato
  // y el origen sube; baseZ0 guarda el de la base, al que se refieren los índices de todas las ampliaciones.
  grid.baseZ0 ??= grid.z0;
  let top = Math.round((grid.baseZ0 - grid.z0) / grid.step);
  let rows = grid.nz, minX = 0, maxX = grid.nx - 1, minZ = 0;
  for (const [x, z] of relief) {
    rows = Math.max(rows, z + top + 1);
    minZ = Math.min(minZ, z + top);
    minX = Math.min(minX, x + shift);
    maxX = Math.max(maxX, x + shift);
  }
  // Mantener las filas compactas evita crear millones de tripletas temporales.
  for (const run of runs) {
    rows = Math.max(rows, run[0] + top + 1);
    minZ = Math.min(minZ, run[0] + top);
    minX = Math.min(minX, run[1] + shift);
    maxX = Math.max(maxX, run[1] + shift + run.length - 3);
  }
  const left = -minX, above = -minZ, nx = maxX + 1 + left;
  if (nx !== grid.nx || rows !== grid.nz || above) {
    const h = new Float32Array(nx * (rows + above));
    h.fill(pad, (above + grid.nz) * nx);
    for (let z = 0; z < grid.nz; z++) {
      const row = z * grid.nx;
      h.set(grid.h.subarray?.(row, row + grid.nx) ?? grid.h.slice(row, row + grid.nx), (above + z) * nx + left);
    }
    Object.assign(grid, { h, nx, nz: rows + above, x0: grid.x0 - left * grid.step, z0: grid.z0 - above * grid.step });
  }
  top += above;
  const offset = shift + left;
  for (const run of runs) {
    let dst = (run[0] + top) * nx + run[1] + offset;
    for (let i = 2; i < run.length; i++) grid.h[dst++] = run[i];
  }
  for (const [x, z, y] of relief) grid.h[(z + top) * grid.nx + x + offset] = y;
  map.bounds.minX = Math.min(map.bounds.minX, ...limits.map((limit) => limit[0]));
  map.bounds.maxX = Math.max(map.bounds.maxX, ...limits.map((limit) => limit[1]));
  map.bounds.minZ = Math.min(map.bounds.minZ, ...limits.map((limit) => limit[2]));
  map.bounds.maxZ = Math.max(map.bounds.maxZ, ...limits.map((limit) => limit[3]));
  return map;
}
