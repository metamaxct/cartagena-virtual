import { voiceFile } from './voice-file.js';
import { NARRATIONS } from './guide-text.js';

const STORAGE_KEY = 'cartagena-custom-routes-v1';
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const validPoint = point => typeof point?.name === 'string' && Number.isFinite(point.x) && Number.isFinite(point.z);

export function orderRoute(start, points) {
  const remaining = [...points];
  const ordered = [];
  let previous = start;
  while (remaining.length) {
    const nearest = remaining.reduce((best, point, index) =>
      distance(previous, point) < distance(previous, remaining[best]) ? index : best, 0);
    [previous] = remaining.splice(nearest, 1);
    ordered.push(previous);
  }
  // Improve the nearest-neighbor route by reversing segments when doing so saves distance.
  for (let pass = 0; pass < ordered.length; pass++) {
    let improved = false;
    for (let first = 0; first < ordered.length - 1; first++) {
      for (let last = first + 1; last < ordered.length; last++) {
        const before = ordered[first - 1] ?? start;
        const after = ordered[last + 1];
        const saving = distance(before, ordered[first]) - distance(before, ordered[last]) +
          (after ? distance(ordered[last], after) - distance(ordered[first], after) : 0);
        if (saving <= 0.01) continue;
        ordered.splice(first, last - first + 1, ...ordered.slice(first, last + 1).reverse());
        improved = true;
      }
    }
    if (!improved) break;
  }
  return ordered;
}

