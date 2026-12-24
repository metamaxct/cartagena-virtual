// Lee guiones.txt: node scripts/shorts/lee.mjs → JSON con un short por maqueta
import { readFileSync } from 'node:fs';
import { frase } from '../../src/diorama/tomas.js';
export function shorts() {
  const out = [];
  for (const l of readFileSync(new URL('./guiones.txt', import.meta.url), 'utf8').split(/\r?\n/)) {
    if (!l.trim() || l.startsWith('# ')) continue;
    if (l.startsWith('## ')) { const [id, g1, g2, titulo, texto, tags] = l.slice(3).split('|').map((s) => s.trim()); out.push({ id, gancho: [g1, g2], titulo, texto, tags: tags.split(' '), frases: [] }); continue; }
    const i = l.indexOf('|'), f = frase(l.slice(i + 1), '', '');
    out.at(-1).frases.push({ planos: l.slice(0, i).trim().split(/\s+/).map((p) => { const [m, r] = p.includes(':') ? p.split(':') : [out.at(-1).id, p], [r0, voz = ''] = r.split('^'), [r1, mueve] = r0.split('~'), [r2, tope] = r1.split('@'), [q, mas = 0] = r2.split('+'), [e, n = 0] = q.split('.').map(Number); return { m, e, n, mas: +mas, tope: +tope || 0, voz, mueve: mueve ? mueve.split(',').map(Number) : null }; }), cruda: l.slice(i + 1).replace(/\[[^\]]*\]/g, ' ').replace(/\*/g, '').trim(), es: f.es, dicho: f.voz?.es ?? f.es, cora: f.cora });
  }
  return out;
}
if (process.argv[1]?.endsWith('lee.mjs')) console.log(JSON.stringify(shorts()));
