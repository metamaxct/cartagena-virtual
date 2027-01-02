// Las siete maquetas de diciembre de 2026, las dos plazas y el Campo: terreno, cámaras, encuadre, tallas, sonidos, ficha y textos
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { PerspectiveCamera, Vector3 } from '../vendor/three.module.js';
import { ganancia } from '../src/diorama/sonido.js';
import { cabe, dioramas } from '../src/diorama/visor.js';
import { catalogo } from '../src/diorama/catalogo.js';
import { catalogoEn } from '../src/diorama/textos-en.js';
import { catalogoFr } from '../src/diorama/textos-fr.js';
import { nuevas } from '../src/diorama/fichas-nuevas.js';
import { unpack } from '../src/diorama/piezas.js';
const { abs, sin, cos, PI, max } = Math, lee = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const EPOCA = { ciega: 'romana', bizantina: 'spania', catedral: 'hoy', galeras: 'austrias', marina: 'ilustrada', pecio: 'hoy', lucia: '1899', sanfrancisco: 'hoy', icue: 'hoy', alfonsi: 'castellana', refineria: 'xx', bahia: 'xx', victoria: 'prehistoria', aviones: 'prehistoria', peste: 'austrias', excavacion: 'xx', salazones: 'romana', s80: 'hoy', cavite: '1899', espias: '1899', atalaya: 'ilustrada', baluarte: 'ilustrada', almarjal: '1899', darsena: 'ilustrada', felipe: 'austrias', sierra: 'xix', asamblea: 'xx', campo: '1899' }, PAQUETE = { bahia: 'refineria', sanfrancisco: 'plazas', icue: 'plazas' }, JUNTAS = { bahia: ['refineria', 'bahia'], sanfrancisco: ['sanfrancisco', 'icue'], icue: ['sanfrancisco', 'icue'] };
// Datos que no pueden desaparecer de cada ficha
const DATO = { bahia: /75 hectáreas/, victoria: /3\.530 toneladas/, ciega: /reticulatum/, bizantina: /Spania/, catedral: /Beltrí/, galeras: /diez galeras/, marina: /1\.492/, pecio: /8,10/, lucia: /1834/, sanfrancisco: /Coquillat/, icue: /Manuel Ardil/, alfonsi: /1272/, refineria: /447 viviendas/, aviones: /dos Glycymeris y una Acanthocardia/, peste: /27 de julio/, excavacion: /1,81/, asamblea: /3 de febrero de 1992/, sierra: /583 malacates/, felipe: /dos días a la semana/, darsena: /30 pies de rey/, almarjal: /1.882 personas/, baluarte: /casi cinco kilómetros/, atalaya: /242 metros/, espias: /víspera del Corpus/, cavite: /9 de noviembre de 1923/, s80: /30 de noviembre de 2023/, salazones: /49 tumbas/, campo: /224 molinos/ };
for (const id of Object.keys(EPOCA)) {
  const D = await import(`../src/diorama/${id}-datos.js`), { ficha } = await import(`../src/diorama/${id}-ficha.js`), { sonidos } = await import(`../src/diorama/${id}-sonido.js`);
  const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${PAQUETE[id] || id}.bin.gz`, import.meta.url))), M = new Map(unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
  test(`${id}: el terreno es finito y está por encima del tablero`, () => { const [a, c, d, e] = D.B; for (let x = a; x <= c; x += 1) for (let z = d; z <= e; z += 1) { const y = (D.suelo || D.alt || D.pisa)(x, z); assert.ok(Number.isFinite(y) && y > D.BASE + 0.5, `${x} ${z} ${y}`); assert.ok(Number.isFinite(D.macizo(x, z))); } });
  test(`${id}: ninguna vista nace dentro de algo macizo`, () => { for (const [k, w] of Object.entries(D.vistas)) for (const v of [w, { ...w, ...w.vertical }]) { if (D.sitioDe && v.momento) D.dato.t = v.momento[0] + 0.5; const x = v.t[0] + v.d * sin(v.a) * cos(v.b), y = v.t[1] + v.d * sin(v.b), z = v.t[2] + v.d * cos(v.a) * cos(v.b); assert.ok(y > D.macizo(x, z, !v.abre) + 0.2, `${k} ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)} contra ${D.macizo(x, z, !v.abre).toFixed(1)}`); } });
  test(`${id}: al girar, la maqueta entera cabe en la pantalla ancha y en la vertical`, () => { const c = D.vistas.conjunto, puntos = D.silueta; for (const [v, aspecto] of [[c, 1.7], [{ ...c, ...c.vertical }, 0.46]]) for (let a = 0; a < 2 * PI; a += 0.1) { const d = cabe(puntos, v.t, a, v.b, 36, aspecto), cam = new PerspectiveCamera(36, aspecto, 1, 4000); cam.position.set(v.t[0] + d * sin(a) * cos(v.b), v.t[1] + d * sin(v.b), v.t[2] + d * cos(a) * cos(v.b)); cam.lookAt(...v.t); cam.updateMatrixWorld(); for (const p of puntos) { const q = new Vector3(...p).project(cam); assert.ok(max(abs(q.x), abs(q.y)) < 1.001); } } });
  test(`${id}: las tallas están completas y no sobra ninguna`, () => { const e = (JUNTAS[id] || [id]).flatMap((d) => ['escena', 'datos', 'obra'].map((n) => lee(`../src/diorama/${d}-${n}.js`))).join(''), sobran = []; for (const [k, v] of M) { assert.ok(v.length > 0, k); if (!e.includes(`'${k}'`)) sobran.push(k); } assert.deepEqual(sobran, []); });
  test(`${id}: cada sonido es finito, no satura y cierra el bucle`, () => { const cam = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 4, 20, 1]; for (const c of sonidos()) { const { g, pan } = ganancia({ ...c, nivel: undefined }, cam); assert.ok(g > 0 && abs(pan) <= 1, c.id); const { datos: d } = c.crea(); let pico = 0, s = 0, salto = 0; for (let i = 0; i < d.length; i++) { if (!Number.isFinite(d[i])) assert.fail(c.id); pico = max(pico, abs(d[i])); s += d[i] ** 2; if (i) salto = max(salto, abs(d[i] - d[i - 1])); } const rms = Math.sqrt(s / d.length); assert.ok(pico < 0.98 && rms > 0.005, `${c.id} pico ${pico.toFixed(2)} rms ${rms.toFixed(3)}`); assert.ok(abs(d[0] - d.at(-1)) <= salto * 1.01, `${c.id}: costura`); } });
  test(`${id}: ficha, catálogo y traducciones`, () => {
    for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) { assert.ok(ficha[k].length, k); for (const l of ['en', 'fr']) assert.equal(nuevas[id][l][k].length, ficha[k].length, `${l} ${k}`); } for (const [, u] of ficha.fuentes) assert.match(u, /^https?:\/\//);
    assert.ok(ficha.imaginado.some((t) => /(Ninguna|Nadie) es un retrato/.test(t))); assert.ok([ficha.documentado, ficha.interpretado].flat().some((t) => DATO[id].test(t)), 'dato'); assert.ok(dioramas[id]); assert.equal(catalogo.find((d) => d.id === id).epoca, EPOCA[id]); for (const c of [catalogoEn, catalogoFr]) assert.ok(c[id].texto);
  });
}
