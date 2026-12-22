// Montaje del Teatro Romano: arquitectura, público, compañía y paseantes.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { unpack } from './piezas.js';
import { dice } from './obra.js';
import { Bandada, Actor, Camino, materialFigura, PIEL, PELO, TELAS, aplauso as palmas } from './reparto.js';
import { sonidos } from './teatro-sonido.js';
import { construir, materiales, tornavoz, rotulos } from './teatro-obra.js';
import { medidas as M, plazas, macizo, vistas, ficha } from './teatro-datos.js';

const { sin, cos, PI, abs, max, min } = Math, H = PI / 2, D = PI / 180;
const suave = T.MathUtils.smoothstep, mezcla = T.MathUtils.lerp;
export const recursos = './assets/dioramas/teatro.bin.gz';

export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 0 }, uAplauso = { value: 0 }, escena = new T.Group(), soltar = [];
  avisar('Desembalando las figuras…');
  const tallas = unpack(await leer(recursos)); await respiro();
  avisar('Levantando el graderío y la escena…');
  const mats = materiales(uT), piezas = construir(mats, escena); await respiro();
  soltar.push(...rotulos(escena)); const techo = tornavoz(mats); escena.add(techo);
  const rnd = dice(4242), bandadas = [], actores = [];
  const lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel];

  // Piezas talladas
  const repetir = (nombre, lista, mat, lim, op) => { if (!lista.length) return; const b = new Bandada(tallas.get(nombre), mat, lista, lim, op); bandadas.push(b); escena.add(...b.mallas); };
  repetir('capitel', piezas.capitel, mats.tallaMarmol, [9, 32], { radio: 0.7 }); repetir('roleo', piezas.roleo, mats.tallaMarmol, [10, 34], { sombra: false });
  for (const k of ['aguila', 'pavo', 'lechuza']) repetir(k, piezas[k], mats.tallaMarmol, [9, 34], {});
  for (const [k, m] of [['cipres', mats.tallaCipres], ['olivo', mats.tallaOlivo], ['mata', mats.tallaMata]]) repetir(k, piezas[k], m, [18, 62], { radio: 4 });
  for (const k of ['apolo', 'musa', 'togado']) { // la talla de persona en piedra
    const j = tallas.get('e_' + k)[0].userData.joints, c = 0xdccdb1, m = materialFigura(j, { piel: c, pelo: c, tela: c, manto: c, orla: 0xd6c6a8, cinto: 0xd6c6a8, opciones: { strokes: 1.1, tone: 0.42, veins: 0.3, grime: 0.6, rough: 0.55, key: 'piedra', fragmentColor: 'base=vPiel*(.8+.2*vDet.r);' } });
    m.userData.uniforms.uRostro.value.set(0, 0); m.userData.uniforms.uCara.value.w = 0.0001; // sin pintar los ojos
    repetir('e_' + k, piezas[k], m, [9, 40], {}); soltar.push(m);
  }

  // Público: siete tallas, colores por persona y sitio según su condición
  avisar('Sentando al público…'); await respiro();
  const asientos = plazas(rnd, { alta: 1, media: 0.72, ligera: 0.42 }[nivel]), porTalla = {};
  const quien = { proedria: ['togado', 'togado', 'togado', 'anciano', 'manto'], ima: ['togado', 'manto', 'matrona', 'anciano', 'manto', 'velada', 'joven', 'matrona'], media: ['manto', 'joven', 'matrona', 'anciano', 'velada', 'capote', 'joven', 'manto'], summa: ['capote', 'joven', 'velada', 'capote', 'joven', 'velada', 'manto'] };
  for (const a of asientos) { const l = quien[a.clase], k = l[Math.floor(rnd() * l.length * 0.9999)]; (porTalla[k] ||= []).push(a); }
  for (const s of [-1, 1]) (porTalla.togado ||= []).push({ x: s * 12.52, y: 4.96, z: -1.78, giro: -s * H + s * 0.35, clase: 'proedria' }); // magistrados en las tribunas
  // Gente de pie en el paseo alto, junto al pretil o charlando
  const dePie = { ima: ['musa', 'togado'], n: { alta: 84, media: 50, ligera: 22 }[nivel] };
  for (let i = 0; i < dePie.n; i++) { const a = rnd(-1.5, 1.5), k = rnd() > 0.45 ? 'togado' : 'musa', par = i % 3, r = par ? 38.75 + rnd(0, 0.5) : 41.7; (porTalla['e_' + k] ||= []).push({ x: sin(a) * r, y: M.paseo.y, z: cos(a) * r, giro: a + PI + rnd(-0.5, 0.5) + (par ? 0 : rnd(-1.4, 1.4)), clase: ['media', 'ima', 'summa'][i % 3] }); }
  for (const [k, lista] of Object.entries(porTalla)) {
    const lods = tallas.get(k.startsWith('e_') ? k : 'c_' + k), j = lods[0].userData.joints, n = lista.length;
    for (const g of lods) if (!g.attributes.aHueso) { const I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, o = new Uint8Array(I.length); for (let i = 0; i < I.length; i += 4) { let t = 0, c = 0, l = 0, r = 0; for (let q = 0; q < 4; q++) { const b = I[i + q], w = W[i + q]; if (b >= 1 && b <= 6) t += w; if (b === 2) c += w; if (b === 3) l += w / 2; if (b === 4) l += w; if (b === 5) r += w / 2; if (b === 6) r += w; } o.set([min(255, t), c, l, r], i); } g.setAttribute('aHueso', new T.BufferAttribute(o, 4, true)); }
    const F = (s) => new Float32Array(n * s), piel = F(4), pelo = F(3), tela = F(3), manto = F(3), orla = F(4), // la cuarta casilla guarda fase y mirada
       c = new T.Color(), mujer = k === 'matrona' || k === 'velada' || k === 'e_musa';
    const matrices = lista.map((a, i) => {
      const paleta = TELAS[a.clase], t = paleta[Math.floor(rnd() * paleta.length * 0.9999)], v = () => rnd(0.86, 1.1);
      c.set(PIEL[Math.floor(rnd() * 5.99)]).multiplyScalar(rnd(0.92, 1.06) * (mujer ? 1.06 : 1)).toArray(piel, i * 4); c.set(k === 'anciano' ? 0xb8b2a6 : PELO[Math.floor(rnd() * 5.4)]).toArray(pelo, i * 3);
      c.set(t[0]).multiplyScalar(v()).toArray(tela, i * 3); c.set(t[1]).multiplyScalar(v()).toArray(manto, i * 3); c.set(k === 'togado' ? 0x7a1a3a : t[2]).toArray(orla, i * 4);
      const frente = Math.atan2(-a.x, -5.5 - a.z), mira = Math.atan2(sin(frente - a.giro), cos(frente - a.giro)); piel[i * 4 + 3] = rnd(); orla[i * 4 + 3] = max(-0.6, min(0.6, mira * 0.7));
      const s = (k === 'joven' && rnd() < 0.3 ? 0.78 : 1) * rnd(0.95, 1.05) * (mujer ? 0.95 : 1);
      return new T.Matrix4().compose(new T.Vector3(a.x, a.y, a.z), new T.Quaternion().setFromEuler(new T.Euler(0, a.giro + mira * 0.2, 0)), new T.Vector3(s, s, s));
    });
    const m = painted({ strokes: 1.7, tone: 0.42, bump: 0.9, rough: 0.8, env: 0.9, instanced: true, figure: { uCara: { value: new T.Vector4(...j.cara, 1) }, uRostro: { value: new T.Vector2(0.5, mujer ? 1 : 0) }, uCinto: { value: new T.Color(0x7a4a22) } }, uniforms: { uT, uAplauso: k.startsWith('e_') ? { value: 0 } : uAplauso, ...palmas(j), uCuello: { value: new T.Vector3(...j.cabeza) }, uTorso: { value: new T.Vector3(...j.cadera) } } });
    repetir(k.startsWith('e_') ? k : 'c_' + k, matrices, m, [6.5, 26], { radio: 0.9, extra: { iPiel: { size: 4, data: piel }, iPelo: { size: 3, data: pelo }, iTela: { size: 3, data: tela }, iManto: { size: 3, data: manto }, iOrla: { size: 4, data: orla } } }); soltar.push(m);
    bandadas.at(-1).publico = true;
  }

  // ---------- la compañía ----------
  avisar('Los actores esperan tras las cortinas…'); await respiro();
  const y0 = M.escena.suelo + 0.005, entra = (nombre, colores, gesto, sitio) => { const a = new Actor(tallas.get(nombre), colores, gesto); if (sitio) { a.g.position.set(sitio[0], sitio[1], sitio[2]); a.g.rotation.y = sitio[3] || 0; } a.fase = rnd(0, 20); actores.push(a); escena.add(a.g); return a; };
  const osc = (t, w, f = 0) => sin(t * w + f), pulso = (t, a, b, r = 0.8) => suave(t, a, a + r) - suave(t, b - r, b);
  const CICLO = 48; // segundos de la escena representada
  // Protagonista: declama, suplica, se vuelve hacia el coro.
  entra('tragico', { pelo: 0x4a2c1a, tela: 0xf2e7cf, manto: 0x9a1f22, orla: 0xe0a83c }, (a, t) => {
    const u = t % CICLO, habla = pulso(u, 1, 17) + pulso(u, 29, 39), alza = pulso(u, 4, 9, 1.4) + pulso(u, 31, 36, 1.4), gira = pulso(u, 18, 28, 1.6);
    a.gira('brazoD', -0.5 * alza + 0.12 * habla * osc(t, 1.7), 0.25 * osc(t, 0.8) * habla, 0.32 - 0.62 * alza + 0.06 * osc(t, 1.1)); a.gira('antebrazoD', -0.35 * alza, 0.2 * habla * osc(t, 1.9, 1), -0.2 * alza);
    a.gira('brazoI', -0.12 * alza, 0, 0.06 * osc(t, 0.9)); a.gira('torso', 0.05 * osc(t, 0.6) - 0.1 * alza, 0.22 * osc(t, 0.37) * habla - 0.2 * gira, 0); a.gira('cabeza', -0.16 * alza + 0.05 * habla * osc(t, 2.6), 0.3 * osc(t, 0.43) * habla + 0.35 * gira, 0.05 * osc(t, 1.3));
    const paso = pulso(u, 17, 20, 0.6) + pulso(u, 39, 42, 0.6); a.anda(t * 5, 0.5 * paso, 0.5);
    a.g.position.set(1.3 + 0.8 * (suave(u, 17, 20) - suave(u, 39, 42)), y0, -5.35 + 0.35 * osc(t, 0.2)); a.g.rotation.y = 0.18 + 0.5 * gira;
  });
  entra('heroina', { pelo: 0x2a1810, tela: 0xf0e4cc, manto: 0x31507c, orla: 0xe0a83c, mujer: 1 }, (a, t) => {
    const u = t % CICLO, habla = pulso(u, 18, 29) + pulso(u, 40, 46), llora = pulso(u, 5, 15, 1.5);
    a.gira('brazoI', -0.45 * habla + 0.1 * osc(t, 1.5) * habla, -0.2 * habla, 0.35 - 0.3 * habla); a.gira('antebrazoI', -0.3 * habla + 0.1 * osc(t, 2), 0, 0); a.gira('brazoD', -0.55 * llora, 0.1 * osc(t, 1), -0.05); a.gira('antebrazoD', -0.5 * llora, 0, 0);
    a.gira('torso', 0.12 * llora + 0.03 * osc(t, 0.7), 0.2 * osc(t, 0.4) * habla, 0.03 * osc(t, 0.5)); a.gira('cabeza', 0.3 * llora - 0.12 * habla, -0.25 * (1 - habla) + 0.2 * osc(t, 0.5) * habla, 0.05 * osc(t, 1.1)); a.anda(0, 0);
    a.g.position.set(3.65, y0, -6.3 + 0.2 * osc(t, 0.17)); a.g.rotation.y = -0.5 + 0.35 * habla;
  });
  // El mensajero entra por la puerta regia, da la noticia y se retira.
  entra('mensajero', { pelo: 0x6e4526, tela: 0xc99b5b, manto: 0x6c4a2c, orla: 0x8c2f22 }, (a, t) => {
    const u = t % CICLO, ida = suave(u, 22, 28), vuelta = suave(u, 40, 46), z = mezcla(mezcla(-15.6, -7.4, ida), -15.6, vuelta), anda = pulso(u, 22, 28, 0.5) + pulso(u, 40, 46, 0.5), habla = pulso(u, 28.5, 39);
    a.g.position.set(0.5, y0, z); a.g.rotation.y = 0.1 + PI * (suave(u, 39.2, 40.4) - suave(u, 46.5, 47.5)); a.anda(t * 6.2, anda); a.gira('brazoI', 0.4 * osc(t, 6.2) * anda - 0.6 * habla, 0, 0.25 * habla * (0.6 + 0.4 * osc(t, 1.6))); a.gira('antebrazoI', -0.5 * habla * (0.6 + 0.4 * osc(t, 1.3)));
    a.gira('brazoD', 0.06 * osc(t, 6.2) * anda, 0, 0); a.gira('torso', 0.04 + 0.04 * osc(t, 0.8), 0.15 * habla * osc(t, 0.7), 0); a.gira('cabeza', 0.05 * osc(t, 2.2) * habla, 0.3 * habla * osc(t, 0.5), 0); a.g.visible = z > -15.4;
  });
  // Coro de ocho en la orchestra: avanza en rueda y alza los brazos a compás.
  const nCoro = nivel === 'ligera' ? 5 : 8, telasCoro = [0xc7762f, 0xb5552c, 0xd19a45, 0xa8492b];
  for (let i = 0; i < nCoro; i++) entra('corista', { pelo: PELO[i % 5], tela: 0xf0e2c4, manto: telasCoro[i % 4], orla: 0x7a1f24, mujer: 1 }, (a, t) => {
    const ang = -H + 0.22 + ((PI - 0.44) * i) / (nCoro - 1) + 0.12 * osc(t, 0.26), r = 4.35 + 0.45 * osc(t, 0.52), alza = 0.5 + 0.5 * osc(t, 0.52, 0.4 * (i % 2));
    a.g.position.set(r * sin(ang), 0.035, 0.75 + r * cos(ang) * 0.86); a.g.rotation.y = ang + PI + 0.5 * osc(t, 0.26, 1.2); a.anda(t * 3.1 + i, 0.55, 0.6);
    a.gira('brazoD', -0.9 * alza + 0.2, 0, 0.5 - 0.5 * alza); a.gira('brazoI', -0.9 * alza + 0.2, 0, -0.5 + 0.5 * alza); a.gira('antebrazoD', -0.3 * alza); a.gira('antebrazoI', -0.3 * alza); a.gira('torso', -0.06 * alza, 0.16 * osc(t, 0.52, i), 0.06 * osc(t, 1.04)); a.gira('cabeza', -0.18 * alza, 0.1 * osc(t, 0.52), 0.08 * osc(t, 1.04));
  });
  entra('flautista', { pelo: PELO[1], tela: 0xd9a24c, orla: 0x8c2f22, cinto: 0x8c2f22 }, (a, t) => { a.gira('torso', 0.05 * osc(t, 1.56), 0.14 * osc(t, 0.78), 0.03 * osc(t, 1.56)); a.gira('cabeza', 0.05 * osc(t, 3.1), 0.05 * osc(t, 0.78), 0); a.gira('antebrazoD', 0.03 * osc(t, 9), 0, 0); a.gira('antebrazoI', 0.03 * osc(t, 8, 1), 0, 0); a.anda(t * 1.56, 0.16, 0.5); }, [-5.4, y0, -4.95, 0.45]);
  entra('citarista', { pelo: PELO[3], tela: 0xefe0c0, manto: 0x7a2c4c, orla: 0xe0a83c, mujer: 1 }, (a, t) => { a.gira('antebrazoD', 0.05 * osc(t, 4.7), 0.28 * osc(t, 3.1), 0.1 * osc(t, 3.1, 1)); a.gira('torso', 0.02 * osc(t, 0.8), 0.08 * osc(t, 0.78), 0.03 * osc(t, 1.56)); a.gira('cabeza', 0.12 + 0.05 * osc(t, 1.56), 0.18 * osc(t, 0.4), 0.06 * osc(t, 0.78)); a.anda(0, 0); }, [-6.75, y0, -5.4, 0.55]);
  entra('timpano', { pelo: PELO[0], tela: 0x4d7470, orla: 0xe0a83c, cinto: 0xe0a83c }, (a, t) => { const g = max(0, sin(t * 6.24)) ** 3; a.gira('antebrazoD', 0.18 * g, 0.42 * g - 0.12, 0); a.gira('brazoI', -0.08 * osc(t, 1.56), 0, 0.06 * osc(t, 3.12)); a.gira('torso', 0.05 * osc(t, 1.56), 0.18 * osc(t, 0.78), 0.05 * osc(t, 1.56)); a.gira('cabeza', 0.06 * osc(t, 3.12), -0.1, 0.08 * osc(t, 1.56)); a.anda(t * 3.12, 0.22); }, [-4.2, y0, -5.9, 0.4]);

  // ---------- paseantes y servicio ----------
  const caminar = (nombre, colores, camino, v, s0, brazos = 1, falda = 0.55) => { const a = entra(nombre, colores, (x, t) => { x.g.rotation.y = camino.en(s0 + t * v, x.g.position); const k = (t * v * 4.4) / 1.0 + s0; x.anda(k, 0.75, falda); if (brazos) { x.gira('brazoD', 0.4 * sin(k) * brazos); x.gira('brazoI', -0.3 * sin(k) * (brazos > 1 ? 1 : 0.15)); } x.gira('torso', 0.03, 0.06 * sin(k), 0); x.gira('cabeza', 0.03 * osc(t, 0.9, s0), 0.35 * osc(t, 0.4, s0), 0); }); return a; };
  const arco = (r, y, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + ((b - a) * i) / n) * D; return [r * sin(t), y, r * cos(t)]; });
  const V = [{ tela: 0xf1e6cf, manto: 0xf3e8d2, orla: 0x8c1f3b }, { tela: 0xe9d6b0, manto: 0x3c5a80, orla: 0xe0c080 }, { tela: 0xe6cda0, manto: 0x7a2c2c, orla: 0xd9a441 }, { tela: 0xefe0c0, manto: 0x5e6e3f, orla: 0xe0c080 }];
  caminar('vendedor', { pelo: PELO[3], tela: 0xb5623a, cinto: 0xe8d8b0 }, new Camino(arco(26.1, 7.71, -84, 84)), 0.62, 30, 0, 1); caminar('aguador', { pelo: PELO[0], piel: PIEL[4], tela: 0xc8a06a }, new Camino(arco(26.0, 7.71, 80, -80)), 0.7, 74, 0, 1);
  caminar('paseante', { ...V[0], pelo: PELO[1] }, new Camino(arco(40.4, 15.41, -80, 80)), 0.75, 12); caminar('dama', { ...V[1], pelo: PELO[3], mujer: 1 }, new Camino(arco(40.9, 15.41, 78, -78)), 0.68, 60); caminar('acomodador', { pelo: PELO[2], tela: 0xe2cfa4, orla: 0x8c2f22 }, new Camino(arco(10.1, 0.55, -80, 80)), 0.5, 9, 0, 1);
  caminar('paseante', { ...V[2], pelo: PELO[5] }, new Camino([[-26.5, 0.09, -22.9], [26.5, 0.09, -22.9]]), 0.7, 11); caminar('dama', { ...V[3], pelo: PELO[0], mujer: 1 }, new Camino([[26.3, 0.09, -23.5], [-26.3, 0.09, -23.5]]), 0.7, 14); caminar('aguador', { pelo: PELO[4], tela: 0xa9673c }, new Camino([[-7.4, 0.02, -27.5], [-7.4, 0.02, -39.4], [7.4, 0.02, -39.4], [7.4, 0.02, -27.5]], true), 0.8, 3, 0, 1);
  if (nivel !== 'ligera') {
    for (const s of [-1, 1]) { caminar(s > 0 ? 'paseante' : 'vendedor', { ...V[s > 0 ? 1 : 2], pelo: PELO[1] }, new Camino([[s * 37.4, 0.02, -39], [s * 37.4, 0.02, -16.4], [s * 48.4, 0.02, -15]]), 0.72, 8 + s, s > 0 ? 1 : 0, s > 0 ? 0.55 : 1); caminar('dama', { ...V[s > 0 ? 0 : 3], pelo: PELO[2], mujer: 1 }, new Camino([[s * 46.6, 0.05, 2.4], [s * 46.6, 0.02, -14.8], [s * 37.6, 0.02, -15.4]]), 0.66, 20 + 9 * s); }
    caminar('paseante', { ...V[3], pelo: PELO[4] }, new Camino(arco(40.0, 15.41, 30, -76)), 0.7, 40); caminar('acomodador', { pelo: PELO[0], tela: 0xd6b27a, orla: 0x31507c }, new Camino(arco(26.2, 7.71, -40, 60)), 0.55, 22, 0, 1);
  }
  // Palomas que cruzan sobre el graderío
  const ala = new T.BufferGeometry(); ala.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.16, 0, 0, -0.2, 0.34, 0, 0.02, 0, 0, 0.16, 0, 0, -0.2, -0.34, 0, 0.02, 0, 0.02, 0.24, 0.05, 0, -0.05, -0.05, 0, -0.05, 0, 0, -0.05, 0.07, 0, -0.32, -0.07, 0, -0.32], 3)); ala.computeVertexNormals();
  const matAla = new T.MeshStandardMaterial({ color: 0xf2ece0, side: T.DoubleSide, roughness: 0.9 }); matAla.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=abs(position.x)*sin(uT*13.+instanceMatrix[3].x*.7)*.75;'); };
  const aves = new T.InstancedMesh(ala, matAla, 14), dum = new T.Object3D(); aves.frustumCulled = false; aves.castShadow = false; escena.add(aves); soltar.push(aves, ala, matAla);

  let aplauso = 0, proximo = 0;
  const frustum = new T.Frustum(), mv = new T.Matrix4(), q = new T.Vector3();
  return {
    sonidos: sonidos(() => aplauso), get tiempo() { return uT.value; },
    escena, vistas, ficha, macizo, techo, actores, bandadas, asientos,
    radio: 62, centro: new T.Vector3(0, 4, 5),
    aplaudir(s = 6) { proximo = max(proximo, uT.value + s); },
    actualiza(dt, camara) {
      const t = (uT.value += dt), u = t % CICLO; if (u > 38.6 && u < 40) proximo = max(proximo, t + 5.5);
      aplauso = mezcla(aplauso, t < proximo ? 1 : 0, 1 - Math.exp(-dt * 2.2)); uAplauso.value = aplauso;
      mv.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); frustum.setFromProjectionMatrix(mv);
      const zoom = lod * min(1.6, 40 / camara.fov);
      for (const b of bandadas) b.actualiza(camara.position, zoom, frustum);
      for (const a of actores) { a.gesto(a, t); a.detalle(a.g.position.distanceTo(camara.position) > 17 * zoom ? 1 : 0); }
      for (let i = 0; i < 14; i++) { const w = t * 0.16 + (i % 7) * 0.09 + (i > 6 ? 3 : 0), r = 26 + 7 * sin(i * 2.1), y = 24 + 2.5 * sin(i * 1.7 + t * 0.3); q.set(r * cos(w) + (i % 3) * 1.3, y, 6 + r * sin(w)); dum.position.copy(q); dum.rotation.set(0, -w, 0.3); dum.scale.setScalar(1.25); dum.updateMatrix(); aves.setMatrixAt(i, dum.matrix); } aves.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      for (const b of bandadas) b.dispose(); for (const a of actores) a.dispose(); for (const x of soltar) x.dispose?.();
      escena.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); }); for (const l of tallas.values()) for (const g of l) g.dispose(); for (const m of Object.values(mats)) m.dispose();
    },
  };
}
const respiro = () => new Promise((r) => setTimeout(r, 0));
