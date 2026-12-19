// Balizas prioritarias por perfil, de mayor a menor afinidad.
export const TOUR_PROFILES = [
  {
    id: 'imprescindible', label: 'Imprescindible', mode: 'walk', speed: 68, dwell: 4,
    description: 'Del Teatro Romano al puerto, con paradas en el casco histórico.',
    sites: 'teatro palacio granhotel molinete cavite arqua museonaval aguirre punica anfiteatro',
  },
  {
    id: 'ninos', label: 'Con niños', mode: 'walk', speed: 52, dwell: 4,
    description: 'Submarinos, barcos y ruinas con pausas breves entre balizas.',
    sites: 'museonaval arqua teatro cavite palacio anfiteatro decumano molinete',
  },
  {
    id: 'cruceristas', label: 'Cruceristas', mode: 'walk', speed: 65, dwell: 3, finish: 'arqua',
    description: 'Termina en ARQVA, junto al puerto. Reserva tiempo adicional para el embarque.',
    sites: 'palacio teatro cavite zulo museonaval granhotel molinete aguirre',
  },
  {
    id: 'nocturna', label: 'Nocturna', mode: 'walk', speed: 63, dwell: 4,
    description: 'Fachadas, plazas y reflejos del puerto bajo la luz nocturna del juego.',
    sites: 'palacio cavite granhotel teatro arqua caridad zulo aguirre museonaval',
  },
  {
    id: 'fotografica', label: 'Fotográfica', mode: 'walk', speed: 65, dwell: 5,
    description: 'Incluye tiempo para encuadrar fachadas, ruinas y vistas del agua.',
    sites: 'palacio teatro granhotel cavite arqua aguirre castillo estacion anfiteatro zulo',
  },
  {
    id: 'accesible', label: 'Accesible (orientativa)', mode: 'walk', speed: 45, dwell: 4,
    description: 'Prioriza balizas exteriores del paseo marítimo. El recorrido es orientativo y carece de verificación de pendientes, bordillos y accesos.',
    sites: 'cavite zulo arqua museonaval palacio',
  },
  {
    id: 'bicicleta', label: 'Bicicleta', mode: 'bike', speed: 200, dwell: 4,
    description: 'Enlaza el frente portuario con otros puntos de la ciudad usando el GPS de bicicleta.',
    sites: 'arqua museonaval peral estacion punica cavite anfiteatro pasion3 palacio ciega moreno',
  },
];

export const TOUR_MINUTES = [15, 30, 60];

const isPoint = point => Number.isFinite(point?.x) && Number.isFinite(point?.z);
// Margen sobre la distancia en línea recta para estimar desvíos por la red de calles.
const legMeters = (a, b) => 1.3 * Math.hypot(a.x - b.x, a.z - b.z);

export function planTour(places, origin, minutes, profileId) {
  const profile = TOUR_PROFILES.find(option => option.id === profileId);
  if (!profile || !TOUR_MINUTES.includes(minutes) || !isPoint(origin)) return null;
  const byId = new Map(places.filter(isPoint).map(point => [point.id, point]));
  const finish = byId.get(profile.finish);
  if (profile.finish && !finish) return null;
  const candidates = profile.sites.split(' ').map((id, rank) => ({ point: byId.get(id), score: 16 - rank }))
    .filter(({ point }) => point);
  const count = candidates.length;
  const distances = [origin, ...candidates.map(({ point }) => point)].map(from =>
    candidates.map(({ point }) => legMeters(from, point)));
  const returnLegs = candidates.map(({ point }) => finish ? legMeters(point, finish) : 0);
  const routes = Array.from({ length: 1 << count }, () => []);
  const scores = new Float64Array(routes.length);
  const visits = new Uint8Array(routes.length);
  let best;

  // Para cada conjunto de paradas y parada final, basta conservar el camino más corto.
  for (let mask = 1; mask < routes.length; mask++) {
    const first = mask & -mask;
    scores[mask] = scores[mask ^ first] + candidates[Math.log2(first)].score;
    visits[mask] = visits[mask ^ first] + 1;
    for (let last = 0; last < count; last++) {
      if (!(mask & (1 << last))) continue;
      const previousMask = mask ^ (1 << last);
      let meters = distances[0][last], previous = -1;
      if (previousMask) {
        meters = Infinity;
        routes[previousMask].forEach((route, index) => {
          const nextMeters = route.meters + distances[index + 1][last];
          if (nextMeters < meters) { meters = nextMeters; previous = index; }
        });
      }
      routes[mask][last] = { meters, previous };
      const distance = meters + returnLegs[last];
      const total = Math.ceil(distance / profile.speed + (visits[mask] + Number(Boolean(finish))) * profile.dwell);
      if (total <= minutes && (!best || scores[mask] > best.score ||
        (scores[mask] === best.score && distance < best.distance))) {
        best = { mask, last, total, distance, score: scores[mask] };
      }
    }
  }

  if (!best) return null;
  const stops = [];
  let { mask, last } = best;
  while (mask) {
    stops.unshift(candidates[last].point);
    const previous = routes[mask][last].previous;
    mask ^= 1 << last;
    last = previous;
  }
  if (finish) stops.push(finish);
  return { profile, minutes, estimatedMinutes: best.total, distance: best.distance, stops };
}
