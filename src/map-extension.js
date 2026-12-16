// Carga los recuadros añadidos (avance-costa, escombreras) sin cambiar los índices de los edificios antiguos.
export function extendMap(map, extension) {
  if (!extension) return map;
  const { buildings, roads, limits, landmarks, tanks = [], stacks = [] } = extension;
  // El relieve llega celda a celda ([ix, iz, y]) o por filas ([iz, ix0, y0, y1, ...]).
  const relief = extension.relief ?? (extension.reliefRows ?? []).flatMap(([iz, ix0, ...ys]) => ys.map((y, k) => [ix0 + k, iz, y]));
  map.industry ??= { tanks: [], stacks: [] };
  map.industry.tanks.push(...tanks);
  map.industry.stacks.push(...stacks);
  for (const [key, values] of Object.entries({ buildings, roads, limits, landmarks })) map[key].push(...values);
  const grid = map.far;
  // Sin «...» sobre listas largas: el relieve de Escombreras tiene más de cien mil celdas.
  let rows = grid.nz;
  for (const [, z] of relief) rows = Math.max(rows, z + 1);
  if (rows > grid.nz) {
    for (let i = (rows - grid.nz) * grid.nx; i > 0; i--) grid.h.push(-40);
    grid.nz = rows;
  }
  for (const [x, z, y] of relief) grid.h[z * grid.nx + x] = y;
  map.bounds.minX = Math.min(map.bounds.minX, ...limits.map((limit) => limit[0]));
  map.bounds.maxX = Math.max(map.bounds.maxX, ...limits.map((limit) => limit[1]));
  map.bounds.minZ = Math.min(map.bounds.minZ, ...limits.map((limit) => limit[2]));
  map.bounds.maxZ = Math.max(map.bounds.maxZ, ...limits.map((limit) => limit[3]));
  return map;
}
