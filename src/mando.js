// Mando táctil: un joystick semitransparente a un lado y cuatro botones al otro.
// El joystick gira y también acelera (arriba) y frena (abajo), así que se conduce sin levantar el dedo.
// Las flechas de siempre siguen en #touch; se elige en Explorar o al empezar. El lado es el mismo ajuste
// que «Intercambiar manos» de Accesibilidad (clase cv-left).
export const FABRICA = { modo: 'joystick', sensibilidad: 100 };
const LLAVE = 'cv-mando', RADIO = 56;

const limita = (v, a, b) => Math.max(a, Math.min(b, v));

export function valida(guardado) {
  const s = Number(guardado?.sensibilidad);
  return { modo: guardado?.modo === 'flechas' ? 'flechas' : 'joystick', sensibilidad: s >= 50 && s <= 150 ? s : FABRICA.sensibilidad };
}

// Más sensible = responde antes. A fondo siempre se llega al tope, sea cual sea la sensibilidad.
export function curva(v, sensibilidad = 100, muerta = 0.1) {
  const t = limita((Math.abs(v) * 1.2 - muerta) / (1 - muerta), 0, 1);
  return t && Math.sign(v) * t ** (1.5 * 100 / sensibilidad);
}

// dx y dy en radios, con y hacia abajo. A lo largo hay más zona muerta: girar no debe frenar sin querer.
export function palanca(dx, dy, sensibilidad) {
  const largo = -curva(dy, 100, 0.38) || 0;
  return { throttle: largo, pitch: largo, steer: -curva(dx, sensibilidad) || 0, handbrake: false, rise: 0, fall: 0 };
}

const TECLA = { gas: 'ArrowUp', freno: 'ArrowDown', mano: 'Space', subir: 'Space', bajar: 'ShiftLeft' };
const NOMBRE = {
  gas: ['▲', 'Gas', 'Acelerar'], freno: ['▼', 'Freno', 'Frenar y marcha atrás'], mano: ['(P)', 'Mano', 'Freno de mano'], subir: ['⇧', 'Subir', 'Subir'],
  bajar: ['⇩', 'Bajar', 'Bajar'], salto: ['⤴', 'Salto', 'Salto con propulsores'], timbre: ['♪', 'Timbre', 'Tocar el timbre'],
  camara: ['⌖', 'Cámara', 'Cambiar la distancia de la cámara'], vista: ['◉', 'Vista', 'Primera o tercera persona'], montar: ['↩', 'Montar', 'Volver al vehículo'],
  avanza: ['▲', 'Andar', 'Andar'], atras: ['▼', 'Atrás', 'Andar hacia atrás'],
};
TECLA.avanza = TECLA.gas; TECLA.atras = TECLA.freno;
// Orden: abajo por fuera (el del pulgar), abajo por dentro, arriba por fuera y arriba por dentro.
export const BOTONES = {
  coche: ['gas', 'freno', 'mano', 'camara'], tuktuk: ['gas', 'freno', 'mano', 'camara'], moto: ['gas', 'freno', 'mano', 'camara'],
  tesla: ['gas', 'freno', 'mano', 'salto'], bici: ['gas', 'freno', 'mano', 'timbre'], lancha: ['gas', 'freno', 'camara', 'vista'],
  dron: ['subir', 'bajar', 'camara', 'vista'], pie: ['avanza', 'atras', 'montar', 'vista'],
};

