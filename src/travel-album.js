import { airArchive } from './air-archive.js';
import { storyFilms } from './story-films.js';
import { CLAVES } from './lugares.js';

const KEY = 'cartagena-album-v1',
  VISITS = 'cartagena-visitas-v1',
  DISCOVERIES = 'cartagena-descubrimientos-v1';
const GAME = 'cartagena-partida-v1',
  PASSPORT = 'cartagena-pasaporte-v1',
  PHOTOS = 'cartagena-fotos-v1',
  QUESTS = 'cartagena-history-quests-v2',
  MODELS = 'cartagena-miniaturas-1',
  LISTS = Object.values(CLAVES);
const OWN_KEYS = [KEY, VISITS, DISCOVERIES, GAME, PASSPORT, PHOTOS, QUESTS, MODELS, ...LISTS],
  VERSION = 1,
  MAX_IMPORT = 32 * 1024 * 1024;
const people = storyFilms[2].stops.map((s) => ({
  id: s.id,
  name: s.name,
  image: s.plates?.[0],
  site: s.site,
}));
const eras = [
  { name: 'Púnica', places: ['punica','punica1', 'punica2', 'punica3'] },
  { name: 'Romana', places: ['teatro', 'anfiteatro', 'augusteum', 'molinete'] },
  { name: 'Medieval', places: ['castillo', 'atalaya', 'galeras', 'sanjulian'] },
  { name: 'Siglo XVIII', places: ['caridad', 'palacio', 'museonaval'] },
  { name: 'Modernista', places: ['granhotel', 'aguirre', 'moreno'] },
  { name: 'Guerra Civil', places: ['refugio', 'memoria1', 'memoria2', 'memoria3'] },
  { name: 'Industrial', places: ['industria1', 'industria2', 'industria3', 'estacion'] },
  { name: 'Actual', places: ['peral', 'zulo', 'arqua'] },
];
const postals = [
  ['Ciudad púnica', 'assets/cronicas/laminas/punica3-1.webp', ['punica3', 'punica1']],
  ['Isaac Peral', 'assets/cronicas/laminas/peral-1.webp', ['peral', 'museonaval']],
  ['Cartagena modernista', 'assets/history/virtual/granhotel.webp', ['granhotel', 'aguirre']],
];
function empty() {
  return { km: {}, seen: [], coins: 0 };
}
function read(storage = localStore()) {
  try {
    const x = JSON.parse(storage?.getItem(KEY) || '{}');
    return x?.version === VERSION && x.km && typeof x.km === 'object'
      ? {
          km: Object.fromEntries(
            Object.entries(x.km).filter(
              ([v, n]) => /^[a-z0-9_-]{1,24}$/i.test(v) && Number.isFinite(n) && n >= 0,
            ),
          ),
          seen: Array.isArray(x.seen) ? x.seen.filter((v) => typeof v === 'string') : [],
          coins: Number.isSafeInteger(x.coins) && x.coins >= 0 ? x.coins : 0,
        }
      : empty();
  } catch {
    return empty();
  }
}
function save(s, storage) {
  try {
    storage?.setItem(KEY, JSON.stringify({ version: VERSION, ...s }));
  } catch {}
}
export function trackDistance(vehicle, metres, storage = localStore()) {
  if (typeof vehicle !== 'string' || !Number.isFinite(metres) || metres <= 0 || metres > 100) return;
  const s = read(storage);
  s.km[vehicle] = (s.km[vehicle] || 0) + metres / 1000;
  s.coins = Math.floor(Object.values(s.km).reduce((a, b) => a + b, 0) * 10);
  save(s, storage);
}
function json(storage, key, fallback) {
  try {
    const x = JSON.parse(storage?.getItem(key) ?? '');
    return x ?? fallback;
  } catch {
    return fallback;
  }
}
export function albumProgress(storage = localStore()) {
  const s = read(storage),
    visited = json(storage, VISITS, []),
    cells = json(storage, DISCOVERIES, []),
    passport = json(storage, PASSPORT, {}),
    quests = json(storage, QUESTS, {});
  const places = new Set([
    ...(Array.isArray(visited) ? visited : []),
    ...(Array.isArray(passport.seen) ? passport.seen : []),
  ]);
  const explored = Array.isArray(cells) ? cells.length : 0;
  const km = Object.values(s.km).reduce((a, b) => a + b, 0);
  const score = places.size + Math.floor(explored / 12) + Math.floor(km);
  const coins = Math.floor(km * 10) + Math.floor(places.size / 3) + Math.floor(explored / 40);
  const portraits = people.map((p, i) => ({ ...p, unlocked: places.has(p.id) || places.has(p.site) }));
  return {
    coins,
    km: s.km,
    visited: new Set(Array.isArray(visited)?visited:[]).size,
    cells: explored,
    portraits,
    eras: eras.map((e) => ({
      name: e.name,
      unlocked: e.places.some(
        (id) => places.has(id) || places.has(id + '1') || places.has(id + '2') || places.has(id + '3'),
      ),
    })),
    postcards: postals.map(([name, image, ids]) => [name, image, ids.some((id) => places.has(id))]),
    diplomas: [
      ['Explorador del casco antiguo', places.size >= 5],
      ['Rutas de la ciudad', km >= 10],
      ['Memoria de Cartagena', score >= 25],
    ],
    quests,
  };
}
function valid(key, x) {
  if (key === KEY)
    return x &&
      x.version === VERSION &&
      typeof x.km === 'object' &&
      Object.keys(x.km).every((v) => /^[a-z0-9_-]{1,24}$/i.test(v)) &&
      Object.values(x.km).every((n) => Number.isFinite(n) && n >= 0) &&
      Number.isSafeInteger(x.coins) &&
      x.coins >= 0
      ? x
      : null;
  if (key === MODELS)
    return x &&
      typeof x === 'object' &&
      !Array.isArray(x) &&
      Object.entries(x).every(([id, m]) => /^[a-z0-9_-]{1,24}$/i.test(id) && m && typeof m === 'object' && !Array.isArray(m))
      ? x
      : null;
  if (key === VISITS || key === DISCOVERIES || LISTS.includes(key))
    return Array.isArray(x) && x.length <= 100000 && x.every((v) => typeof v === 'string' && v.length <= 100)
      ? [...new Set(x)]
      : null;
  if (key === QUESTS)
    return x &&
      typeof x === 'object' &&
      !Array.isArray(x) &&
      Object.values(x).every((n) => Number.isInteger(n) && n >= 0 && n <= 3)
      ? x
      : null;
  if (key === GAME)
    return x &&
      x.position &&
      [x.position.x, x.position.z, x.position.heading, x.hour].every(Number.isFinite) &&
      typeof x.id === 'string' &&
      typeof x.weather === 'string'
      ? x
      : null;
  if (key === PASSPORT)
    return x &&
      ['seen', 'solved', 'shots', 'secrets'].every(
        (k) => Array.isArray(x[k]) && x[k].every((v) => typeof v === 'string'),
      ) &&
      (x.resume === null ||
        x.resume === undefined ||
        (Array.isArray(x.resume.ids) &&
          Number.isInteger(x.resume.i) &&
          x.resume.ids.every((v) => typeof v === 'string')))
      ? x
      : null;
  if (key === PHOTOS)
    return Array.isArray(x) &&
      x.length <= 12 &&
      x.every(
        (p) =>
          p &&
          typeof p.src === 'string' &&
          p.src.startsWith('data:image/jpeg;base64,') &&
          Array.isArray(p.ids),
      )
      ? x
      : null;
  return null;
}
export function exportAlbum(storage = localStore()) {
  const data = {};
  for (const key of OWN_KEYS) {
    try {
      const raw = storage?.getItem(key);
      if (raw !== null) {
        const x = JSON.parse(raw);
        if (valid(key, x) !== null) data[key] = x;
      }
    } catch {}
  }
  return JSON.stringify({ app: 'cartagena-virtual-album', version: VERSION, data });
}
export function importAlbum(raw, storage = localStore()) {
  if (typeof raw !== 'string' || raw.length > MAX_IMPORT) return false;
  try {
    const doc = JSON.parse(raw);
    if (
      doc?.app !== 'cartagena-virtual-album' ||
      doc.version !== VERSION ||
      !doc.data ||
      typeof doc.data !== 'object' ||
      Array.isArray(doc.data)
    )
      return false;
    const updates = {};
    for (const [key, x] of Object.entries(doc.data)) {
      if (!OWN_KEYS.includes(key)) continue;
      const clean = valid(key, x);
      if (clean === null) return false;
      updates[key] = clean;
    }
    if (!Object.keys(updates).length) return false;
    const merged = { ...updates };
    if (updates[KEY]) {
      const old = read(storage);
      for (const [v, n] of Object.entries(old.km)) merged[KEY].km[v] = Math.max(n, merged[KEY].km[v] || 0);
    }
    if (updates[MODELS]) {
      const old = json(storage, MODELS, {});
      merged[MODELS] = { ...old };
      for (const [id, m] of Object.entries(updates[MODELS]))
        merged[MODELS][id] = { ...old[id], ...m, ...(old[id]?.done || m.done ? { done: true } : {}), ...(old[id]?.star || m.star ? { star: true } : {}) };
    }
    for (const key of [VISITS, DISCOVERIES, ...LISTS])
      if (updates[key]) merged[key] = [...new Set([...json(storage, key, []), ...updates[key]])];
    if (updates[PASSPORT]) {
      const old = json(storage, PASSPORT, {}),
        incoming = updates[PASSPORT];
      const resume = incoming.resume ?? old.resume ?? null;
      merged[PASSPORT] = {
        seen: [...new Set([...(old.seen || []), ...incoming.seen])],
        solved: [...new Set([...(old.solved || []), ...incoming.solved])],
        shots: [...new Set([...(old.shots || []), ...incoming.shots])],
        secrets: [...new Set([...(old.secrets || []), ...incoming.secrets])],
        resume,
      };
    }
    if (updates[QUESTS]) {
      const old = json(storage, QUESTS, {});
      merged[QUESTS] = {
        ...old,
        ...Object.fromEntries(Object.entries(updates[QUESTS]).map(([k, n]) => [k, Math.max(old[k] || 0, n)])),
      };
    }
    const backup = Object.fromEntries(Object.keys(merged).map((k) => [k, storage?.getItem(k) ?? null]));
    try {
      for (const [key, x] of Object.entries(merged)) storage.setItem(key, JSON.stringify(x));
    } catch {
      for (const [key, x] of Object.entries(backup))
        try {
          x === null ? storage.removeItem(key) : storage.setItem(key, x);
        } catch {}
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
function ensureStyle() {
  if (document.getElementById('travel-album-style')) return;
  const s = document.createElement('style');
  s.id = 'travel-album-style';
  s.textContent =
    '#travel-album{width:min(920px,94vw);max-height:88vh;overflow:auto;background:#102433;color:#f5ead5;border:1px solid #d6ad70;border-radius:18px;padding:24px}#travel-album::backdrop{background:#04111ddd}#travel-album header{display:flex;justify-content:space-between;align-items:center;gap:12px}#travel-album section{margin:20px 0}#travel-album .album-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}#travel-album article{background:#1b3646;border:1px solid #405669;border-radius:12px;padding:12px}#travel-album img{width:100%;height:100px;object-fit:cover;border-radius:8px}#travel-album button{padding:9px 13px;border-radius:9px;color:#102433;background:#e8c48a;border:0;cursor:pointer}#travel-album button:focus-visible{outline:3px solid #80edd6}#travel-album .locked{opacity:.55}';
  document.head.append(s);
}
export function openAlbum(lugares) {
  ensureStyle();
  let d = document.getElementById('travel-album');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'travel-album';
    d.setAttribute('aria-labelledby', 'album-title');
    document.body.append(d);
  }
  const p = albumProgress();
  const km = Object.values(p.km).reduce((a, b) => a + b, 0);
  const card = (title, img, unlocked, detail = '') =>
    `<article class="${unlocked ? '' : 'locked'}"><h3>${unlocked ? title : '???'}</h3>${img ? `<img src="${img}" alt="${unlocked ? title : 'Coleccionable bloqueado'}">` : ''}<p>${unlocked ? detail : 'Sigue explorando los lugares de esta historia.'}</p></article>`;
  d.innerHTML = `<header><div><h2 id="album-title">Álbum de Cartagena</h2><p>${p.coins} monedas temáticas · ${p.visited} lugares · ${p.cells} celdas exploradas</p></div><button data-close>Cerrar</button></header><section><h3>Personajes ilustres</h3><div class="album-grid">${p.portraits.map((x) => card(x.name, 'assets/' + x.image, x.unlocked, x.unlocked ? airArchive.find(p=>p.id===x.site)?.title || 'Relato desbloqueado' : '')).join('')}</div></section><section><h3>Postales de la ciudad</h3><div class="album-grid">${p.postcards.map((x) => `<article class="${x[2] ? '' : 'locked'}"><h3>${x[2] ? x[0] : 'Postal bloqueada'}</h3><img src="${x[1]}" alt="${x[2] ? x[0] : 'Postal bloqueada'}">${x[2] ? `<a download="postal-cartagena.webp" href="${x[1]}">Descargar postal</a>` : '<p>Visita un lugar de esta época.</p>'}</article>`).join('')}</div></section><section><h3>Insignias por época</h3><div class="album-grid">${p.eras.map((x) => card(x.name, null, x.unlocked, x.unlocked ? 'Historia o lugar registrado' : '')).join('')}</div></section><section><h3>Monedas coleccionables · ${p.coins}</h3><p>Ganas monedas al recorrer kilómetros, visitar lugares y explorar nuevas celdas.</p><div class="album-grid">${['Laureada romana', 'Ancla del puerto', 'Rosetón modernista', 'Refugio de la memoria'].map((n, i) => card(n, null, p.coins >= [1, 5, 10, 20][i], `${[1, 5, 10, 20][i]} monedas`)).join('')}</div></section><section><h3>Kilómetros por vehículo</h3><div class="album-grid">${
    Object.entries(p.km)
      .map(([v, n]) => card(v, null, true, `${n.toFixed(2)} km`))
      .join('') || '<p>Aún no hay kilómetros registrados.</p>'
  }</div></section><section><h3>Diplomas</h3><div class="album-grid">${p.diplomas.map((x) => card(x[0], null, x[1], x[1] ? 'Logrado' : 'Sigue explorando')).join('')}</div></section><section><button data-export>Exportar progreso</button><label>Importar progreso <input data-import type="file" accept="application/json,.json"></label><p data-status aria-live="polite"></p></section>`;
  if (lugares) {
    const b = document.createElement('button');
    b.textContent = 'Lugares con historia y pasaporte';
    b.onclick = () => {
      d.close();
      lugares();
    };
    d.querySelector('header [data-close]').before(b);
  }
  const awards = d.querySelectorAll('section')[5];
  function exportCard(title, share) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><rect width="100%" height="100%" fill="#082237"/><rect x="34" y="34" width="1132" height="607" fill="none" stroke="#fbd38b" stroke-width="4"/><g text-anchor="middle" fill="#fbd38b" font-family="Georgia"><text x="600" y="160" font-size="42">CARTAGENA VIRTUAL</text><text x="600" y="320" font-size="63">' +
      title +
      '</text><text x="600" y="440" font-size="36" fill="white">' +
      p.visited +
      ' lugares · ' +
      km.toFixed(2) +
      ' km · ' +
      p.coins +
      ' monedas</text><text x="600" y="560" font-size="26">metamaxct.github.io/cartagena-virtual/</text></g></svg>';
    const file = new File([svg], 'Cartagena-' + title + '.svg', { type: 'image/svg+xml' });
    if (share && navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file], title }).catch(() => {});
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  for (const [title, ok] of [...p.diplomas, ['Mi viaje por Cartagena', true]]) {
    if (!ok) continue;
    const btn = document.createElement('button'),
      summary = title === 'Mi viaje por Cartagena';
    btn.textContent = summary ? 'Compartir o descargar resumen' : 'Descargar diploma · ' + title;
    btn.onclick = () => exportCard(title, summary);
    awards.append(btn);
  }
  d.querySelector('[data-close]').onclick = () => d.close();
  d.querySelector('[data-export]').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportAlbum()], { type: 'application/json' }));
    a.download = 'cartagena-partida.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  d.querySelector('[data-import]').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMPORT) {
      d.querySelector('[data-status]').textContent = 'El archivo supera el límite de 32 MB.';
      return;
    }
    const raw = await file.text();
    if (
      !confirm(
        '¿Importar el progreso de esta copia y recargar? Se sustituirán la partida guardada y las fotos si la copia las incluye.',
      )
    )
      return;
    if (importAlbum(raw)) {
      d.querySelector('[data-status]').textContent = 'Progreso importado.';
      location.reload();
    } else d.querySelector('[data-status]').textContent = 'Archivo inválido; no se modificó el progreso.';
  };
  if (!d.open) d.showModal();
  return d;
}

function localStore() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}