export function createCustomRoutes({ car, travelRoute, cancelTravel, optimizeOrder, watch }) {
  let itinerary, target, failed, notice;
  let draft = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved?.draft)) draft = [...new Set(saved.draft.filter(id => typeof id === 'string'))];
    const route = saved?.itinerary;
    if (typeof route?.name === 'string' && Array.isArray(route.stops) &&
      route.stops.every(stop => validPoint(stop?.point)) &&
      Number.isInteger(route.index) && route.index >= 0 && route.index < route.stops.length) itinerary = route;
  } catch { /* Continue without storage. */ }

  const hud = document.createElement('section');
  hud.className = 'custom-route-hud';
  hud.setAttribute('aria-label', 'Itinerario');
  hud.hidden = true;
  hud.innerHTML = '<div role="status"><strong></strong><p></p></div><audio controls preload="none" aria-label="Narración de la baliza" hidden></audio><div class="custom-route-actions"><button type="button" class="custom-route-watch" hidden>Viajar en el tiempo</button><button type="button" class="custom-route-next"></button><button type="button" class="custom-route-cancel"></button></div>';
  document.body.append(hud);
  const title = hud.querySelector('strong');
  const message = hud.querySelector('p');
  const audio = hud.querySelector('audio');
  let audioPath, audioEnd;
  audio.ontimeupdate = () => {
    if (audioEnd === undefined || audio.currentTime < audioEnd) return;
    audio.pause();
    audio.currentTime = 0;
  };
  const movie = hud.querySelector('.custom-route-watch');
  movie.onclick=()=>watch?.(itinerary.stops[itinerary.index].chapter);
  const next = hud.querySelector('.custom-route-next');
  const cancelButton = hud.querySelector('.custom-route-cancel');

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ draft, itinerary })); }
    catch { /* The route remains usable in this session. */ }
  }

  function paintNarration(stop) {
    const preference = document.getElementById?.('language')?.value;
    const lang = ['es', 'en', 'fr'].includes(preference) ? preference : 'es';
    const voice = lang === 'es' && document.getElementById?.('voice')?.value === 'cercana' ? 'es-cercana' : lang;
    const cues = stop?.point.cues?.[lang];
    const id = stop?.point.id;
    const script = NARRATIONS[id]?.[lang] ?? cues?.[0]?.[1];
    const path = script ? cues ? (lang === 'es' ? 'guide/es/'+id : 'cronicas/'+id+'-'+lang) : `guide/${voice}/${id}` : undefined;
    if (path !== audioPath) {
      audio.pause();
      if (path) audio.src = voiceFile(path+'.mp3');
      else { audio.removeAttribute('src'); audio.load?.(); }
      audioPath = path;
    }
    audioEnd = lang === 'es' ? undefined : cues?.[1]?.[0];
    audio.hidden = !path;
    return script;
  }

  function paint() {
    const stop = itinerary?.stops[itinerary.index];
    const arrived = itinerary?.arrived;
    const narration = paintNarration(arrived && stop?.narration ? stop : undefined);
    hud.hidden = !stop && !notice;
    title.textContent = stop ? arrived && stop.narration ? stop.point.name : itinerary.name : notice ?? '';
    message.textContent = stop ? failed ? 'No se pudo calcular el GPS para esta parada.' :
      arrived ? narration ?? stop.text ?? stop.point.name : (itinerary.index + 1) + '/' + itinerary.stops.length + ' · ' + stop.point.name : '';
    movie.hidden = !(itinerary?.arrived && stop?.chapter && watch);
    next.hidden = !stop || (!itinerary.arrived && !failed);
    next.textContent = failed ? 'Reintentar GPS' : itinerary?.index === itinerary?.stops.length - 1 ? 'Terminar' : 'Siguiente parada';
    cancelButton.textContent = stop ? 'Cancelar ruta' : 'Cerrar';
  }

  function resume() {
    if (!itinerary || itinerary.arrived || target) { paint(); return; }
    const stop = itinerary.stops[itinerary.index];
    const result = travelRoute(stop.point, stop);
    failed = result === false;
    if (!failed) target = { x: stop.point.x, z: stop.point.z, radius: stop.point.radius ?? 28, ...result };
    paint();
  }

  function finish() {
    itinerary = target = failed = undefined;
    save();
    cancelTravel();
    paint();
  }

  function advance() {
    itinerary.arrived = false;
    itinerary.index++;
    target = undefined;
    if (itinerary.index >= itinerary.stops.length) {
      notice = 'Ruta completada';
      finish();
      return;
    }
    save();
    resume();
  }

  function start(name, stops, consumeDraft = false) {
    if (!stops.length || !stops.every(stop => validPoint(stop?.point))) return false;
    if (target) cancelTravel();
    itinerary = { name, stops, index: 0, arrived: false };
    if (consumeDraft) draft = [];
    target = notice = undefined;
    save();
    resume();
    return true;
  }

  function cancel() {
    notice = undefined;
    if (itinerary) finish();
    else paint();
  }

  next.onclick = () => itinerary?.arrived ? advance() : resume();
  cancelButton.onclick = cancel;

  return {
    get travelling() { return Boolean(target); },
    get active() { return Boolean(itinerary); },
    get narrating() { return Boolean(audioPath && !audio.paused && !audio.ended); },
    pauseNarration() { if (audioPath) audio.pause(); },
    get draft() { return [...draft]; },
    toggle(id) {
      draft = draft.includes(id) ? draft.filter(item => item !== id) : [...draft, id];
      save();
    },
    clearDraft() {
      draft = [];
      save();
    },
    async startDraft(points, onReady) {
      const byId = new Map(points.map(point => [point.id, point]));
      const stops = draft.map(id => byId.get(id)).filter(Boolean);
      if (stops.length < 2) return false;
      let optimized;
      try { optimized = await optimizeOrder?.(stops); }
      catch { /* Fall back to the local ordering. */ }
      const expected = new Set(stops.map(point => point.id));
      const valid = Array.isArray(optimized) && optimized.length === stops.length &&
        optimized.every(point => expected.delete(point?.id));
      const ordered = valid ? optimized.map(point => byId.get(point.id)) : orderRoute(car, stops);
      if (onReady?.() === false) return false;
      return start('Ruta personalizada', ordered.map(point => ({ point })), true);
    },
    startPreset({ name, stops }) { return start(name, stops); },
    cancel,
    resume,
    update(position = car, arrived = false) {
      if (!target || (!arrived && distance(position, target) > target.radius)) return;
      const stop = itinerary.stops[itinerary.index];
      if (!stop.text && !stop.narration) { advance(); return; }
      itinerary.arrived = true;
      target = undefined;
      save();
      cancelTravel();
      paint();
    },
  };
}
