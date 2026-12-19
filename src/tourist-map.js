import { storiesAt } from './beacons.js';
import { FORT_STOPS, NARRATIONS } from './guide-text.js';
import { createBasemap, fitView, toScreen, zoomAt } from './navmap.js';
import { SIGHTS } from './tours.js';
import { orderRoute } from './custom-routes.js';
import { planTour, TOUR_MINUTES, TOUR_PROFILES } from './tour-planner.js';

const ZOOM = { min: 0.006, max: 5 };
const categories = [
  { id: 'arqueologia', name: 'Arqueología', color: '#b45532', places: 'teatro anfiteatro punica ciega decumano decumanoMerced punica2 punica3' },
  { id: 'museos', name: 'Museos', color: '#24609a', places: 'museonaval arqua augusteum fortuna refugio molinete per03 per04' },
  { id: 'defensa', name: 'Fortificaciones', color: '#934d76', places: ['castillo', ...FORT_STOPS.map(p => p.id), 'baterias1', 'baterias3'].join(' ') },
  { id: 'modernismo', name: 'Modernismo', color: '#82621b', places: 'palacio aguirre granhotel estacion moreno' },
  { id: 'mar', name: 'Mar y puerto', color: '#127676', places: 'peral farocurra faronavidad industria2 industria3 ley04 ley05' },
  { id: 'memoria', name: 'Monumentos y memoria', color: '#536342', places: 'cavite caridad zulo pasion1 pasion2 pasion3 industria1 memoria3 cine2 per01 per02' },
];
const categoryById = new Map(categories.flatMap(category => category.places.split(' ').map(id => [id, category])));
const defaultCategory = { id: 'otros', name: 'Otros lugares', color: '#506877' };
const centerIds = new Set([...SIGHTS.map(p => p.id), 'decumano', 'decumanoMerced', 'moreno', 'zulo', 'estacion']);
const formatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
const compareNames = new Intl.Collator('es').compare;
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const paragraphs = point => (point.cues?.es ?? []).map(([, line]) => line).filter(Boolean);
const distanceText = meters => meters < 1000 ? `${Math.round(meters)} m` : `${formatter.format(meters / 1000)} km`;

export function touristEntries(places) {
  return places.filter(p => Number.isFinite(p.x) && Number.isFinite(p.z)).map(point => ({
    point,
    category: categoryById.get(point.id) ?? defaultCategory,
    history: NARRATIONS[point.id]?.es ? [NARRATIONS[point.id].es] : paragraphs(point),
    topics: storiesAt(point.id).map(story=>story.name).join(' '),
    related: storiesAt(point.id).filter(story => story.id !== point.id),
  })).sort((a, b) => compareNames(a.point.name, b.point.name));
}

export function searchTouristEntries(entries, query, category) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter(entry => {
    if (category && entry.category.id !== category) return false;
    const name = normalize(`${entry.point.name} ${entry.category.name} ${entry.topics??''}`);
    return words.every(word => name.includes(word));
  });
}

export function groupTouristPins(entries, view, width, height, selected) {
  const groups = [];
  const ordered = selected ? [selected, ...entries.filter(entry => entry !== selected)] : entries;
  for (const entry of ordered) {
    const [x, y] = toScreen(view, width, height, entry.point.x, entry.point.z);
    if (x < -16 || y < -16 || x > width + 16 || y > height + 16) continue;
    const group = groups.find(pin => Math.hypot(pin.x - x, pin.y - y) < 27);
    if (group) group.entries.push(entry);
    else groups.push({ x, y, entries: [entry], selected: entry === selected });
  }
  return groups.sort((a, b) => Number(a.selected) - Number(b.selected));
}

