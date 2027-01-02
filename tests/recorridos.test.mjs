// Recorridos guiados e idiomas de las maquetas
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { catalogo, epocas, conRecorrido } from '../src/diorama/catalogo.js';
import { destapadas, monta, frasesDe, dicho, leido, mezcla, dePie } from '../src/diorama/recorrido.js';
import { pagina } from '../src/diorama/idioma.js';
import * as en from '../src/diorama/textos-en.js';
import * as fr from '../src/diorama/textos-fr.js';
import { fichasTraducidas } from '../src/diorama/fichas.js';
import { guion } from '../scripts/recorridos-guion.mjs';
const url = (p) => new URL('../' + p, import.meta.url), lee = (p) => readFileSync(url(p), 'utf8'), LANG = ['es', 'en', 'fr'], llano = (s) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const datosDe = async (id) => { for (const s of ['-datos', '-escena', '-obra', '']) { const f = `src/diorama/${id}${s}.js`; if (existsSync(url(f))) { const m = await import(url(f)); if (m.vistas) { const q = `src/diorama/${id}-ficha.js`; return m.ficha || !existsSync(url(q)) ? m : { ...m, ficha: (await import(url(q))).ficha }; } } } };
// Lo macizo bajo la cámara con la maqueta tal como la abre el visor: el cuarto al que se mira queda destapado, y de cerca se está dentro
const obstaculo = (id, m) => (x, z, p) => {
  const s = Object.entries(m.salas || {}).find(([, s]) => p.t.every((c, i) => c > s.min[i] - 0.6 && c < s.max[i] + 0.6)); if (s && p.d < s[1].d) return -9;
  if (['batel', 'museo', 'arsenal', 'escipion', 'anfiteatro', 'fortuna', 'minas', 'canton', 'peral', 'molinete', 'refugio', 'estacion', 'cabo', 'marmenor', 'socorro', 'sanpedro', 'resucitado', 'ciega', 'bizantina', 'catedral', 'galeras', 'marina', 'pecio', 'lucia', 'sanfrancisco', 'icue', 'campo', 'alfonsi', 'refineria', 'aviones', 'victoria', 'bahia', 'riada', 'sangines', 'peste', 'excavacion', 'salazones', 'asamblea', 'sierra', 'felipe', 'darsena', 'almarjal', 'baluarte', 'atalaya', 'espias', 'cavite', 's80', 'velada', 'piedad', 'ramos'].includes(id)) return m.macizo(x, z, !p.abre); return s ? m.macizo(x, z, ['foro', 'termas', 'palacio'].includes(id) ? true : { [s[0]]: true }) : m.macizo(x, z);
};

