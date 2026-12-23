import { catalogo } from '../src/diorama/catalogo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { medidas as M, contorno, dentro, piso, macizo, salas, vistas, ficha, paseos, libre, estorbos } from '../src/diorama/foro-datos.js';
import { sonidos, COMPAS, PASO } from '../src/diorama/foro-sonido.js';
import { dice } from '../src/diorama/obra.js';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { cabe } from '../src/diorama/visor.js';
import { unpack } from '../src/diorama/piezas.js';

const casi = (a, b, m) => assert.ok(Math.abs(a - b) < 0.02, `${m}: ${a} y no ${b}`);
test('las terrazas y los edificios respetan las medidas publicadas', () => {
  casi(M.media.x * 2, 28.09, 'ancho de la terraza intermedia'); casi(M.media.z1, 25.38, 'fondo'); casi(M.media.y, 1.71, 'altura'); casi(M.alta.x * 2, 29.39, 'terraza alta'); casi(M.alta.y - M.media.y, 5.82, 'desnivel');
  casi(M.pi.x * 2, 18.2, 'monumento'); casi(M.pi.z1 - M.pi.z0, 5.85, 'fondo del monumento'); assert.equal(M.contrafuertes.length, 6);
  casi(M.templo.x * 2, 13.04, 'podio'); casi(M.templo.z1 - M.templo.z0, 21.15, 'podio'); casi(M.templo.d, 0.9, 'fustes');
  const C = M.curia; casi(C.aula[1] - C.aula[0], 9.34, 'aula'); casi(C.s - C.n, 9.47, 'aula'); casi(M.media.y - C.y, 0.6, 'escalón de la curia'); casi(C.puerta, 2.7, 'puerta'); casi(M.tabernas.ancho, 5.08, 'tabernas');
});
test('se sube de la plaza al templo sin saltos', () => {
  const E = M.escaleras, xe = (E.x0 + E.x1) / 2, sube = (x, a, b) => { let y = piso(x, a); for (let z = a; z > b; z -= 0.05) { const n = piso(x, z); assert.ok(Math.abs(n - y) < 0.09, `x ${x} z ${z.toFixed(2)}: ${y.toFixed(2)} → ${n.toFixed(2)}`); y = n; } return y; };
  assert.equal(piso(0, 50), 0); casi(sube(12.3, 30, 24), M.media.y, 'escalera baja'); casi(sube(xe, 1, -10), M.alta.y, 'escalera alta'); casi(piso(0, 7), M.media.y + M.pi.h, 'sobre el monumento');
});
test('los paseantes esquivan estatuas, bancos y puestos', () => {
  const rutas = paseos(dice(88), 64); assert.equal(rutas.length, 64); assert.ok(!libre(0, 56) && !libre(-8.7, 78.8) && libre(0, 45));
  for (const r of rutas) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; for (let k = 0; k <= 60; k++) { const x = a[0] + ((b[0] - a[0]) * k) / 60, z = a[2] + ((b[2] - a[2]) * k) / 60; assert.ok(!estorbos.some(([c, e, w, d]) => Math.abs(x - c) < w - 0.1 && Math.abs(z - e) < d - 0.1), `${x.toFixed(1)}, ${z.toFixed(1)}`); } }
});
test('ninguna vista nace dentro de un muro', () => {
  for (const [k, v0] of Object.entries(vistas)) for (const v of [v0, { ...v0, ...v0.vertical }]) {
    const sala = Object.values(salas).find((s) => v.t.every((e, i) => e > s.min[i] - 0.6 && e < s.max[i] + 0.6)); if (sala && v.d < sala.d) continue; // la cámara se ciñe a la sala
    const x = v.t[0] + v.d * Math.sin(v.a) * Math.cos(v.b), y = v.t[1] + v.d * Math.sin(v.b), z = v.t[2] + v.d * Math.cos(v.a) * Math.cos(v.b); assert.ok(y > macizo(x, z, !!sala), `${k}: ${y.toFixed(1)} bajo ${macizo(x, z, !!sala).toFixed(1)}`);
  }
  for (const s of Object.values(salas)) for (let i = 0; i < 3; i++) assert.ok(s.min[i] < s.max[i]);
  for (const [x, z] of [[0, -20], [0, 88], [M.augusteum.x, 120], [25, 7]]) assert.ok(macizo(x, z) > 6, `${x}, ${z}`); assert.ok(macizo(30, 7, true) < 2 && macizo(30, 7) > 9);
});
test('al girar, la maqueta entera cabe en la pantalla ancha y en la vertical', () => {
  const puntos = contorno.flatMap(([x, z]) => [[x, -4, z], [x, 9, z]]);
  for (const [v, aspecto] of [[vistas.conjunto, 1.7], [{ ...vistas.conjunto, ...vistas.conjunto.vertical }, 0.46]]) for (let a = 0; a < 6.3; a += 0.1) {
    const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 2000); assert.ok(d > 100 && d + 110 < 900, `${d}`);
    cam.position.set(v.t[0] + d * Math.sin(a) * Math.cos(v.b), v.t[1] + d * Math.sin(v.b), v.t[2] + d * Math.cos(a) * Math.cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld();
    for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(Math.abs(q.x) < 0.96 && Math.abs(q.y) < 0.96, `${a}: ${q.x}, ${q.y}`); }
  }
});
test('todo cabe en la peana', () => {
  const A = M.augusteum, B = M.basilica, C = M.curia; for (const [x, z] of [[-M.portico.x1, 60], [M.portico.x1, 60], [C.x1, C.z0], [-26, 15], [A.x + A.muro, A.z0], [A.x + A.muro, A.fin], [B.x0, B.z1], [0, M.alta.z0], [M.tabernas.ancho * 3.5, M.tabernas.z1]]) assert.ok(dentro(x, z), `${x}, ${z}`); assert.ok(!dentro(50, 40) && contorno.length === 10);
});
test('el paquete de tallas está completo y tiene huesos válidos', () => {
  const b = gunzipSync(readFileSync(new URL('../assets/dioramas/foro.bin.gz', import.meta.url))), piezas = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const vivos = ['sacerdote', 'camilo', 'orador', 'augustal', 'lictor', 'mercader', 'mercadera', 'porteador', 'escriba', 'flautista', 'burro', 'toro', 'perro', 'p_palio', 'p_obrero', 'p_senora', 'p_cantaro', 'p_viejo', 'p_chico', 'c_togado', 'c_manto', 'c_anciano', 'e_togado', 'e_musa', 'm_velado', 'm_principe'];
  for (const n of [...vivos, 'ecuestre', 'victoria', 'antefija', 'antefija2', 'guirnalda', 'paloma', 'capitel', 'roleo', 'cipres', 'olivo', 'mata']) {
    const l = piezas.get(n); assert.ok(l?.length > 1, n); if (vivos.includes(n)) assert.ok(l[0].userData.joints && l[0].attributes.skinIndex, n + ' sin huesos');
    l.forEach((g, i) => { const v = g.attributes.position.count; if (i) assert.ok(g.index.count < l[i - 1].index.count, n); assert.ok(g.index.array.every((k) => k < v), n); if (g.attributes.skinIndex) assert.ok(g.attributes.skinIndex.array.every((k) => k < 11), n); });
  }
});
test('cada sonido es finito, no satura y cierra el bucle sin chasquido', () => {
  for (const c of sonidos()) { const { sr, datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = Math.max(pico, Math.abs(d[i])); s += d[i] ** 2; if (i) salto = Math.max(salto, Math.abs(d[i] - d[i - 1])); }
    const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.9 && rms > 0.015, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(Math.abs(d[0] - d.at(-1)) <= salto * 1.01, c.id + ': costura'); if (c.id === 'tibia') casi(d.length / sr, COMPAS, c.id); if (c.id === 'cascos') casi(d.length / sr, PASO * 16, c.id); }
});
test('la ficha separa lo documentado de lo imaginado y no da por segura la dedicación del templo', () => {
  for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.ok(ficha[k].length, k); for (const [, u] of ficha.fuentes) assert.match(u, /^https:\/\/(doi\.org|www\.regmurcia\.com|puertodeculturas\.cartagena\.es)\//);
  assert.ok(ficha.interpretado.some((t) => /templo/i.test(t))); assert.doesNotMatch(readFileSync(new URL('../src/diorama/foro-obra.js', import.meta.url), 'utf8') + JSON.stringify(ficha), /IOVI|capitolio/i); assert.equal(catalogo.find((d) => d.id === 'foro').nombre, 'Foro y Augusteum');
});
