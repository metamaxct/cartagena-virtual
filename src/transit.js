// Perfiles de un día de verano del juego. El reloj acelera el ciclo diario,
// mientras que la marcha y las paradas de los vehículos usan segundos de simulación.
export const DEFAULT_TRAFFIC_HOUR = 12;

const TRAFFIC_PROFILE = [
  [0, 0.26], [4, 0.18], [6, 0.48], [8, 1], [10, 0.84], [12, 1],
  [15, 0.78], [18, 1], [20, 0.78], [22, 0.49], [24, 0.26],
];

export function trafficHour(hour) {
  return Number.isFinite(hour) ? ((hour % 24) + 24) % 24 : DEFAULT_TRAFFIC_HOUR;
}

export function trafficDensity(hour) {
  hour = trafficHour(hour);
  const end = TRAFFIC_PROFILE.findIndex(([time]) => hour < time);
  const [a, low] = TRAFFIC_PROFILE[end - 1];
  const [b, high] = TRAFFIC_PROFILE[end];
  return low + (high - low) * (hour - a) / (b - a);
}

// Ventanas de circulación aproximadas a partir de las primeras y últimas salidas.
export function busInService({ line, id }, hour) {
  hour = trafficHour(hour);
  if (line === 'L12') return hour >= 9 && hour < 21;
  if (line === 'L1') return hour >= (id === 14488995 ? 6.5 : 7) && hour < 23.5;
  return hour >= 7 && hour < 22.75;
}