export function createTouristMap({ world, guide, car, travel, compareHistory, routes, discoveries, drawOverlay, onMapClick, onPlanStart }) {
  const doc = document;
  const entries = touristEntries(guide.places);
  const city = entries.filter(entry => centerIds.has(entry.point.id));
  const options = [...new Set(entries.map(entry => entry.category))];
  const dialog = doc.createElement('dialog');
  dialog.className = 'tour-map';
  dialog.setAttribute('aria-labelledby', 'tm-title');
  dialog.innerHTML = `
    <div class="tm-shell">
      <header class="tm-header">
        <div><p>Cartagena Virtual</p><h2 id="tm-title">Mapa turístico</h2></div>
        <div class="tm-header-actions">
          <button type="button" class="tm-change" hidden>Planificador</button>
          <button type="button" class="tm-close" aria-label="Cerrar">×</button>
        </div>
      </header>
      <div class="tm-tools">
        <label><span>Buscar lugares</span><input type="search" placeholder="Ej. Teatro Romano"></label>
        <label><span>Categoría</span><select><option value="">Todas las categorías</option></select></label>
        <p class="tm-count" role="status"></p>
      </div>
      <div class="tm-tools tm-plan-tools" hidden>
        <label><span>Perfil</span><select class="tm-profile"></select></label>
        <label><span>Tiempo disponible</span><select class="tm-minutes"></select></label>
      </div>
      <div class="tm-body">
        <figure class="tm-map">
          <div class="tm-map-frame">
            <canvas tabindex="0" aria-label="Mapa de Cartagena" aria-describedby="tm-map-help"></canvas>
            <div class="tm-north" aria-hidden="true">↑<span>N</span></div>
            <div class="tm-zoom">
              <button type="button" data-zoom="1.6" title="Acercar" aria-label="Acercar">+</button>
              <button type="button" data-zoom="0.625" title="Alejar" aria-label="Alejar">−</button>
            </div>
            <div class="tm-scale" aria-hidden="true"></div>
            <a class="tm-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>
          </div>
          <figcaption class="tm-map-bar">
            <div class="tm-views">
              <button type="button" class="tm-overview">Ver balizas</button>
              <button type="button" class="tm-center">Casco histórico</button>
              <button type="button" class="tm-car">Mi posición</button>
              <button type="button" class="tm-discoveries" aria-pressed="false" hidden></button>
            </div>
            <small id="tm-map-help">Arrastra o usa las flechas para mover el mapa. Pulsa un número para acercarte a ese grupo de balizas.</small>
          </figcaption>
        </figure>
        <section class="tm-locations" aria-label="Balizas de la audioguía">
          <h3>Balizas de la audioguía</h3>
          <ul class="tm-list" aria-label="Resultados"></ul>
          <p class="tm-empty" hidden>No hay balizas que coincidan con tu búsqueda.</p>
          <div class="tm-info">
            <article class="tm-details" aria-labelledby="tm-place"></article>
            <button type="button" class="tm-go" hidden>Ir a esta baliza <span aria-hidden="true">→</span></button>
            <button type="button" class="tm-route-add" hidden></button>
          </div>
          <details class="tm-route" hidden>
            <summary>Mi ruta <span></span></summary>
            <ol aria-label="Orden de las paradas"></ol>
            <p class="tm-route-empty"></p>
            <div class="tm-route-actions">
              <button type="button" class="tm-route-clear">Vaciar</button>
              <button type="button" class="tm-route-go">Iniciar GPS</button>
            </div>
          </details>
        </section>
        <section class="tm-plan" aria-labelledby="tm-plan-title" hidden>
          <h3 id="tm-plan-title">Tu itinerario</h3>
          <p class="tm-plan-description"></p>
          <p class="tm-plan-summary" role="status"></p>
          <ol class="tm-plan-list"></ol>
          <p class="tm-plan-help">El cálculo parte de tu posición e incluye las narraciones. Las líneas del mapa son orientativas. Al iniciar, el GPS traza cada tramo por la red de calles.</p>
          <button type="button" class="tm-go tm-plan-go">Iniciar ruta con GPS <span aria-hidden="true">→</span></button>
        </section>
      </div>
    </div>`;
  doc.body.append(dialog);

  const get = selector => dialog.querySelector(selector);
  const canvas = get('canvas');
  const ctx = canvas.getContext('2d');
  const search = get('input');
  const category = get('select');
  const list = get('.tm-list');
  const details = get('.tm-details');
  const info = get('.tm-info');
  const go = get('.tm-go');
  const routePanel = get('.tm-route');
  const routeAdd = get('.tm-route-add');
  const routeList = routePanel.querySelector('ol');
  const routeStart = get('.tm-route-go');
  const routeClear = get('.tm-route-clear');
  const planTools = get('.tm-plan-tools');
  const planPanel = get('.tm-plan');
  const planStart = get('.tm-plan-go');
  const planMinutes = get('.tm-minutes');
  const planProfile = get('.tm-profile');
  const changeMode = get('.tm-change');
  changeMode.hidden = !routes;
  for (const { id, label } of TOUR_PROFILES) planProfile.add(new Option(label, id));
  for (const minutes of TOUR_MINUTES) planMinutes.add(new Option(`${minutes} minutos`, minutes));
  planMinutes.value = '30';
  const pointsById = new Map(entries.map(({ point }) => [point.id, point]));
  const routeOrigin = () => car ?? world.data.start ?? { x: 0, z: 0 };
  let routePoints = [];
  routePanel.hidden = !routes;
  const scale = get('.tm-scale');
  const closeButton = get('.tm-close');
  const cityButton = get('.tm-center');
  const carButton = get('.tm-car');
  const discoveryButton = get('.tm-discoveries');
  discoveryButton.hidden = !discoveries;
  let showDiscoveries = false;
  let planning = false;
  let showPlan = false, itinerary;
  let openVersion = 0;
  for (const option of options.sort((a, b) => compareNames(a.name, b.name))) {
    const el = doc.createElement('option');
    el.value = option.id;
    el.textContent = option.name;
    category.append(el);
  }
  cityButton.disabled = !city.length;
  carButton.disabled = !car;

  let filtered = entries;
  let selected = entries.find(entry => entry.point.id === 'teatro') ?? entries[0];
  let view, framing, pins = [], width = 1, height = 1, drawBasemap, frame, drag;
  const rows = new Map();
  const close = () => {
    openVersion++;
    dialog.close();
  };
  dialog.addEventListener('cancel', () => { openVersion++; });

  function appendText(parent, tag, content, className) {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    el.textContent = content;
    parent.append(el);
    return el;
  }

  function paintRoute(updateOrder = true) {
    if (!routes) return;
    if (updateOrder) {
      routePoints = orderRoute(routeOrigin(), routes.draft.map(id => pointsById.get(id)).filter(Boolean));
      routePanel.querySelector('summary span').textContent = '(' + routePoints.length + ')';
      routeList.replaceChildren();
      for (const point of routePoints) appendText(routeList, 'li', point.name);
      get('.tm-route-empty').textContent = routePoints.length < 2 ? 'Añade al menos dos balizas.' :
        routePoints.length <= 10 ? 'Orden provisional. El GPS lo ajustará a la red de calles.' : 'Orden aproximado por proximidad.';
      routeStart.disabled = planning || routePoints.length < 2;
      routeClear.disabled = planning || !routePoints.length;
    }
    const included = routePoints.includes(selected?.point);
    routeAdd.hidden = !selected;
    routeAdd.textContent = included ? 'Quitar de mi ruta' : 'Añadir a mi ruta';
    routeAdd.setAttribute('aria-pressed', String(included));
  }

  function paintPlan() {
    const profile = TOUR_PROFILES.find(option => option.id === planProfile.value);
    itinerary = planTour(guide.places, routeOrigin(), Number(planMinutes.value), profile.id);
    get('.tm-plan-description').textContent = profile.description;
    get('.tm-plan-summary').textContent = itinerary
      ? `${itinerary.estimatedMinutes} min estimados · ${distanceText(itinerary.distance)} · ${itinerary.stops.length} paradas`
      : 'No cabe un itinerario con este perfil y tiempo desde tu posición. Amplía el tiempo o elige otro perfil.';
    const stopList = get('.tm-plan-list');
    stopList.replaceChildren();
    for (const point of itinerary?.stops ?? []) {
      const item = appendText(stopList, 'li', '');
      const button = appendText(item, 'button', point.name);
      button.type = 'button';
      button.onclick = () => select(entries.find(entry => entry.point === point), true);
    }
    planStart.disabled = !itinerary;
    const stops = new Set(itinerary?.stops);
    filtered = entries.filter(entry => stops.has(entry.point));
    selected = filtered.includes(selected) ? selected : filtered[0];
    markSelection();
    fit(itinerary ? [{ point: routeOrigin() }, ...filtered] : []);
  }

  function showPlanner(enabled) {
    openVersion++;
    showPlan = Boolean(enabled && routes);
    get('.tm-tools').hidden = showPlan;
    get('.tm-locations').hidden = showPlan;
    planTools.hidden = planPanel.hidden = !showPlan;
    get('#tm-title').textContent = showPlan ? 'Planificador turístico' : 'Mapa turístico';
    changeMode.textContent = showPlan ? 'Mapa turístico' : 'Planificador';
    get('.tm-overview').textContent = showPlan ? 'Ver itinerario' : 'Ver balizas';
    if (showPlan) paintPlan();
    else {
      paintRoute();
      updateFilters(!search.value && !category.value && city.length ? city : undefined);
    }
  }

  function paintDetails() {
    paintRoute(false);
    details.replaceChildren();
    info.hidden = !selected;
    go.hidden = !selected || !travel;
    if (!selected) return;
    const { point, category, history, related } = selected;
    appendText(details, 'p', category.name, 'tm-category').style.setProperty('--pin', category.color);
    appendText(details, 'h4', point.name).id = 'tm-place';
    if(compareHistory){
      const historyLink=appendText(details,'button','Ayer y hoy ↗','tm-history');
      historyLink.type='button';
      historyLink.onclick=()=>compareHistory(point.id);
    }
    for (const line of history.length ? history : [point.fact].filter(Boolean)) appendText(details, 'p', line);
    for (const story of related) {
      const reading = doc.createElement('details');
      appendText(reading, 'summary', story.name);
      for (const line of paragraphs(story)) appendText(reading, 'p', line);
      details.append(reading);
    }
    details.scrollTop = 0;
  }

  function markSelection() {
    if (showPlan) {
      const index = itinerary?.stops.indexOf(selected?.point);
      [...get('.tm-plan-list').querySelectorAll('button')].forEach((button, position) => {
        button.setAttribute('aria-pressed', String(index === position));
      });
      return;
    }
    for (const [entry, button] of rows) button.setAttribute('aria-pressed', String(entry === selected));
    paintDetails();
  }

  function makeList() {
    list.replaceChildren();
    rows.clear();
    for (const entry of filtered) {
      const item = doc.createElement('li');
      const button = doc.createElement('button');
      button.type = 'button';
      button.style.setProperty('--pin', entry.category.color);
      appendText(button, 'span', entry.point.name);
      if (car) {
        const distance = Math.hypot(entry.point.x - car.x, entry.point.z - car.z);
        appendText(button, 'small', distanceText(distance)).title = 'Distancia en línea recta';
      }
      button.onclick = () => select(entry, true);
      item.append(button);
      list.append(item);
      rows.set(entry, button);
    }
    get('.tm-count').textContent = filtered.length === 1 ? '1 baliza' : `${filtered.length} balizas`;
    list.hidden = !filtered.length;
    get('.tm-empty').hidden = Boolean(filtered.length);
    markSelection();
  }

  function showSelectedRow() {
    const row = rows.get(selected);
    if (!row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
    }
  }

  function select(entry, center) {
    selected = entry;
    markSelection();
    showSelectedRow();
    if (center) {
      framing = null;
      view = { x: entry.point.x, z: entry.point.z, k: Math.max(view.k, Math.min(width, height) / 280) };
    }
    queueDraw();
  }

  function frameEntries(items) {
    const points = items.map(({ point }) => [point.x, point.z]);
    if (points.length <= 1) {
      const [[x, z] = [car?.x ?? world.data.start?.x ?? 0, car?.z ?? world.data.start?.z ?? 0]] = points;
      return { x, z, k: Math.min(width, height) / 300 };
    }
    return fitView(points, width, height, Math.min(42, width / 5, height / 5), ZOOM);
  }

  function fit(items) {
    framing = items;
    view = frameEntries(items);
    queueDraw();
  }

  function changeZoom(factor, x = width / 2, y = height / 2) {
    framing = null;
    view = zoomAt(view, factor, width, height, x, y, ZOOM);
    queueDraw();
  }

  function pan(dx, dy) {
    framing = null;
    view = { ...view, x: view.x - dx / view.k, z: view.z - dy / view.k };
    queueDraw();
  }

  function draw() {
    frame = undefined;
    if (!dialog.open || !ctx) return;
    const ratio = Math.min(2, globalThis.devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (width !== w / ratio || height !== h / ratio) {
      width = w / ratio;
      height = h / ratio;
      if (framing) view = frameEntries(framing);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawBasemap ??= createBasemap(doc, world);
    drawBasemap(ctx, view, width, height);
    const project = (x, z) => toScreen(view, width, height, x, z);
    if (drawOverlay) {
      ctx.save();
      drawOverlay({ ctx, view, width, height, toScreen: project });
      ctx.restore();
    }
    if (discoveries) {
      discoveryButton.textContent = `Explorado ${discoveries.percentage.toLocaleString('es-ES',{maximumFractionDigits:2})} %`;
      if (showDiscoveries) {
        ctx.save();
        discoveries.render({ ctx, view, width, height, toScreen: project });
        ctx.restore();
      }
    }
    const activePoints = showPlan ? itinerary?.stops ?? [] : routePoints;
    if (activePoints.length) {
      ctx.save();
      ctx.strokeStyle = '#92380d';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      const start = routeOrigin();
      ctx.moveTo(...project(start.x, start.z));
      for (const point of activePoints) ctx.lineTo(...project(point.x, point.z));
      ctx.stroke();
      ctx.restore();
    }

    if (car) {
      const [x, y] = toScreen(view, width, height, car.x, car.z);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI - (car.heading ?? 0));
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(7, 7);
      ctx.lineTo(0, 4);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fillStyle = '#162d45';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      ctx.restore();
    }

    pins = groupTouristPins(filtered, view, width, height, selected);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 12px system-ui, sans-serif';
    for (const pin of pins) {
      const { x, y, entries } = pin;
      const cluster = entries.length > 1;
      const order = cluster ? -1 : activePoints.indexOf(entries[0].point);
      ctx.fillStyle = pin.selected ? '#f5ba66' : cluster ? '#21394d' : entries[0].category.color;
      ctx.strokeStyle = pin.selected ? '#21394d' : '#fffaf0';
      ctx.lineWidth = pin.selected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(x, y, cluster || order >= 0 ? 12 : pin.selected ? 9 : 7, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      if (cluster || order >= 0) {
        ctx.fillStyle = pin.selected ? '#172f43' : '#fffaf0';
        ctx.fillText(cluster ? entries.length : order + 1, x, y);
      }
    }
    const power = 10 ** Math.floor(Math.log10(85 / view.k));
    const distance = [5, 2, 1].map(n => n * power).find(n => n * view.k <= 85) ?? power;
    scale.textContent = distanceText(distance);
    scale.style.width = `${distance * view.k}px`;
  }

  function queueDraw() {
    if (frame === undefined) frame = requestAnimationFrame(draw);
  }

  function updateFilters(overview) {
    filtered = searchTouristEntries(entries, search.value, category.value);
    const query=normalize(search.value.trim());
    const match=query && filtered.find(entry=>normalize(entry.point.name).startsWith(query));
    if(match) selected=match;
    else if (!filtered.includes(selected)) selected = filtered[0];
    makeList();
    fit(overview ?? (filtered.length ? filtered : entries));
  }

  function hitAt(x, y) {
    return pins.findLast(pin => Math.hypot(pin.x - x, pin.y - y) <= 15);
  }

  canvas.onpointerdown = event => {
    if (event.button !== 0 || drag) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
  };
  canvas.onpointermove = event => {
    if (!drag) {
      const bounds = canvas.getBoundingClientRect();
      const hit = hitAt(event.clientX - bounds.left, event.clientY - bounds.top);
      canvas.title = hit?.entries.length > 1 ? `${hit.entries.length} balizas` : hit?.entries[0].point.name ?? '';
      return;
    }
    if (drag.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
    drag.moved = true;
    canvas.classList.add('tm-panning');
    pan(event.clientX - drag.x, event.clientY - drag.y);
    Object.assign(drag, { x: event.clientX, y: event.clientY });
  };
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const clicked = !drag.moved && event.type === 'pointerup';
    drag = null;
    canvas.classList.remove('tm-panning');
    if (!clicked) return;
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (onMapClick?.({ x, y, view, width, height, toScreen: (x, z) => toScreen(view, width, height, x, z) })) return;
    const hit = hitAt(x, y);
    if (!hit) return;
    if (hit.entries.length === 1 || view.k >= ZOOM.max) {
      const index = hit.entries.indexOf(selected);
      select(hit.entries[(index + 1) % hit.entries.length], false);
    } else {
      const nearby = frameEntries(hit.entries);
      framing = null;
      view = { ...nearby, k: Math.min(ZOOM.max, Math.max(view.k * 1.7, nearby.k)) };
      queueDraw();
    }
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = endDrag;
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    const bounds = canvas.getBoundingClientRect();
    changeZoom(event.deltaY < 0 ? 1.2 : 1 / 1.2, event.clientX - bounds.left, event.clientY - bounds.top);
  }, { passive: false });
  canvas.onkeydown = event => {
    const moves = { ArrowLeft: [55, 0], ArrowRight: [-55, 0], ArrowUp: [0, 55], ArrowDown: [0, -55] };
    if (moves[event.key]) pan(...moves[event.key]);
    else if (event.key === '+' || event.key === '=') changeZoom(1.6);
    else if (event.key === '-') changeZoom(0.625);
    else return;
    event.preventDefault();
  };

  closeButton.onclick = close;
  dialog.onclick = event => {
    if (event.target === dialog) close();
  };
  go.onclick = () => {
    const point = selected?.point;
    if (!point) return;
    close();
    travel(point);
  };
  routeAdd.onclick = () => {
    if (!selected) return;
    routes.toggle(selected.point.id);
    routePanel.open = true;
    paintRoute();
    queueDraw();
  };
  routeClear.onclick = () => {
    routes.clearDraft();
    paintRoute();
    queueDraw();
    routePanel.querySelector('summary').focus();
  };
  routeStart.onclick = async () => {
    if (planning) return;
    const version = openVersion;
    planning = routeStart.disabled = routeClear.disabled = routeAdd.disabled = true;
    routeStart.textContent = 'Calculando…';
    try {
      await routes.startDraft([...pointsById.values()], () => {
        if (!dialog.open || version !== openVersion) return false;
        close();
        return true;
      });
    } finally {
      planning = routeAdd.disabled = false;
      routeStart.textContent = 'Iniciar GPS';
      paintRoute();
    }
  };
  changeMode.onclick = () => showPlanner(!showPlan);
  planProfile.onchange = planMinutes.onchange = paintPlan;
  planStart.onclick = () => {
    if (!itinerary || onPlanStart?.(itinerary) === false) return;
    const { profile, minutes, stops } = itinerary;
    close();
    routes.startPreset({
      name: `${profile.label} · ${minutes} min`,
      stops: stops.map(point => ({ point, mode: profile.mode, narration: true })),
    });
  };
  discoveryButton.onclick = () => {
    showDiscoveries = !showDiscoveries;
    discoveryButton.setAttribute('aria-pressed', String(showDiscoveries));
    get('#tm-map-help').textContent=showDiscoveries
      ? 'Verde · calles exploradas. Gris · tramos pendientes. Porcentaje estimado por longitud.'
      : 'Arrastra o usa las flechas para mover el mapa. Pulsa un número para acercarte a ese grupo de balizas.';
    queueDraw();
  };
  search.oninput = category.onchange = () => updateFilters();
  get('.tm-overview').onclick = () => fit(showPlan ? [{ point: routeOrigin() }, ...filtered] : filtered.length ? filtered : entries);
  cityButton.onclick = () => fit(city);
  carButton.onclick = () => {
    framing = null;
    view = { x: car.x, z: car.z, k: Math.max(view.k, Math.min(width, height) / 380) };
    queueDraw();
  };
  for (const button of dialog.querySelectorAll('[data-zoom]')) button.onclick = () => changeZoom(Number(button.dataset.zoom));
  const resize = new ResizeObserver(queueDraw);
  resize.observe(canvas);

  return {
    open(plan = false) {
      if (dialog.open) {
        showPlanner(plan);
        return;
      }
      dialog.showModal();
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      showPlanner(plan);
      if (showPlan) planProfile.focus();
      else closeButton.focus();
      showSelectedRow();
    },
    close,
    refresh: queueDraw,
    get visible() { return dialog.open; },
  };
}
