// Pruebas contra el reloj: eslalon en lancha, aros con el dron, carreras de coches y las dos de bicicleta.
// El recorrido y las reglas están en pruebas-recorrido.js y los trazados en pruebas-datos.js; aquí, el juego y lo que se ve.
import {approach,marineScene} from './salvamento.js';
import * as THREE from '../vendor/three.module.js';
import { TRIALS } from './pruebas-datos.js';
import { buildCourse, createPedals, createRivals, crossGate, progress, skippedGate, smoothPoint, speedProfile, steerAlong } from './pruebas-recorrido.js';
import { buildChevrons, chevronRange } from './navigation.js';
import { HIDDEN, carGeometry, fleet, instances, mergeParts, overlap } from './traffic.js';
import { carPaint } from './coches-trafico.js';

const KEY = 'cartagena-pruebas-v1';
const COUNTDOWN = 3, PENALTY = 5;
const NEUTRAL = { throttle: 0, steer: 0, handbrake: false, rise: 0, fall: 0 };
const PACE = {
  coche: { top: 24, accel: 6, half: [0.95, 2.2], pace: [0.84, 0.91, 0.98] },
  bici: { top: 9.5, accel: 2.2, half: [0.35, 0.95], pace: [0.76, 0.84, 0.92] },
};
const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0').replace('.', ',')}`;
const RED = '#e0322b', GREEN = '#1f9d55', NEXT = '#ffc531', LATER = '#8fd8ff';

// Boya de castillete: flotador, cuerpo y marca de tope (cilindro la roja, cono la verde).
function buoyGeometry(colour, red) {
  const cyl = (a, b, h, y, n = 12) => new THREE.CylinderGeometry(a, b, h, n).translate(0, y, 0);
  return mergeParts([[cyl(1.15, 0.95, 0.9, 0.15, 14), colour], [cyl(1.0, 1.0, 0.12, 0.62, 14), '#f2f2ee'], [cyl(0.32, 0.72, 1.9, 1.6), colour],
    [red ? cyl(0.42, 0.42, 0.7, 2.95) : new THREE.ConeGeometry(0.5, 0.85, 12).translate(0, 3, 0), colour]]);
}

