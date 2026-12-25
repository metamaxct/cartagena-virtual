// Elenco de un diorama: tallas repetidas, gente en grupo que pinta la tarjeta gráfica y personajes con esqueleto.
import * as T from '../../vendor/three.module.js';
import { Bandada, Actor, PIEL, PELO, TELAS, paraMultitud, materialMultitud } from './reparto.js';
const { sin, cos, max, min, atan2, exp } = Math, dif = (a, b) => atan2(sin(a - b), cos(a - b));
export const CORTAS = [0xb5623a, 0xc99b5b, 0x6d7a5a, 0x5d7480, 0xd8c4a0, 0xa8492b];
const mujeres = /senora|cantaro|dama|mercadera|v_mujer|comensala/;

// vivo: la brisa mueve la ropa. uCarga: movimiento del trono que llevan al hombro
// uPaso: amplitud común del paso. En pon(), «paso» y «fase» hacen marcar el paso sin moverse; «escala» y «fijo» quitan variación
export function elenco({ tallas, escena, uT, lod, rnd, uPaso, limites = [6.5, 24], pueblo, seda, raso, metal, vivo, uCarga }) {
  const bandadas = [], actores = [], reloj = [], soltar = [], quietos = {}, andantes = {}, uno = (l) => l[Math.floor(rnd() * l.length * 0.9999)];
  const v3 = new T.Vector3(), e3 = new T.Vector3(), qu = new T.Quaternion(), eu = new T.Euler(), c = new T.Color();
  const repetir = (clave, lista, mat, lim, op = {}) => { if (!lista?.length) return null; const b = new Bandada(tallas.get(clave), mat, lista, lim, op); bandadas.push(b); escena.add(...b.mallas); return b; };
  const pon = (talla, x, y, z, giro, op = {}) => (quietos[talla] ||= []).push({ x, y, z, giro, ...op });
  const anda = (talla, camino, v, s0, op = {}) => (andantes[talla] ||= []).push({ camino, v, s0, giro: 0, x: 0, y: 0, z: 0, ...op });
  // colores(talla, figura) → { tela, manto, orla } si hace falta algo distinto de las paletas comunes
  function reparte(colores = () => null) {
    for (const [lista0, mueve] of [[quietos, false], [andantes, true]]) for (const [k, lista] of Object.entries(lista0)) {
      const lods = tallas.get(k), j = lods[0].userData.joints, n = lista.length, mujer = mujeres.test(k), sentado = k[0] === 'c' || /banco|agua/.test(k); paraMultitud(lods);
      const F = (s) => new Float32Array(n * s), piel = F(4), pelo = F(3), tela = F(4), manto = F(4), orla = F(4), escalas = [];
      const matrices = lista.map((a, i) => {
        const propio = colores(k, a), t = uno(TELAS[k === 'p_obrero' ? 'summa' : uno(['ima', 'media', 'media'])]), v = () => rnd(0.88, 1.1);
        c.set(propio?.piel ?? PIEL[Math.floor(rnd() * 5.99)]).multiplyScalar(rnd(0.94, 1.06) * (mujer ? 1.06 : 1)).toArray(piel, i * 4); c.set(/viejo|anciano/.test(k) ? 0xb8b2a6 : PELO[Math.floor(rnd() * 5.2)]).toArray(pelo, i * 3);
        c.set(propio?.tela ?? (k === 'p_obrero' ? uno(CORTAS) : t[0])).multiplyScalar(v()).toArray(tela, i * 4); c.set(propio?.manto ?? t[1]).multiplyScalar(v()).toArray(manto, i * 4); c.set(propio?.orla ?? t[2]).toArray(orla, i * 4);
        const mira = a.mira ? dif(atan2(a.mira[0] - a.x, a.mira[1] - a.z), a.giro) : a.fijo !== undefined ? rnd(-a.fijo, a.fijo) : rnd(-0.25, 0.25); piel[i * 4 + 3] = rnd(); orla[i * 4 + 3] = max(-0.6, min(0.6, mira * 0.7));
        const s = a.escala ?? rnd(0.95, 1.05) * (mujer ? 0.95 : 1); escalas.push(s); if (a.paso) { tela[i * 4 + 3] = a.paso; manto[i * 4 + 3] = a.fase || 0; } if (mueve) { tela[i * 4 + 3] = a.v; manto[i * 4 + 3] = a.s0 * 4.4; }
        return new T.Matrix4().compose(v3.set(a.x, a.y, a.z), qu.setFromEuler(eu.set(0, a.giro + (a.mira ? mira * 0.25 : 0), 0)), e3.setScalar(s));
      });
      const m = materialMultitud(j, { uT, mujer, andante: true, ...(uPaso ? { uPaso } : {}), pueblo: pueblo?.(k), seda: seda?.(k), raso: raso?.(k), metal, vivo, uCarga }); soltar.push(m);
      repetir(k, matrices, m, limites, { radio: 1.05, alto: sentado ? 0.35 : 0.9, movil: mueve, extra: { iPiel: { size: 4, data: piel }, iPelo: { size: 3, data: pelo }, iTela: { size: 4, data: tela }, iManto: { size: 4, data: manto }, iOrla: { size: 4, data: orla } } });
      if (mueve) reloj.push((t) => lista.forEach((a, i) => { const g = a.camino.en(a.s0 + t * a.v, v3); a.rumbo = (a.rumbo ?? g) + dif(g, a.rumbo ?? g) * (a.t0 === undefined ? 1 : 1 - exp(-max(0, t - a.t0) * 5)); a.t0 = t; a.x = v3.x; a.z = v3.z; matrices[i].compose(v3, qu.setFromEuler(eu.set(a.cabeceo?.(t) || 0, a.rumbo, 0, 'YXZ')), e3.setScalar(escalas[i])); }));
    }
  }
  const entra = (nombre, colores, gesto, sitio, escala = 1) => { const a = new Actor(tallas.get(nombre), colores, gesto); if (sitio) { a.g.position.set(sitio[0], sitio[1], sitio[2]); a.g.rotation.y = sitio[3] || 0; } a.g.scale.setScalar(escala); actores.push(a); escena.add(a.g); return a; };
  const bestia = (a, k, v = 0) => { const s = sin(k), c2 = cos(k), A = v ? 0.38 : 0; a.gira('brazoI', -A * s); a.gira('brazoD', A * s); a.gira('musloI', A * s); a.gira('musloD', -A * s); a.gira('antebrazoI', A * max(0, c2)); a.gira('antebrazoD', A * max(0, -c2)); a.gira('piernaI', 0.6 * A * max(0, -c2)); a.gira('piernaD', 0.6 * A * max(0, c2)); };
  const caminar = (nombre, colores, camino, v, s0, { brazos = 1, falda = 0.55, escala = 1, animal } = {}) => entra(nombre, colores, (a, t) => {
    const g = camino.en(s0 + t * v, a.g.position); a.r = (a.r ?? g) + dif(g, a.r ?? g) * (a.t0 === undefined ? 1 : 1 - exp(-max(0, t - a.t0) * 4)); a.t0 = t; a.g.rotation.y = a.r; const k = ((t * v + s0) * 4.4) / escala;
    if (animal) { bestia(a, k, v); a.gira('cabeza', 0.05 * sin(2 * k), 0.12 * sin(t * 0.5 + s0), 0); return; }
    a.anda(k, 0.75, falda); if (brazos) { a.gira('brazoD', 0.4 * sin(k) * brazos); a.gira('brazoI', -0.06 * sin(k)); } a.gira('torso', 0.03, 0.06 * sin(k), 0); a.gira('cabeza', 0.03 * sin(t * 0.9 + s0), 0.3 * sin(t * 0.4 + s0), 0);
  }, null, escala);
  return {
    bandadas, actores, reloj, soltar, quietos, andantes, repetir, pon, anda, reparte, entra, caminar, uno,
    actualiza(t, camara, frustum) { for (const f of reloj) f(t); const zoom = lod * min(1.6, 40 / camara.fov); for (const b of bandadas) b.actualiza(camara.position, zoom, frustum); for (const a of actores) { a.gesto(a, t); a.detalle(a.g.position.distanceTo(camara.position) > 17 * zoom ? 1 : 0); } },
    dispose() { for (const b of bandadas) b.dispose(); for (const a of actores) a.dispose(); for (const x of soltar) x.dispose?.(); },
  };
}
