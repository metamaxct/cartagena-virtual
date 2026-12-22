const STORAGE_KEY = 'cartagena-desafios-v1';
const ARRIVAL_RADIUS = 24;
const PHOTO_RADIUS = 85;
const ROUTE_OWNER = Symbol('missionRoute');

const MISSIONS = [
  {
    id: 'reparto', type: 'Reparto', title: 'Un encargo por el puerto',
    description: 'Recoge el paquete junto al Arsenal y termina el reparto a pie por el muelle.',
    stops: ['industria1', 'industria2', 'memoria3'],
    actions: ['Recoge el paquete en la baliza.', 'Entrega la primera copia en la baliza.', 'Entrega el paquete en la última baliza.'],
  },
  {
    id: 'tesoro', type: 'Búsqueda del tesoro', title: 'El tesoro de las procesiones',
    description: 'Sigue tres pistas por el casco histórico. El último tramo se hace a pie.',
    stops: ['pasion1', 'pasion2', 'pasion3'],
    actions: [
      'Busca la iglesia de la que salen los tronos de Semana Santa.',
      'Sigue el rastro de la madrugada marraja hacia el extremo este del casco antiguo.',
      'Busca en el entorno del Palacio Consistorial la última pista, entre los blancos de Pascua.',
    ],
  },
  {
    id: 'fotos', type: 'Recorrido fotográfico', title: 'Postales de Cartagena',
    description: 'Encuadra tres lugares del puerto y fotografía cada uno en el orden del recorrido.',
    stops: ['museonaval', 'cavite', 'arqua'],
  },
];