test('todo lo que se lee en las maquetas está en español, inglés y francés', async () => {
  const claves = Object.keys(pagina.es); for (const l of ['en', 'fr']) { assert.deepEqual(Object.keys(pagina[l]), claves, l); for (const k of claves) { if (k !== 'soloEs') assert.ok(pagina[l][k], `${l}.${k}`); assert.deepEqual(pagina[l][k].match(/\{\w+\}/g), pagina.es[k].match(/\{\w+\}/g), `${l}.${k}`); } }
  for (const f of ['diorama.html', 'miniatura.html']) for (const [, k] of lee(f).matchAll(/data-(?:t|etiqueta)="(\w+)"/g)) assert.ok(k in pagina.es, `${f}: ${k}`);
  const fuente = readdirSync(url('src/diorama')).filter((f) => f.endsWith('.js') && !/^(textos|idioma)/.test(f)).map((f) => lee('src/diorama/' + f)).join('\n');
  const avisos = [...fuente.matchAll(/(?:avisar\(|levanta: |R\.levanta \|\| )'([^']+)'/g)].map((m) => m[1]), botones = [...fuente.matchAll(/(?:boton|capa): \{ texto: '([^']+)'/g)].map((m) => m[1]); assert.ok(avisos.length > 40 && botones.length >= 15, `${avisos.length} ${botones.length}`);
  for (const [l, t] of [['En', en], ['Fr', fr]]) {
    for (const a of avisos) assert.ok(t['avisos' + l][a], `${l}: ${a}`); for (const b of botones) assert.ok(t['botones' + l][b], `${l}: ${b}`);
    for (const e of epocas) assert.ok(t['catalogo' + l][e.id].nombre && t['catalogo' + l][e.id].fechas, e.id);
    for (const d of catalogo) { const c = t['catalogo' + l][d.id]; assert.ok(c.nombre && c.fecha && c.texto, d.id); assert.deepEqual(Object.keys(t['vistas' + l][d.id]), Object.keys((await datosDe(d.id)).vistas), `${l} ${d.id}`); }
  }
});
test('cada maqueta con recorrido tiene guion, ficha y voz en los tres idiomas', async () => {
  for (const id of conRecorrido) {
    const { recorrido } = await import(url(`src/diorama/recorridos/${id}.js`)), { ficha } = await datosDe(id), frases = frasesDe(recorrido);
    for (const l of ['en', 'fr']) for (const k of ['documentado', 'interpretado', 'imaginado', 'fuentes']) assert.equal(fichasTraducidas[id][l][k].length, ficha[k].length, `${id} ${l} ${k}`);
    for (const e of recorrido) { assert.ok(LANG.every((l) => e.titulo[l]), e.id); assert.equal(e.planos[0].en, 0, e.id); for (const p of e.planos) assert.ok(p.en < e.frases.length, e.id); }
    for (const f of frases) { for (const l of LANG) { assert.ok(f[l] && f[l].length <= 125, `${f[l]?.length} ${f[l]}`); assert.doesNotMatch(dicho(f, l), /\d/, 'las cifras se escriben para la voz: ' + dicho(f, l)); } assert.equal(llano(leido(f.cora)), llano(dicho(f, 'es')), 'el guion de ElevenLabs dice otra cosa'); for (const [, t] of f.cora.matchAll(/\[([^\]]+)\]/g)) assert.ok(['softly', 'quietly', 'whispers', 'slowly', 'curious', 'awe', 'excited', 'mischievously', 'sorrowful', 'chuckles', 'pause', 'short pause', 'warmly', 'playfully', 'happy', 'surprised', 'dramatically', 'sighs'].includes(t), t); }
    for (const l of LANG) {
      const t = JSON.parse(lee(`assets/dioramas/voz/${id}-${l}.json`)); assert.equal(t.frases.length, frases.length, `${id} ${l}`); assert.ok(t.dur > 165 && t.dur < 260, `${id} ${l}: ${t.dur} s`); assert.ok(statSync(url(`assets/dioramas/voz/${id}-${l}.mp3`)).size > t.dur * 7000, 'pista cortada');
      t.frases.forEach(([a, b], i) => { assert.ok(b > a && a >= (t.frases[i - 1]?.[1] ?? 0) && b <= t.dur, `${l} ${i}`); const cps = frases[i][l].length / (b - a + 0.47); /* se ve 0,12 s antes y 0,35 después: monta().frase */ assert.ok(cps < 22, `${l}: subtítulo demasiado rápido (${cps.toFixed(1)}) ${frases[i][l]}`); });
    }
    assert.equal(lee(`docs/guiones/${id}-elevenlabs.md`).replace(/\r/g, ''), await guion(id), `node scripts/recorridos-guion.mjs ${id}`);
  }
});
test('la cámara del recorrido va suave y no se mete en la piedra', async () => {
  for (const id of conRecorrido) {
    const { recorrido } = await import(url(`src/diorama/recorridos/${id}.js`)), m = await datosDe(id), alto = m.macizo && obstaculo(id, m);
    for (const l of LANG) for (const aspecto of [16 / 9, 0.46]) {
      const G = monta(recorrido, JSON.parse(lee(`assets/dioramas/voz/${id}-${l}.json`))), ojo = (p) => { const d = p.d * Math.max(1, Math.min(1.6 / aspecto, p.tope)); return [p.t[0] + d * Math.sin(p.a) * Math.cos(p.b), p.t[1] + d * Math.sin(p.b), p.t[2] + d * Math.cos(p.a) * Math.cos(p.b), d]; }; let antes, vAntes = 0, malo = 0, peor = '';
      for (let t = 0; t < G.dur; t += 0.05) {
        const p = aspecto < 1 ? dePie(G.pose(t)) : G.pose(t), e = ojo(p); assert.ok([...e, ...p.t].every(Number.isFinite)); { const H = G.planos[G.plano(t)].hora; if (H && m.sitioDe) m.dato.t = H[0]; } if (m.macizo) { const falta = alto(e[0], e[2], { t: p.t, d: e[3], abre: G.planos[G.plano(t)].abre }) + Math.min(0.55, 0.12 * e[3]) - e[1]; if (falta > malo) { malo = falta; peor = `${l} ${aspecto.toFixed(1)} t=${t.toFixed(1)} escena ${recorrido[G.escena(t)].id}`; } }
        if (G.velo(t) >= 1) antes = vAntes = null; // el cambio de plano, tapado por el fundido
        if (antes) { const v = Math.hypot(e[0] - antes[0], e[1] - antes[1], e[2] - antes[2]) / 0.05 / Math.max(6, e[3]); assert.ok(v < 2.6 && (vAntes === null || Math.abs(v - vAntes) < 0.35), `${id}: salto en ${l} t=${t.toFixed(2)}: ${v.toFixed(2)}`); vAntes = v; } antes = e;
      }
      assert.ok(malo < 2.5, `${id}: la cámara tendría que subir ${malo.toFixed(1)} m: ${peor}`);
      for (let i = 0; i < G.frases.length; i++) assert.equal(G.frase(G.tiempos[i][0] + 0.1), i); assert.equal(G.escena(0), 0); assert.equal(G.escena(G.dur), recorrido.length - 1);
    }
  }
});
test('el giro entre planos va por el camino corto', () => { const a = { t: [0, 0, 0], a: 3, b: 0, d: 4 }, b = { t: [2, 0, 0], a: -3, b: 0, d: 16 }, m = mezcla(a, b, 0.5); assert.ok(Math.abs(m.a - Math.PI) < 1e-9); assert.ok(Math.abs(m.d - 8) < 1e-9); });
test('ningún tejado se quita y se pone de camino entre dos planos', async () => {
  for (const id of conRecorrido) {
    const { recorrido } = await import(url(`src/diorama/recorridos/${id}.js`)), salas = Object.entries((await datosDe(id)).salas || {}).filter(([, s]) => s.min[0] < 800), grupo = (n) => (['palacio', 'puertas'].includes(id) ? 'todo' : id === 'termas' && n !== 'porticoN' ? 'baños' : n);
    for (const l of LANG) for (const aspecto of [16 / 9, 0.46]) {
      const G = monta(recorrido, JSON.parse(lee(`assets/dioramas/voz/${id}-${l}.json`))), desde = {};
      for (let t = 0; t < G.dur; t += 1 / 30) { const A = new Set([...destapadas(G.pose(t).mira, salas, aspecto)].map(grupo)); for (const g of new Set(salas.map(([n]) => grupo(n)))) { const v = !!G.planos[G.plano(t)].abre || A.has(g); if (desde[g]?.v === v) continue; assert.ok(!desde[g] || t - desde[g].t > 1.5 || desde[g].t === 0, `${id} ${l} ${aspecto.toFixed(2)}: ${g} cambia dos veces en t=${t.toFixed(2)}`); desde[g] = { v, t }; } }
    }
  }
  const { recorrido } = await import(url('src/diorama/recorridos/palacio.js')), S = Object.entries((await datosDe('palacio')).salas), G = monta(recorrido, JSON.parse(lee('assets/dioramas/voz/palacio-es.json')));
  assert.ok(!destapadas(G.pose(G.escenas[7] + 6).mira, S).size, 'la galería se ve desde dentro, con su techo'); assert.equal(destapadas(G.pose(G.dur - 1).mira, S).size, 0);
});
