import { voiceFile } from './voice-file.js';
import { airArchive } from './air-archive.js';
const $ = (id) => document.getElementById(id),
  routes = {
    es: {
      'Casco antiguo': ['teatro', 'castillo', 'augusteum', 'fortuna', 'molinete', 'caridad', 'palacio'],
      Modernismo: ['estacion', 'granhotel', 'aguirre', 'palacio'],
    },
    en: {
      'Old town': ['teatro', 'castillo', 'augusteum', 'fortuna', 'molinete', 'caridad', 'palacio'],
      'Modernist route': ['estacion', 'granhotel', 'aguirre', 'palacio'],
    },
    fr: {
      'Vieille ville': ['teatro', 'castillo', 'augusteum', 'fortuna', 'molinete', 'caridad', 'palacio'],
      'Route moderniste': ['estacion', 'granhotel', 'aguirre', 'palacio'],
    },
  };
export const toLatLon = ({ x, z }) => ({
  lat: 37.6 - z / 110574,
  lon: -0.985 + x / (111320 * Math.cos((37.6 * Math.PI) / 180)),
});
export function distanceMetres(a, b) {
  const r = 6371000,
    rad = (v) => (v * Math.PI) / 180,
    d1 = ((b.lat - a.lat) * Math.PI) / 180,
    d2 = ((b.lon - a.lon) * Math.PI) / 180,
    h = Math.sin(d1 / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(d2 / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}
const points = airArchive;
const copy = {
  es: [
    'Ruta a pie · Cartagena',
    'Iniciar GPS',
    'Detener',
    'Elegir lugar cercano',
    'Descargar ruta para usar sin conexión',
    'Uso sin conexión',
    'Recuperar ruta descargada',
    'Indicaciones a pie',
    'Escuchar audioguía',
    'Conseguir sello aquí',
  ],
  en: [
    'Walking route · Cartagena',
    'Start GPS',
    'Stop',
    'Choose nearby place',
    'Download route for offline use',
    'Offline use',
    'Recover downloaded route',
    'Walking directions',
    'Play audio guide',
    'Collect stamp here',
  ],
  fr: [
    'Parcours à pied · Carthagène',
    'Démarrer GPS',
    'Arrêter',
    'Choisir un lieu proche',
    'Télécharger le parcours hors ligne',
    'Hors ligne',
    'Récupérer le parcours téléchargé',
    'Itinéraire à pied',
    'Écouter le guide audio',
    'Obtenir le tampon ici',
  ],
};
// Other locations use the short audio guide. These sites have a dedicated chronicle.
const extended = new Set(
  'per04 baterias1 baterias3 memoria3 ley05 industria3 industria1 per02 industria2 punica3 pasion2 pasion3 pasion1 ley04 per03 punica2 per01 cine2'.split(
    ' ',
  ),
);
const audioFile = (id, lang) =>
  lang !== 'es' && extended.has(id)
    ? 'cronicas/' + id + '-' + lang + '.mp3'
    : 'guide/' + lang + '/' + id + '.mp3';
export const audioPath = (id, lang) => './assets/' + audioFile(id, lang);
const byId = new Map(points.map((p) => [p.id, p]));
const images = (p) => [p.past, p.present].map((a) => './assets/history/' + a.file);
export const nearEnough = (pos, p) =>
  Boolean(
    pos &&
    p &&
    Date.now() - pos.timestamp < 30000 &&
    pos.coords.accuracy <= 30 &&
    distanceMetres({ lat: pos.coords.latitude, lon: pos.coords.longitude }, toLatLon(p)) <= 50,
  );

export function createGps({ geo = navigator.geolocation, cacheApi = globalThis.caches } = {}) {
  let watch = null,
    lang = 'es',
    active,
    lastPosition,
    lastPlayed,
    trackUrl,
    version = 0;
  const choose = $('route'),
    audio = $('audio'),
    status = $('status');
  const selected = () =>
    choose.value.startsWith('place:')
      ? [choose.value.slice(6)]
      : Object.values(routes[lang])[Number(choose.value)];
  function renderRoutes() {
    const t = copy[lang],
      old = choose.value;
    choose.replaceChildren(
      ...Object.keys(routes[lang]).map((n, i) => new Option(n, String(i))),
      ...points.map((p) => new Option(p.title, 'place:' + p.id)),
    );
    if (old) choose.value = old;
    [
      'title-page',
      'start',
      'stop',
      'manual',
      'offline',
      'offline-title',
      'recover',
      null,
      'play',
      'stamp',
    ].forEach((id, i) => {
      if (id) $(id).textContent = t[i];
    });
    $('manual').textContent = { es: 'Ver primera parada', en: 'First stop', fr: 'Premier arrêt' }[lang];
    renderStops();
  }
  function renderStops() {
    $('stops').replaceChildren(
      ...selected().map((id) => {
        const p = byId.get(id),
          pos = toLatLon(p);
        const el = document.createElement('div'),
          b = document.createElement('button'),
          a = document.createElement('a');
        el.className = 'stop';
        b.textContent = p.title;
        b.onclick = () => show(p, false);
        a.href =
          'https://www.google.com/maps/dir/?api=1&destination=' +
          pos.lat +
          ',' +
          pos.lon +
          '&travelmode=walking';
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = copy[lang][7];
        el.append(b, document.createElement('br'), a);
        return el;
      }),
    );
  }
  function play() {
    audio.play().catch(() => {
      status.textContent = 'Pulsa el botón de reproducción para escuchar la guía.';
    });
  }
  async function show(p, automatic) {
    const token = ++version;
    active = p;
    audio.pause();
    const card = $('place');
    card.hidden = false;
    card.querySelector('h2').textContent = p.title;
    card.querySelector('p').textContent = p.description;
    [$('past').src, $('present').src] = images(p);
    $('past').alt = p.past.alt;
    $('present').alt = p.present.alt;
    $('credit').textContent = [p.past, p.present]
      .map((a) => [a.date, a.author, a.license].join(' · '))
      .join(' / ');
    if (!automatic) card.scrollIntoView({ block: 'start' });
    const url = voiceFile(audioFile(p.id, lang));
    const cached = await cacheApi?.match(url, { cacheName: 'cv-walk-v1' }).catch(() => null);
    const blob = cached && (await cached.blob());
    if (token !== version) return;
    if (trackUrl) URL.revokeObjectURL(trackUrl);
    trackUrl = blob ? URL.createObjectURL(blob) : null;
    audio.src = trackUrl || url;
    if (automatic) play();
  }
  function update(pos) {
    lastPosition = pos;
    const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude };
    const [n] = points.map((p) => ({ p, d: distanceMetres(loc, toLatLon(p)) })).sort((a, b) => a.d - b.d);
    status.textContent =
      n.p.title + ' · ' + Math.round(n.d) + ' m (±' + Math.round(pos.coords.accuracy) + ' m)';
    if (n.d > 120) lastPlayed = null;
    if (n.d <= 65 && pos.coords.accuracy <= 40 && audio.paused && lastPlayed !== n.p.id) {
      lastPlayed = n.p.id;
      show(n.p, true);
    }
  }
  function start() {
    if (!geo?.watchPosition) {
      status.textContent = 'Este dispositivo no ofrece geolocalización.';
      return;
    }
    if (watch !== null) return;
    $('start').disabled = true;
    $('stop').disabled = false;
    watch = geo.watchPosition(
      update,
      (e) => {
        if (e.code === 1) stop();
        status.textContent = 'GPS · ' + e.message;
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
  }
  function stop() {
    if (watch !== null) geo.clearWatch(watch);
    watch = lastPosition = lastPlayed = null;
    version++;
    audio.pause();
    $('start').disabled = false;
    $('stop').disabled = true;
    status.textContent = 'GPS detenido.';
  }
  function stamp() {
    if (!nearEnough(lastPosition, active)) {
      status.textContent = 'Acércate a menos de 50 m con GPS activo y precisión de 30 m o mejor.';
      return;
    }
    try {
      const k = 'cartagena-visitas-v1',
        visits = new Set(JSON.parse(localStorage.getItem(k) || '[]'));
      const repeated = visits.has(active.id);
      visits.add(active.id);
      localStorage.setItem(k, JSON.stringify([...visits]));
      status.textContent = repeated ? 'Ya tienes este sello.' : 'Sello conseguido · ' + active.title;
    } catch {
      status.textContent = 'No se pudo guardar el sello en este navegador.';
    }
  }
  const offline = $('offline-status');
  async function download() {
    const ids = selected(),
      choice = choose.value,
      language = lang;
    const urls = [
      './gps.html',
      './src/gps.js',
      './src/voice-file.js',
      './src/gps.css',
      './src/air-archive.js',
      ...ids.flatMap((id) => [voiceFile(audioFile(id, language)), ...images(byId.get(id))]),
    ];
    $('offline').disabled = true;
    try {
      if (!navigator.serviceWorker) throw Error();
      const c = await cacheApi.open('cv-walk-v1');
      for (const [i, url] of urls.entries()) {
        offline.textContent = 'Descargando ' + (i + 1) + ' / ' + urls.length;
        const r = await fetch(url);
        if (!r.ok) throw Error();
        await c.put(url, r);
      }
      localStorage.setItem('cv-walk-last', JSON.stringify({ choice, language }));
      offline.textContent =
        'Ruta guardada en este dispositivo. Las indicaciones externas requieren conexión.';
    } catch {
      offline.textContent = 'Descarga incompleta. Revisa la conexión y el espacio disponible.';
    } finally {
      $('offline').disabled = false;
    }
  }
  $('recover').onclick = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('cv-walk-last'));
      if (!Object.hasOwn(routes, saved.language)) throw Error();
      $('lang').value = lang = saved.language;
      renderRoutes();
      choose.value = saved.choice;
      renderStops();
      show(byId.get(selected()[0]), false);
    } catch {
      offline.textContent = 'No hay ruta descargada.';
    }
  };
  $('lang').onchange = (e) => {
    lang = e.target.value;
    renderRoutes();
    document.documentElement.lang = lang;
    if (active) show(active, false);
  };
  $('start').onclick = start;
  $('stop').onclick = stop;
  $('manual').onclick = () => show(byId.get(selected()[0]), false);
  $('play').onclick = play;
  $('stamp').onclick = stamp;
  choose.onchange = () => {
    renderStops();
    show(byId.get(selected()[0]), false);
  };
  $('offline').onclick = download;
  addEventListener('pagehide', stop);
  renderRoutes();
  navigator.serviceWorker?.register('./sw.js').catch(() => {
    offline.textContent = 'Modo sin conexión no disponible.';
  });
  return { start, stop, update, download };
}
if (typeof document !== 'undefined') createGps();
