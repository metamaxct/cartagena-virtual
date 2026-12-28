// Lo que se ve de los lugares con historia: la tarjeta al pasar cerca, el cartel en la calle, el visor y el álbum.
import * as THREE from '../vendor/three.module.js';
import { crearLugares, noche, rango, siguienteRango } from './lugares.js';

const ENTRA = 38, SALE = 52;
const T = {
  es: { nuevo: 'Nuevo lugar en tu álbum', aqui: 'Lugar con historia', maquetas: (n) => (n === 1 ? 'Maqueta' : `${n} maquetas`), caso: 'Crimen', sombra: 'Teatro de sombras', dia: 'Aquí hay algo que solo se cuenta de noche', anochece: 'Esperar a la noche', album: 'Álbum', vuelve: 'Volver al juego', cierra: 'Ocultar', completo: 'Lugar completo' },
  en: { nuevo: 'New place in your album', aqui: 'A place with a story', maquetas: (n) => (n === 1 ? 'Model' : `${n} models`), caso: 'Crime', sombra: 'Shadow theatre', dia: 'Something here is only told at night', anochece: 'Wait for nightfall', album: 'Album', vuelve: 'Back to game', cierra: 'Hide', completo: 'Place completed' },
  fr: { nuevo: 'Nouveau lieu dans votre album', aqui: 'Un lieu, une histoire', maquetas: (n) => (n === 1 ? 'Maquette' : `${n} maquettes`), caso: 'Crime', sombra: 'Théâtre d’ombres', dia: 'Ici, une histoire ne se raconte que la nuit', anochece: 'Attendre la nuit', album: 'Album', vuelve: 'Retour au jeu', cierra: 'Masquer', completo: 'Lieu complété' },
};
const pon = (padre, tag, texto, clase) => { const n = document.createElement(tag); if (texto) n.textContent = texto; if (clase) n.className = clase; padre.append(n); return n; };

function cartel(dibuja, fondo, borde) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = fondo; g.strokeStyle = borde; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 59, 0, 7); g.fill(); g.stroke(); dibuja(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthWrite: false });
}
function carteles(escena, mundo, lista) {
  const grupo = new THREE.Group(); grupo.name = 'Lugares con historia';
  const libro = cartel((g) => { g.fillStyle = '#f3e3c2'; g.beginPath(); g.moveTo(64, 42); g.quadraticCurveTo(44, 28, 24, 38); g.lineTo(24, 88); g.quadraticCurveTo(44, 78, 64, 92); g.quadraticCurveTo(84, 78, 104, 88); g.lineTo(104, 38); g.quadraticCurveTo(84, 28, 64, 42); g.fill(); g.strokeStyle = '#7c1f22'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 42); g.lineTo(64, 92); g.stroke(); }, '#4a1013', '#e0a35c');
  const farol = cartel((g) => { g.fillStyle = '#ffd68a'; g.fillRect(46, 46, 36, 44); g.strokeStyle = '#f7eedb'; g.lineWidth = 6; g.strokeRect(46, 46, 36, 44); g.beginPath(); g.moveTo(40, 46); g.lineTo(64, 28); g.lineTo(88, 46); g.moveTo(40, 94); g.lineTo(88, 94); g.stroke(); }, '#15131f', '#ffd68a');
  for (const l of lista) {
    const g = new THREE.Group(); g.position.set(l.x, mundo.groundAt(l.x, l.z) + 0.3, l.z); g.name = l.nombre; g.userData.lugar = l;
    const pone = (m, dx) => { const s = new THREE.Sprite(m); s.userData.dx = dx; g.add(s); return s; }, dos = l.casos.length && l.sombra;
    if (l.casos.length) pone(libro, dos ? -0.6 : 0);
    if (l.sombra) pone(farol, dos ? 0.6 : 0).userData.nocturno = true;
    if (g.children.length) grupo.add(g);
  }
  escena.add(grupo); return grupo;
}