// trials: las pruebas contra el reloj de pruebas.js, que se listan en el mismo diálogo.
export function createChallenges({ car, guide, nav, onStart, trials, doc = globalThis.document }) {
  const places = new Map(guide.places.map(place => [place.id, place]));
  const missions = MISSIONS.map(mission => ({ ...mission, places: mission.stops.map(id => places.get(id)) }))
    .filter(mission => mission.places.every(place => Number.isFinite(place?.x) && Number.isFinite(place?.z)));
  const known = id => missions.find(mission => mission.id === id);
  let saved;
  try { saved = JSON.parse(globalThis.localStorage.getItem(STORAGE_KEY)); } catch {}
  const savedCompleted = Array.isArray(saved) ? saved : saved?.completed;
  const completed = new Set(Array.isArray(savedCompleted) ? savedCompleted.filter(known) : []);
  let mission = known(saved?.active?.id);
  let checkpoint = saved?.active?.checkpoint;
  if (!Number.isInteger(checkpoint) || checkpoint < 0 || !mission?.places[checkpoint]) {
    mission = null;
    checkpoint = 0;
  }
  let running = false;
  let message = '';
  let messageUntil = 0;
  let dialog;
  let hud;
  let routedSpec;

  function persist() {
    const active = mission ? { id: mission.id, checkpoint } : null;
    try { globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed: [...completed], active })); } catch {}
  }

  function node(parent, tag, className, content) {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (content) el.textContent = content;
    parent.append(el);
    return el;
  }

  function button(parent, className, label, action) {
    const el = node(parent, 'button', className, label);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }

  function progress(parent, value, max, label) {
    const el = node(parent, 'progress', 'challenge-progress');
    el.value = value;
    el.max = max;
    el.setAttribute('aria-label', label);
    return el;
  }

  function close() {
    if (dialog?.open) dialog.close();
  }

  function open() {
    if (dialog?.open) return;
    dialog ??= node(doc.body, 'dialog', 'challenge-dialog');
    dialog.setAttribute('aria-labelledby', 'challenge-title');
    renderDialog();
    dialog.showModal();
  }

  function renderDialog() {
    dialog.replaceChildren();
    const head = node(dialog, 'header', 'challenge-header');
    const title = node(head, 'h1', '', 'Misiones y desafíos');
    title.id = 'challenge-title';
    const dismiss = button(head, 'challenge-close', '×', close);
    dismiss.setAttribute('aria-label', 'Cerrar misiones');
    const count = missions.filter(item => completed.has(item.id)).length;
    node(head, 'p', 'challenge-summary', `${count} de ${missions.length} misiones completadas`);
    if (message) node(dialog, 'p', 'challenge-result', message).setAttribute('role', 'status');
    if (!missions.length) node(dialog, 'p', 'challenge-summary', 'Las misiones no están disponibles en este mapa.');
    const cards = node(dialog, 'div', 'challenge-cards');
    for (const item of missions) {
      const current = item === mission;
      const done = completed.has(item.id);
      const card = node(cards, 'article', 'challenge-card');
      card.dataset.mission = item.id;
      const header = node(card, 'div', 'challenge-card-header');
      node(header, 'p', 'challenge-type', item.type);
      if (current || done) node(header, 'span', 'challenge-status', current ? 'En curso' : 'Completada');
      node(card, 'h2', '', item.title);
      node(card, 'p', 'challenge-description', item.description);
      const total = item.places.length;
      const value = current ? checkpoint : done ? total : 0;
      progress(card, value, total, `Paradas completadas en ${item.title}`);
      node(card, 'p', 'challenge-count', `${value} de ${total} paradas`);
      if (current) renderChecklist(card);
      const actions = node(card, 'div', 'challenge-actions');
      const start = button(actions, 'challenge-start', current ? 'Continuar' : done ? 'Repetir' : 'Empezar', () => begin(item));
      start.disabled = Boolean(mission && !current);
      if (current) button(actions, 'challenge-cancel', 'Cancelar misión', cancel);
    }
    if (!trials) return;
    node(dialog, 'h2', 'challenge-section', 'Pruebas contra el reloj');
    const list = node(dialog, 'div', 'challenge-cards');
    for (const item of trials.cards()) {
      const card = node(list, 'article', 'challenge-card');
      card.dataset.trial = item.id;
      card.dataset.kind = item.kind;
      const header = node(card, 'div', 'challenge-card-header');
      node(header, 'p', 'challenge-type', item.type);
      if (item.best) node(header, 'span', 'challenge-status', 'Superada');
      node(card, 'h2', '', item.title);
      node(card, 'p', 'challenge-description', item.description);
      if (item.best) node(card, 'p', 'challenge-count', item.best);
      const actions = node(card, 'div', 'challenge-actions');
      button(actions, 'challenge-start', item.best ? 'Repetir' : 'Empezar', () => { close(); trials.begin(item.id); });
    }
  }

  function renderChecklist(card) {
    const list = node(card, 'ol', 'challenge-checklist');
    mission.places.forEach((place, i) => {
      const label = mission.id === 'tesoro' && i >= checkpoint ? `Pista ${i + 1}` : place.name;
      const li = node(list, 'li', i < checkpoint ? 'challenge-checked' : '', label);
      if (i === checkpoint) li.setAttribute('aria-current', 'step');
    });
    node(card, 'p', 'challenge-description', instruction());
  }

  function clearMissionRoute() {
    if (nav.destination?.[ROUTE_OWNER]) nav.cancel();
  }

  function navigate() {
    clearMissionRoute();
    const target = mission.places[checkpoint];
    const name = mission.id === 'tesoro' ? `Pista ${checkpoint + 1}` : target.name;
    routedSpec = car.spec;
    nav.go({ ...target, name, [ROUTE_OWNER]: true }, car);
  }

  function begin(item) {
    if (mission && item !== mission) return;
    mission = item;
    running = true;
    message = '';
    persist();
    close();
    onStart?.();
    guide.cancel?.();
    navigate();
    refreshHud();
  }

  function cancel() {
    clearMissionRoute();
    running = false;
    mission = null;
    checkpoint = 0;
    message = '';
    persist();
    refreshHud();
    renderDialog();
    dialog.querySelector('.challenge-start')?.focus();
  }

  function advance() {
    checkpoint++;
    if (checkpoint === mission.places.length) {
      completed.add(mission.id);
      message = `Misión completada · ${mission.title}`;
      messageUntil = Date.now() + 7000;
      clearMissionRoute();
      running = false;
      mission = null;
      checkpoint = 0;
    } else {
      navigate();
    }
    persist();
    refreshHud();
  }

  function instruction(distance = Infinity) {
    if (mission.id === 'fotos') {
      return distance <= PHOTO_RADIUS ? 'Abre Fotografía libre y encuadra el lugar.' : 'Acércate para fotografiar el lugar.';
    }
    return mission.actions[checkpoint];
  }

  function makeHud() {
    const root = node(doc.body, 'aside', 'challenge-hud');
    root.setAttribute('aria-label', 'Seguimiento de la misión');
    const main = node(root, 'div', 'challenge-hud-main');
    const arrow = node(main, 'span', 'challenge-arrow', '↑');
    arrow.setAttribute('aria-hidden', 'true');
    const labels = node(main, 'div', 'challenge-hud-labels');
    const step = node(labels, 'p', 'challenge-hud-step');
    const target = node(labels, 'p', 'challenge-hud-target');
    target.setAttribute('aria-live', 'polite');
    const text = node(root, 'p', 'challenge-hud-instruction');
    const bar = progress(root, 0, 1, 'Paradas completadas');
    button(root, 'challenge-hud-open', 'Ver misión', open);
    return { root, arrow, step, target, text, bar };
  }

  function setText(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }

  function refreshHud() {
    if (!running && !(message && Date.now() < messageUntil)) {
      if (hud) hud.root.hidden = true;
      return;
    }
    hud ??= makeHud();
    hud.root.hidden = false;
    hud.root.classList.toggle('challenge-hud-complete', !running);
    if (!running) {
      setText(hud.step, 'Misiones y desafíos');
      setText(hud.target, message);
      return;
    }
    const target = mission.places[checkpoint];
    const [x, z] = mission.id === 'fotos' && target.centre ? target.centre : [target.x, target.z];
    const dx = x - car.x;
    const dz = z - car.z;
    const distance = Math.hypot(dx, dz);
    const angle = (car.heading ?? 0) - Math.atan2(dx, dz);
    hud.arrow.style.transform = `rotate(${angle.toFixed(3)}rad)`;
    const remaining = distance < 1000 ? `${Math.round(distance)} m` : `${(distance / 1000).toFixed(1).replace('.', ',')} km`;
    setText(hud.step, `${mission.type} · ${checkpoint + 1}/${mission.places.length} · ${remaining}`);
    setText(hud.target, mission.id === 'tesoro' ? `Pista ${checkpoint + 1}` : target.name);
    setText(hud.text, instruction(distance));
    hud.bar.max = mission.places.length;
    hud.bar.value = checkpoint;
  }

  function update() {
    if (dialog?.open) return;
    if (running && routedSpec !== car.spec) {
      routedSpec = car.spec;
      if (!nav.destination || nav.destination[ROUTE_OWNER]) navigate();
    }
    if (running && mission.id !== 'fotos' && !car.air) {
      const target = mission.places[checkpoint];
      if (Math.hypot(target.x - car.x, target.z - car.z) <= ARRIVAL_RADIUS) {
        advance();
        return;
      }
    }
    refreshHud();
  }

  function photo(ids) {
    if (!running || mission.id !== 'fotos' || dialog?.open || !Array.isArray(ids)) return;
    if (ids.includes(mission.places[checkpoint].id)) advance();
  }

  function pause() {
    clearMissionRoute();
    running=false;
    message='';
    refreshHud();
  }

  return { open, update, photo, close, pause, get visible() { return Boolean(dialog?.open); } };
}
