// Coastal hypotheses restricted to the inner harbour. Only classify each row once.
export function scanRing(ring, xs, zs) {
  const result = new Uint8Array(xs.length * zs.length);
  for (let row = 0; row < zs.length; row++) {
    const z = zs[row],
      cuts = [];
    for (let i = 0; i < ring.length; i++) {
      const [x0, z0] = ring[i],
        [x1, z1] = ring[(i + 1) % ring.length];
      if (z0 > z !== z1 > z) cuts.push(x0 + ((z - z0) * (x1 - x0)) / (z1 - z0));
    }
    cuts.sort((a, b) => a - b);
    let k = 0;
    for (let col = 0; col < xs.length; col++) {
      while (k < cuts.length && cuts[k] <= xs[col]) k++;
      result[row * xs.length + col] = k % 2;
    }
  }
  return result;
}
export function shoreline(coast, xs, zs) {
  const masks = {};
  function mask(key) {
    return (masks[key] ??= scanRing(coast[key], xs, zs));
  }
  const edgeCache = {};
  function edgeProfile(key, mask) {
    if (edgeCache[key]) return edgeCache[key];
    // Fit the crossing within each edge cell instead of a staircase at 20 m intervals.
    const edges = new Float32Array(mask.length),
      ring = coast[key],
      width = xs.length;
    for (let i = width; i < mask.length - width; i++) {
      if (
        mask[i] === mask[i - 1] &&
        mask[i] === mask[i + 1] &&
        mask[i] === mask[i - width] &&
        mask[i] === mask[i + width]
      )
        continue;
      const x = xs[i % width],
        z = zs[Math.floor(i / width)];
      let distance = Infinity;
      for (let j = 1; j < ring.length; j++) {
        const [a, b] = ring[j - 1],
          [u, v] = ring[j],
          dx = u - a,
          dz = v - b;
        const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
        distance = Math.min(distance, Math.hypot(x - a - t * dx, z - b - t * dz));
      }
      if (distance < 21) edges[i] = Math.max(0.01, distance * 0.15) * (mask[i] ? -1 : 1);
    }
    return (edgeCache[key] = edges);
  }
  return function layer(era) {
    const industrial = era === '1899',
      medieval = era === 'medieval';
    const key = industrial ? 'industrial' : medieval ? 'medieval' : 'antigua';
    const water = mask(key),
      edge = edgeProfile(key, water);
    const marsh = industrial ? null : mask(medieval ? 'marisma' : 'estero');
    return (i, x, z, y) => {
      if (industrial && z > 1100) return y;
      if (edge[i] && !industrial) return 0.12 + edge[i];
      if (water[i]) return -1;
      // Leave the two contemporary breakwaters out of the ancient and medieval scenes.
      if (!industrial && z > 1420 && z < 1770 && x > -90 && x < 90 && z - 1.08 * x < 1685) return -1;
      if (marsh?.[i]) return era === 'punica' ? -0.32 : 0.26;
      if (industrial) return y;
      // Erase modern dock basins left on the mapped land side of Mandarache.
      if (y <= 0.12 && z < 580 && x > -1040 && x < 1030) return 0.9;
      return y;
    };
  };
}
export const phases = {
  punica: ['Estero y Mandarache', 'Referencia de 150 a. C. · Agua somera hipotética'],
  romana: ['Puerto de Carthago Nova', 'Referencia de 150 a. C. · Estero en colmatación'],
  medieval: ['Qarṭāŷanna · Mandarache', 'Referencia de hacia 1260 · Marisma aproximada'],
  1899: ['Puerto industrial', 'Muelle y diques · Interpretación de finales del XIX'],
};