export function crearPanel({ guide, nav, car, keys, sound, sellado, abreAlbum, alCerrar, bloqueado }) {
  const L = crearLugares(guide.places, { sellado }), idioma = () => document.getElementById('language')?.value in T ? document.getElementById('language').value : 'es', t = () => T[idioma()];
  const tarjeta = pon(document.body, 'aside'); tarjeta.id = 'aqui'; tarjeta.hidden = true; tarjeta.setAttribute('aria-live', 'polite');
  const letreros = carteles(guide.group.parent, guide.world, L.lista);
  // Se ven cuando se ven las balizas: ni en los vuelos guiados, ni en las fotos, ni antes de entrar.
  let muestra = false; Object.defineProperty(letreros, 'visible', { get: () => muestra && guide.group.visible, set: (v) => { muestra = v; } });
  let actual = null, oculto = null, pintado = '', visor = null, proximo = 0, nuevo = 0;

  function abre(url, titulo) {
    if (visor) return;
    const d = document.createElement('dialog'), marco = document.createElement('iframe'), sal = pon(d, 'button', t().vuelve);
    d.className = 'city-models'; marco.title = titulo; marco.allow = 'autoplay; fullscreen'; marco.src = url; d.append(marco); document.body.append(d);
    sal.onclick = () => d.close(); visor = { d, marco }; keys.clear(); car.speed = 0; car.vx = car.vz = 0; sound.context?.suspend();
    // Al cerrar se destruye la página: un solo contexto 3D aparte del juego.
    d.onclose = () => { marco.src = 'about:blank'; d.remove(); visor = null; pintado = ''; alCerrar?.(); if (!document.hidden && !sound.muted) sound.context?.resume(); };
    d.showModal();
  }
  // Las maquetas traen su propio enlace de vuelta.
  addEventListener('message', (e) => { if (visor && e.origin === location.origin && e.source === visor.marco.contentWindow && e.data === 'return-city') visor.d.close(); });
  const abreMaquetas = (l) => abre('./miniatura.html?site=' + encodeURIComponent(l.id), t().maquetas(2));
  const abreCaso = (c) => abre('./crimenes.html#' + c.id, c.titulo), abreSombra = (s) => abre('./sombras.html?h=' + s.id, t().sombra);
  function anochece() { const reloj = document.getElementById('day-clock'); for (let i = 0; i < 12 && !horaNoche(); i++) reloj?.click(); pintado = ''; }
  // El reloj del panel es el del juego: se adelanta parada a parada hasta que oscurece.
  const horaNoche = () => { const m = /(\d{1,2})[:.](\d\d)/.exec(document.getElementById('day-clock')?.textContent ?? ''); return m ? +m[1] >= 21 || +m[1] < 6 : true; };

  function pinta() {
    const l = actual, e = L.estado(l), clave = [l.id, idioma(), noche(), nuevo > 0, JSON.stringify(e), L.hallados].join(); if (clave === pintado) return; pintado = clave;
    tarjeta.replaceChildren(); const cab = pon(tarjeta, 'div', '', 'cab'), rot = pon(cab, 'span'); pon(rot, 'small', nuevo > 0 ? t().nuevo : e.completo ? '★ ' + t().completo : t().aqui); pon(rot, 'b', l.nombre);
    tarjeta.classList.toggle('nuevo', nuevo > 0); const x = pon(cab, 'button', '×', 'x'); x.setAttribute('aria-label', t().cierra); x.onclick = () => { oculto = l; tarjeta.hidden = true; };
    const fila = pon(tarjeta, 'div', '', 'fila'), boton = (txt, hace, clase, hecho) => { const b = pon(fila, 'button', (hecho ? '✓ ' : '') + txt, clase); b.onclick = hace; return b; };
    if (e.maquetas.length) boton(t().maquetas(e.maquetas.length), () => abreMaquetas(l), 'maqueta', e.maquetas.every((m) => m.hecho));
    for (const c of e.casos) boton(`${t().caso} · ${c.fecha}`, () => abreCaso(c), 'caso', c.hecho).title = c.titulo;
    if (e.sombra?.abierta) boton(t().sombra, () => abreSombra(e.sombra), 'sombra', e.sombra.hecho).title = e.sombra.titulo;
    else if (e.sombra) boton(t().anochece, anochece, 'espera');
    boton(`${t().album} · ${L.hallados}/${L.lista.length}`, abreAlbum, 'album');
    const notas = [...e.casos.map((c) => c.nota), e.sombra?.abierta ? e.sombra.nota : e.sombra && t().dia].filter(Boolean); if (notas.length) pon(tarjeta, 'p', notas.join(' '));
  }
  function actualiza() {
    const ahora = performance.now(), tapado = document.body.classList.contains('clean') || !!bloqueado?.();
    letreros.visible = !tapado;
    if (ahora < proximo) return; const dt = Math.min(1, (ahora - proximo + 200) / 1000); proximo = ahora + 200; nuevo = Math.max(0, nuevo - dt);
    if (letreros.visible) for (const g of letreros.children) {
      const d = Math.hypot(g.position.x - car.x, g.position.z - car.z); g.visible = d < 230; if (!g.visible) continue; const k = Math.min(5, 1.05 + d * 0.022);
      for (const s of g.children) { s.visible = !s.userData.nocturno || noche(); s.scale.setScalar(k); s.position.set(s.userData.dx * k, (g.userData.lugar.baliza ? 4.6 : 3) + k * 0.8, 0); }
    }
    const alto = car.air ? car.air.agl ?? 0 : 0, cerca = alto < 45 && !car.tunnel ? L.cerca(car.x, car.z, ENTRA) : null;
    if (actual && !(cerca && cerca.lugar !== actual)) { if (Math.hypot(actual.x - car.x, actual.z - car.z) > SALE || alto >= 60) { actual = null; oculto = null; } }
    else if (cerca && !tapado) { actual = cerca.lugar; oculto = null; if (L.descubre(actual)) nuevo = 6; }
    tarjeta.hidden = tapado || !actual || oculto === actual; if (!tarjeta.hidden) pinta();
  }
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyI' || e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || tarjeta.hidden || document.querySelector('dialog[open]') || e.target?.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault(); tarjeta.querySelector('.fila button')?.click();
  });
  /** Parte del pasaporte: los lugares, qué guarda cada uno y a cuál ir ahora */
  function album({ page, cierra }) {
    const total = L.lista.length, n = L.hallados, s = pon(page, 'section', '', 'lugares-album'); s.id = 'lugares-album';
    pon(s, 'h3', 'Lugares con historia'); pon(s, 'p', 'Pasa cerca de un lugar para añadirlo. Cada uno guarda maquetas, casos del libro de crímenes o historias que solo se cuentan de noche.');
    const r = pon(s, 'div', '', 'rango'); pon(r, 'strong', rango(n, total)); pon(r, 'span', `${n} de ${total} lugares`); const b = pon(r, 'progress'); b.max = total; b.value = n; b.ariaLabel = 'Lugares descubiertos';
    const sig = siguienteRango(n, total); if (sig) pon(r, 'small', `${sig.faltan === 1 ? 'Falta 1 lugar' : `Faltan ${sig.faltan} lugares`} para «${sig.nombre}»`);
    const ir = (l) => { cierra(); nav.cancel(); nav.go({ id: 'lugar-' + l.id, name: l.nombre, x: l.x, z: l.z }, car); };
    const falta = L.cerca(car.x, car.z, 1e6, (l) => !L.hallado(l)); if (falta) { const q = pon(s, 'button', `Ir al más cercano sin descubrir · ${falta.lugar.nombre} · ${metros(falta.metros)}`, 'primero'); q.onclick = () => ir(falta.lugar); }
    const lista = pon(s, 'ul', '', 'passport-cards'), orden = L.lista.map((l) => ({ l, e: L.estado(l), d: Math.hypot(l.x - car.x, l.z - car.z) })).sort((p, q) => q.e.hallado - p.e.hallado || p.d - q.d);
    for (const { l, e, d } of orden) {
      const c = pon(lista, 'li', '', e.completo ? 'passport-earned' : e.hallado ? '' : 'sin'); pon(c, 'strong', (e.completo ? '★ ' : '') + l.nombre);
      if (e.hallado) {
        if (e.maquetas.length) { const h = e.maquetas.filter((m) => m.hecho).length; const q = pon(c, 'button', `${h === e.maquetas.length ? '✓' : '○'} Maquetas · ${h}/${e.maquetas.length}`); q.onclick = () => abreMaquetas(l); }
        for (const k of e.casos) { const q = pon(c, 'button', `${k.hecho ? '✓' : '○'} ${k.titulo}`); q.onclick = () => abreCaso(k); }
        if (e.sombra) { if (e.sombra.hecho || e.sombra.abierta) { const q = pon(c, 'button', `${e.sombra.hecho ? '✓' : '○'} ${e.sombra.titulo}`); q.onclick = () => abreSombra(e.sombra); } else pon(c, 'p', 'Algo más, de noche.'); }
      } else pon(c, 'p', 'Por descubrir');
      if (d > SALE) { const q = pon(c, 'button', `Ir · ${metros(d)}`, 'ir'); q.onclick = () => ir(l); }
    }
  }
  const metros = (d) => (d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`);
  return { actualiza, album, lugares: L, tarjeta, letreros, get abierto() { return !!visor; }, get visible() { return !tarjeta.hidden; } };
}
