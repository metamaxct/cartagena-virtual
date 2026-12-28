// Pincel de mentira: pasa por todos los dibujos de un caso y apunta lo que se escribe en el papel. Lo usan las pruebas para que no falte nada por traducir.
import { azar } from './papel.js';
const nada = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nada()), apply: () => nada(), set: () => true });
export function letras(caso) {
  const L = new Set(), pincel = (r, asas = []) => { const p = new Proxy({ r, asas, o: [0, 0, 1, 1], ppu: 1, brillo: null, az: azar(7), x: nada(), c: { width: 100, height: 100 }, en: (x, y, k, fn) => { fn(p); return p; }, gira: (x, y, a, fn) => { fn(p); return p; }, letra: (t) => { L.add(String(t)); return p; }, parrafo: (t, x, y) => { L.add(String(t)); return y; } }, { get: (t, k) => (k in t ? t[k] : () => p), set: (t, k, v) => { t[k] = v; return true; } }); return p; };
  for (const f of caso.pliegos) { const P = f(); for (const q of P.piezas) if (q.lienzo?.arte) { const p = pincel(q.lienzo.r); q.lienzo.arte(p); for (const a of p.asas) L.add(a[3]); } for (const k of ['izq', 'der']) P.pag[k](pincel([0, 1, 0, 1])); }
  return [...L];
}