export function creaMando({ keys, acciones, doc = document, almacen = globalThis.localStorage }) {
  let ajustes = FABRICA;
  try { ajustes = valida(JSON.parse(almacen.getItem(LLAVE))); } catch { /* sin almacenamiento */ }
  const caja = doc.getElementById('mando'), zona = caja.querySelector('.zona'), base = caja.querySelector('.base'), bola = caja.querySelector('.bola');
  const botones = [...caja.querySelectorAll('button')], asistido = () => doc.body.classList.contains('cv-assist');
  let dedo = null, cx = 0, cy = 0, lectura = null, modo = '';
  const pulsados = new Map(); // dedo → botón

  function pinta(dx, dy) { bola.style.transform = `translate(${dx}px, ${dy}px)`; }
  function suelta() {
    dedo = lectura = null; pinta(0, 0);
    base.style.left = base.style.top = ''; caja.classList.remove('activo');
  }
  function mueve(e) {
    const r = zona.getBoundingClientRect();
    let dx = e.clientX - r.left - cx, dy = e.clientY - r.top - cy;
    const d = Math.hypot(dx, dy);
    if (d > RADIO * 1.25) { // la base sigue al pulgar: para corregir basta con volver un poco
      const k = 1 - RADIO * 1.25 / d;
      cx += dx * k; cy += dy * k; dx *= 1 - k; dy *= 1 - k;
    }
    base.style.left = cx + 'px'; base.style.top = cy + 'px';
    const n = Math.hypot(dx, dy), t = n > RADIO ? RADIO / n : 1;
    dx *= t; dy *= t; pinta(dx, dy);
    lectura = palanca(dx / RADIO, dy / RADIO, ajustes.sensibilidad);
  }
  zona.addEventListener('pointerdown', (e) => {
    if (dedo !== null) return;
    e.preventDefault(); zona.setPointerCapture?.(e.pointerId); dedo = e.pointerId;
    const r = zona.getBoundingClientRect(); // nace donde cae el dedo
    cx = limita(e.clientX - r.left, RADIO * 0.7, Math.max(RADIO, r.width - RADIO * 0.7)); cy = limita(e.clientY - r.top, RADIO * 0.7, Math.max(RADIO, r.height - RADIO * 0.9));
    caja.classList.add('activo'); mueve(e);
  });
  zona.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) mueve(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zona.addEventListener(t, (e) => { if (e.pointerId === dedo) suelta(); });

  const teclas = (b) => TECLA[b?.dataset.hace];
  function repasa(antes) { // una tecla se suelta solo si ningún otro dedo la mantiene
    if (antes && ![...pulsados.values()].some((b) => teclas(b) === antes)) keys.delete(antes);
    for (const b of botones) b.classList.toggle('pulsado', [...pulsados.values()].includes(b) || (asistido() && teclas(b) === 'ArrowUp' && keys.has('ArrowUp')));
  }
  function pulsa(id, b, nuevo) {
    const hace = b.dataset.hace, tecla = TECLA[hace];
    if (!tecla) { if (!nuevo) return; pulsados.set(id, b); acciones[hace]?.(lectura?.steer ?? 0); repasa(); return; }
    pulsados.set(id, b);
    if (tecla === 'ArrowDown') keys.delete('ArrowUp');
    if (nuevo && tecla === 'ArrowUp' && asistido() && keys.has(tecla)) keys.delete(tecla); else keys.add(tecla);
    repasa();
  }
  function levanta(id, cancelado) {
    const b = pulsados.get(id); if (!b) return;
    pulsados.delete(id); const tecla = teclas(b);
    repasa(tecla === 'ArrowUp' && asistido() && !cancelado ? null : tecla);
  }
  const grupo = caja.querySelector('.botones');
  grupo.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    e.preventDefault(); grupo.setPointerCapture?.(e.pointerId); pulsa(e.pointerId, b, true);
  });
  grupo.addEventListener('pointermove', (e) => { // el pulgar pasa del gas al freno sin levantarse
    const antes = pulsados.get(e.pointerId); if (!antes || !teclas(antes)) return;
    const b = doc.elementFromPoint(e.clientX, e.clientY)?.closest?.('#mando button');
    if (!b || b === antes || !teclas(b)) return;
    levanta(e.pointerId, true); pulsa(e.pointerId, b, false);
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) grupo.addEventListener(t, (e) => levanta(e.pointerId, t === 'pointercancel'));
  // Lectores de pantalla y teclado: llega un clic sin dedo.
  grupo.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && e.detail === 0 && !teclas(b)) acciones[b.dataset.hace]?.(0); });

  function libera() {
    for (const b of pulsados.values()) if (teclas(b)) keys.delete(teclas(b));
    pulsados.clear(); suelta(); repasa();
  }
  doc.defaultView?.addEventListener('blur', libera);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) libera(); });

  function viste(nombre) {
    if (nombre === modo) return;
    const primero = !modo; modo = nombre;
    if (!primero) libera();
    (BOTONES[nombre] ?? BOTONES.coche).forEach((hace, i) => {
      const [signo, letra, largo] = NOMBRE[hace], b = botones[i];
      b.dataset.hace = hace; b.firstElementChild.textContent = signo; b.lastElementChild.textContent = letra; b.setAttribute('aria-label', largo);
    });
  }

  // Los mismos ajustes en la pantalla de salida y en Explorar.
  const paneles = [...doc.querySelectorAll('.ajustes-mando')], manos = () => doc.querySelector('#access4 input[name="left"]');
  function aplica() {
    doc.body.classList.toggle('con-joystick', ajustes.modo === 'joystick');
    for (const p of paneles) {
      p.querySelector('[name="modo"]').value = ajustes.modo;
      p.querySelector('[name="lado"]').value = manos()?.checked ? 'derecha' : 'izquierda';
      p.querySelector('[name="sensibilidad"]').value = ajustes.sensibilidad;
      p.querySelector('output').textContent = ajustes.sensibilidad + ' %';
      p.querySelector('.solo-joystick').hidden = ajustes.modo !== 'joystick';
    }
  }
  for (const p of paneles) p.addEventListener('input', (e) => {
    const { name, value } = e.target;
    if (name === 'lado') { const m = manos(); m.checked = value === 'derecha'; m.dispatchEvent(new Event('change')); }
    else {
      ajustes = valida({ ...ajustes, [name]: value });
      try { almacen.setItem(LLAVE, JSON.stringify(ajustes)); } catch { /* sin almacenamiento */ }
    }
    libera(); aplica();
  });
  manos()?.addEventListener('change', () => { libera(); aplica(); });
  viste('coche'); aplica();
  return { lee: () => lectura, viste, libera, get ajustes() { return ajustes; } };
}