export function createTrials({ world, graph, car, sea, traffic, sound, lamps, moveTo, current, busy, setWeather, setHour, prepare = (m) => m, vehicleModel, onStart, onEnd, doc = globalThis.document }) {
  const group = new THREE.Group();
  group.name = 'pruebas';
  let records = {};
  try { records = JSON.parse(globalThis.localStorage.getItem(KEY)) ?? {}; } catch { /* sin almacenamiento */ }
  const courses = new Map();
  let run = null; // prueba en curso
  let last = null; // la última, para repetirla desde el resultado
  let view = null, hud = null, hidden = 0;

  const courseFor = (trial) => {
    if (!courses.has(trial.id)) courses.set(trial.id, buildCourse(world, graph, trial));
    return courses.get(trial.id);
  };

  // ---------- lo que se ve ----------

  const glow = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, fog: false });
  function buildView(course) {
    const { trial, gates, route } = course, root = new THREE.Group(), n = gates.length;
    const add = (mesh) => { mesh.frustumCulled = false; root.add(mesh); return mesh; };
    const v = { root, buoys: null, rings: null, posts: null, rivals: [], ribbon: null };
    if (trial.kind === 'mar') {
      v.mission=marineScene(course);
      root.add(v.mission.root);
    } else if (trial.kind === 'boyas') {
      v.buoys = [add(instances(buoyGeometry(RED, true), n)), add(instances(buoyGeometry(GREEN, false), n))];
      // Haz sobre las dos boyas de la puerta que toca.
      v.beams = [RED, GREEN].map((c) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 26, 10, 1, true).translate(0, 16, 0), glow(c, 0.5))));
    } else if (trial.kind === 'aros') {
      v.rings = gates.map((g) => {
        const ring = add(new THREE.Mesh(new THREE.TorusGeometry(g.half + 0.35, 0.35, 10, 44), new THREE.MeshBasicMaterial({ color: LATER, fog: false })));
        ring.position.set(g.x, g.y, g.z);
        ring.rotation.y = g.dir;
        return ring;
      });
    } else if (trial.kind === 'balizas') {
      v.beacon = add(new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 90, 24, 1, true).translate(0, 45, 0), glow(NEXT, 0.4)));
    } else {
      // Pórtico: dos postes y una banda. Sólo se ven el que toca y el siguiente.
      const box = (w, h, d, x, y) => new THREE.BoxGeometry(w, h, d).translate(x, y, 0);
      const checks = Array.from({ length: 20 }, (_, i) => [box(0.05, 0.4, 0.14, i * 0.05 - 0.475, 5.35 + (i % 2) * 0.4), '#10151a']);
      const band = mergeParts([[box(1, 0.8, 0.12, 0, 5.55), '#ffffff'], ...checks]);
      v.arches = [0, 1].map((k) => {
        const arch = new THREE.Group();
        const paint = new THREE.MeshBasicMaterial({ color: k ? LATER : NEXT, fog: false });
        const posts = [-1, 1].map((s) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 6, 10).translate(0, 3, 0), paint); p.userData.side = s; return p; });
        const top = new THREE.Mesh(band, new THREE.MeshBasicMaterial({ vertexColors: true, color: k ? LATER : NEXT, fog: false }));
        arch.userData = { posts, top };
        arch.add(...posts, top);
        for (const mesh of arch.children) mesh.frustumCulled = false;
        root.add(arch);
        return arch;
      });
    }
    if (route) {
      v.chevrons = buildChevrons(world, route);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(v.chevrons.positions, 3));
      geometry.setIndex(new THREE.BufferAttribute(v.chevrons.index, 1));
      v.ribbon = add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: NEXT, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
      v.ribbon.renderOrder = 6;
    }
    if (trial.rivals === 'coche') {
      v.fleet = fleet(carGeometry, 3);
      carPaint(v.fleet.material, lamps);
      ['#d4262c', '#1d5fb8', '#f0b51c'].forEach((c, i) => v.fleet.setColorAt(i, new THREE.Color(c)));
      for (const mesh of v.fleet.meshes) { mesh.castShadow = true; root.add(mesh); }
    } else if (trial.rivals === 'bici') {
      v.rivals = ['#c8372d', '#2e62b5', '#e08a1e'].map((jersey) => {
        const m = vehicleModel('bici');
        // El maillot verde es el del jugador: los rivales llevan otro.
        m.traverse((o) => {
          const c = o.material?.color;
          if (c && c.g > c.r * 1.6 && c.g > c.b * 1.3) { o.material = o.material.clone(); o.material.color.set(jersey); }
        });
        root.add(m);
        return m;
      });
    }
    prepare(root);
    group.add(root);
    return v;
  }
  function dropView() {
    if (!view) return;
    group.remove(view.root);
    view.root.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) m?.dispose(); });
    view = null;
  }

  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';
  function draw(dt, time) {
    if (!run || !view) return;
    const { gates } = run.course, next = run.next;
    view.mission?.draw(run,sea,time,car);
    if (view.buoys) {
      gates.forEach((g, i) => {
        // De cara a la puerta, la roja a babor (izquierda) y la verde a estribor.
        for (const [k, s] of [[0, 1], [1, -1]]) {
          const x = g.x + Math.cos(g.dir) * s * (g.half + 1.2), z = g.z - Math.sin(g.dir) * s * (g.half + 1.2), y = sea.heightAt(x, z);
          dummy.position.set(x, y, z);
          dummy.rotation.set((sea.heightAt(x, z + 1.5) - y) * -0.5, 0, (sea.heightAt(x + 1.5, z) - y) * 0.5);
          dummy.scale.setScalar(i < next ? 0.7 : 1);
          dummy.updateMatrix();
          view.buoys[k].setMatrixAt(i, dummy.matrix);
          if (i === next) view.beams[k].position.set(x, y, z);
        }
      });
      for (const mesh of view.buoys) mesh.instanceMatrix.needsUpdate = true;
      for (const beam of view.beams) beam.visible = next < gates.length;
    }
    view.rings?.forEach((ring, i) => {
      ring.visible = i >= next;
      ring.material.color.set(i === next ? NEXT : LATER);
      ring.scale.setScalar(i === next ? 1 + 0.025 * Math.sin(time * 6) : 1);
    });
    if (view.beacon) {
      const g = gates[next];
      view.beacon.visible = Boolean(g);
      if (g) view.beacon.position.set(g.x, g.y, g.z);
    }
    view.arches?.forEach((arch, k) => {
      const g = gates[next + k];
      arch.visible = Boolean(g);
      if (!g) return;
      arch.position.set(g.x, g.y, g.z);
      arch.rotation.y = g.dir;
      for (const post of arch.userData.posts) post.position.x = post.userData.side * g.half;
      arch.userData.top.scale.x = g.half * 2;
    });
    if (view.ribbon) {
      const { first, count } = chevronRange(view.chevrons.marks, run.s + 5, Math.min(run.course.route.distance, run.s + 190));
      view.ribbon.geometry.setDrawRange(first * 12, count * 12);
    }
    run.rivals?.list.forEach((r, i) => {
      if (view.fleet) {
        dummy.position.set(r.x, r.y + 0.22, r.z);
        dummy.rotation.set(-r.pitch, r.heading, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        view.fleet.setMatrixAt(i, r.active ? dummy.matrix : HIDDEN);
        view.fleet.rollBy(i, r.moved / 0.32);
      } else {
        const m = view.rivals[i];
        m.visible = r.active;
        m.position.set(r.x, r.y + 0.22, r.z);
        m.rotation.set(-r.pitch, r.heading, 0);
        m.animate?.(dt, r.v);
      }
      r.moved = 0;
    });
    view.fleet?.flush();
  }

  // ---------- marcador ----------

  const node = (parent, tag, className, text) => {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };
  const button = (parent, className, text, action) => {
    const el = node(parent, 'button', className, text);
    el.type = 'button';
    el.addEventListener('click', () => { el.blur?.(); action(); });
    return el;
  };
  const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  function makeHud() {
    const root = node(doc.body, 'aside', 'trial-hud');
    root.setAttribute('aria-label', 'Marcador de la prueba');
    const main = node(root, 'div', 'trial-main');
    const arrow = node(main, 'span', 'trial-arrow', '↑');
    arrow.setAttribute('aria-hidden', 'true');
    const labels = node(main, 'div');
    const title = node(labels, 'p', 'trial-title'), time = node(labels, 'p', 'trial-time'), gate = node(labels, 'p', 'trial-gate');
    const stamina = node(root, 'div', 'trial-stamina'), fill = node(stamina, 'span');
    stamina.setAttribute('aria-label', 'Fuerzas');
    const note = node(root, 'p', 'trial-note');
    note.setAttribute('role', 'status');
    const actions = node(root, 'div', 'trial-actions');
    button(actions, 'trial-retry', 'Repetir', retry);
    const leave = button(actions, 'trial-leave', 'Abandonar', stop);
    const count = node(doc.body, 'div', 'trial-count');
    count.setAttribute('aria-live', 'assertive');
    const pedals = node(doc.body, 'div', 'trial-pedals');
    for (const [side, text, name] of [[-1, 'Q', 'Pedal izquierdo'], [1, 'E', 'Pedal derecho']]) {
      const el = node(pedals, 'button', side < 0 ? 'left' : 'right', text);
      el.type = 'button';
      el.setAttribute('aria-label', name);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); press(side); });
    }
    return { root, arrow, title, time, gate, stamina, fill, note, leave, count, pedals };
  }
  function say(text, seconds = 2.5) { if (run) { run.note = text; run.noteUntil = run.clock + seconds; } }

  function refresh() {
    if (!run) {
      if (hud) { hud.root.hidden = hud.count.hidden = hud.pedals.hidden = true; }
      doc.body.classList?.toggle('trial-running', false);
      doc.body.classList?.toggle('trial-pedalling', false);
      return;
    }
    hud ??= makeHud();
    const { trial, gates } = run.course, over = run.state === 'fin';
    hud.root.hidden = false;
    hud.pedals.hidden = trial.kind !== 'pedales' || over;
    doc.body.classList?.toggle('trial-running', true);
    doc.body.classList?.toggle('trial-pedalling', !hud.pedals.hidden);
    set(hud.title, trial.title);
    set(hud.time, trial.kind === 'balizas' && !over ? `Quedan ${Math.max(0, run.left).toFixed(1).replace('.', ',')} s` : clock(run.time + run.penalty));
    const names = { mar:'Objetivo', boyas: 'Puerta', aros: 'Aro', balizas: 'Baliza' };
    const parts = [`${names[trial.kind] ?? 'Control'} ${Math.min(run.next + 1, gates.length)}/${gates.length}`];
    if (run.rivals) parts.unshift(`${run.place}.º de ${run.rivals.list.length + 1}`);
    if (run.penalty) parts.push(`+${run.penalty} s`);
    set(hud.gate, over ? run.result : parts.join(' · '));
    set(hud.leave, over ? 'Cerrar' : 'Abandonar');
    hud.arrow.hidden = over || trial.id==='sonar';
    const target = run.course.route && run.course.trial.kind !== 'balizas' ? smoothPoint(run.course.route, run.s + 28) : gates[run.next];
    if (target) hud.arrow.style.transform = `rotate(${(car.heading - Math.atan2(target.x - car.x, target.z - car.z)).toFixed(2)}rad)`;
    hud.stamina.hidden = trial.kind !== 'pedales' || over;
    if (run.pedals) {
      const { stamina, spent, last: side } = run.pedals.state;
      hud.fill.style.width = `${Math.round(stamina * 100)}%`;
      hud.stamina.dataset.state = spent ? 'agotado' : stamina < 0.35 ? 'bajo' : 'bien';
      hud.pedals.dataset.next = side === -1 ? 'right' : side === 1 ? 'left' : 'both';
    }
    const help = run.message || (trial.kind === 'pedales' && run.time < 6 ? 'Alterna los dos pedales (Q y E, LB y RB). Si te pasas de ritmo, te agotas.' : '');
    set(hud.note, over ? run.detail : run.clock < run.noteUntil ? run.note : help);
    const counting = run.state === 'salida' ? String(Math.ceil(COUNTDOWN - run.clock)) : run.state === 'corre' && run.time < 0.8 ? '¡Ya!' : '';
    hud.count.hidden = !counting;
    set(hud.count, counting);
  }

  // ---------- la prueba ----------

  function place(at) {
    hidden = 2; // el salto de posición no cuenta como abandono
    moveTo({ ...at }, run.vehicle);
    run.spec = car.spec;
    run.from = { x: car.x, z: car.z, y: car.air?.y };
  }

  function begin(id) {
    const trial = TRIALS.find((t) => t.id === id), course = trial && courseFor(trial);
    if (!course) return false;
    stop();
    onStart?.();
    const vehicle = trial.vehicles?.includes(current()) ? current() : trial.vehicle;
    run = { course, vehicle, state: 'salida', clock: 0, time: 0, penalty: 0, missed: 0, next: 0, s: course.start.s ?? 0, side: 0, place: 1, beeps: 0, note: '', noteUntil: 0, left: 0 };
    last = id;
    if(trial.night && setHour)run.previousHour=setHour(22);
    if (trial.weather) run.weather = setWeather(trial.weather);
    if (trial.rivals) {
      run.rivals = createRivals(world, course, 3, PACE[trial.rivals]);
      run.place = 4;
      traffic.setRace(run.rivals.list);
    }
    if (trial.kind === 'pedales') {
      run.pedals = createPedals();
      run.profile = speedProfile(course.route, { top: 12, lateral: 5 });
    }
    if (trial.kind === 'balizas') run.left = 14 + allowance(course, 0);
    dropView();
    view = buildView(course);
    place(course.start);
    draw(0, 0);
    refresh();
    return true;
  }
  // Tiempo que da cada baliza: a ritmo de paseo alegre, con un pequeño margen.
  const allowance = ({ gates, start }, k) => (gates[k].s - (k ? gates[k - 1].s : start.s)) / 6.6 + 3;

  function stop() {
    if (!run) return;
    const old = run;
    run = null;
    if (old.rivals) traffic.setRace(null);
    if(old.previousHour!==undefined)setHour(old.previousHour);
    if (old.weather !== undefined) setWeather(old.weather);
    dropView();
    refresh();
    onEnd?.();
  }
  function retry() { if (last) begin(last); }

  function finish(done) {
    const { trial } = run.course, total = run.time + run.penalty, best = records[trial.id];
    run.state = 'fin';
    run.over = run.clock;
    if (!done) {
      run.result = 'Se acabó el tiempo';
      run.detail = `Has llegado a ${run.next} de ${run.course.gates.length} balizas.`;
    } else {
      const record = !best || total < best.time;
      const place = run.rivals ? run.place : undefined;
      records[trial.id] = { time: record ? total : best.time, ...(place && { place: Math.min(place, best?.place ?? 9) }) };
      try { globalThis.localStorage.setItem(KEY, JSON.stringify(records)); } catch { /* sin almacenamiento */ }
      run.result = place ? `${place}.º de 4${place === 1 ? ' · ¡Victoria!' : ''}` : '¡Completada!';
      const missed = run.missed ? `${run.missed} ${run.missed === 1 ? 'fallo' : 'fallos'} (+${run.penalty} s). ` : '';
      run.detail = missed + (record ? (best ? `Nuevo récord; antes, ${clock(best.time)}.` : 'Primera marca guardada.') : `Tu récord: ${clock(best.time)}.`);
    }
    sound.beep?.(true);
    refresh();
  }

  // Lo que de verdad le llega al vehículo.
  function drive(input, dt) {
    if (!run) return input;
    if (run.state === 'salida') return { ...input, ...NEUTRAL };
    if (!run.pedals) return input;
    if (run.state === 'fin') return { ...input, ...NEUTRAL, throttle: car.speed > 0.5 ? -0.5 : 0 };
    const { route } = run.course;
    const pull = run.pedals.update(dt), want = Math.min(pull, run.profile(run.s + car.speed * 0.4));
    // Por la izquierda de los rivales, que van por la derecha.
    const ahead = run.rivals.list.find((r) => r.s > run.s && r.s - run.s < 9 && Math.abs(r.side - run.side) < 1);
    run.lane = ahead ? ahead.side + (ahead.side > 0 ? -1.5 : 1.5) : run.lane ?? run.side;
    return { ...input, handbrake: false, throttle: Math.max(car.speed > want + 1.5 ? -0.6 : 0, Math.min(1, (want - car.speed) * 1.2)), steer: steerAlong(route, car, run.s, run.lane) };
  }

  // Después de mover el vehículo.
  function step(dt) {
    if (!run) return;
    run.clock += dt;
    const { course } = run, { trial, gates, route } = course;
    const to = { x: car.x, z: car.z, y: car.air?.y }, from = run.from;
    run.from = to;
    if (hidden) hidden--;
    else if (busy() || car.spec !== run.spec || Math.hypot(to.x - from.x, to.z - from.z) > 25) { stop(); return; }
    // El resultado se cierra solo: ni calles cortadas ni temporal para siempre.
    if (run.state === 'fin' && run.clock - run.over > 25) { stop(); return; }
    if (run.state === 'salida') {
      const beat = Math.floor(run.clock) + 1;
      if (beat > run.beeps && beat <= COUNTDOWN) { run.beeps = beat; sound.beep?.(); }
      if (run.clock >= COUNTDOWN) { run.state = 'corre'; sound.beep?.(true); }
    } else if (run.state === 'corre') {
      run.time += dt;
      if (route) {
        const at = progress(route, car.x, car.z, run.s);
        // Fuera del trazado no se avanza: atajar no sirve, hay que volver a la calle.
        if (at.d < 30) Object.assign(run, { s: at.s, side: at.side });
      }
      if(trial.id==='sonar' && run.time>=(run.ping??0)){
        const g=gates[run.next];
        run.ping=run.time+Math.min(1.8,.22+Math.hypot(car.x-g.x,car.z-g.z)/160);
        sound.beep?.();
      }
      const hit = trial.kind==='mar' ? approach(run,car,dt) : crossGate(trial.kind, gates[run.next], from, to)
        ?? (route && trial.kind !== 'balizas' && skippedGate(route, gates[run.next], run.s) ? 'fuera' : null);
      if (hit) {
        run.next++;
        if(trial.kind==='mar'){
          say('✓ '+gates[run.next-1].task+' · Objetivo logrado',1);
        }
        if (hit === 'fuera') {
          run.missed++;
          run.penalty += PENALTY;
          say(`${{ boyas: 'Puerta fallada', aros: 'Aro fallado' }[trial.kind] ?? 'Control fallado'}: +${PENALTY} s`);
        } else sound.beep?.();
        if (trial.kind === 'balizas' && run.next < gates.length) run.left += allowance(course, run.next);
      }
      if (trial.kind === 'balizas') run.left -= dt;
      if (run.rivals) run.place = 1 + run.rivals.list.filter((r) => r.s > run.s).length;
      if (run.next === gates.length) finish(true);
      else if (trial.kind === 'balizas' && run.left <= 0) finish(false);
    }
    run?.rivals?.update(dt, { s: run.s, side: run.side, v: car.speed }, run.state !== 'salida');
  }

  // R o B: vuelve a la última puerta pasada, sin salir de la prueba.
  function recover() {
    if (!run || run.state === 'fin') return false;
    const { gates, start, route } = run.course;
    const g = gates[run.next - 1], next = gates[run.next];
    if (!g) place(start);
    else if (route) {
      const p = smoothPoint(route, g.s + 2, 1.5);
      run.s = g.s + 2;
      place({ x: p.x, z: p.z, heading: p.heading });
    } else place({ x: g.x, z: g.z, y: g.y, heading: Math.atan2(next.x - g.x, next.z - g.z) });
    return true;
  }

  function press(side) {
    if (!run?.pedals) return false;
    if (run.state === 'corre') run.pedals.press(side);
    return true;
  }

  let frame = 0;
  return {
    group, begin, stop, retry, recover, press, drive, step,
    update(dt) { if (run) { draw(dt, frame += dt); refresh(); } },
    // ¿Hay un rival debajo? (salto del Tesla)
    under(body) { return Boolean(run?.rivals?.list.some((r) => r.active && overlap(r, body))); },
    get active() { return Boolean(run); },
    get running() { return run?.state === 'corre'; },
    get state() { return run; },
    cards: () => TRIALS.map((t) => {
      const best = records[t.id];
      return { ...t, best: best && `Mejor tiempo: ${clock(best.time)}${best.place ? ` · mejor puesto: ${best.place}.º` : ''}` };
    }),
  };
}
