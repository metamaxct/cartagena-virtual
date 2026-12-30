// Lo que sigue más allá del tablero: la misma agua, el muelle que continúa, la ciudad a oscuras y los montes de la bocana.
// [F] el puerto entre montes y la ciudad detrás; [H] cada casa: son bultos con alguna ventana encendida, no edificios concretos.
import { lejania, lin, tubo, grupo, T } from './aire.js';
import { receta, luces } from './velada-agua.js';
import { B, CANTIL, AGUA, LUNA } from './velada-datos.js';
const { sin, abs, floor } = Math, azar = (n) => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
export function alrededores({ A, escena, mats, U, soltar }) {
  const L = 620, k = lin(0x4a453c), pie = lin(0xa3957c), bom = [], X = 300; let agua; const antes = new Set(escena.children);
  const lejos = lejania(A, escena, mats, { borde: B, y: -0.05, alto: 420, dentro: [420, 560], llano: false, niebla: 0.05, montes: [[20, -390, 330, 110, 46, 7], [-300, -90, 120, 130, 88, 1], [300, -230, 130, 110, 60, 3], [-262, 250, 130, 130, 104, 5], [268, 262, 130, 126, 90, 8]], dibuja: (O, M, Fo) => {
    agua = M.aguaF = Fo(0xffffff, receta(U, LUNA)); M.casaN = Fo(0xffffff, { strokes: 0.3, tone: 0.3, bump: 0.3, rough: 0.9, key: 'casaN', vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl; float azarV(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }', fragmentColor: '{ vec2 id=floor(vPl/vec2(2.7,3.2)), f=fract(vPl/vec2(2.7,3.2))*vec2(2.7,3.2)-vec2(1.35,0.); float hu=step(abs(f.x),.5)*step(.8,f.y)*step(f.y,2.5), s=azarV(id+3.); base*=1.-.6*hu; gEmi=vec3(1.,.66,.34)*hu*step(.80,s)*(.10+.34*azarV(id+9.)); }' });
    const q = (m, a, b, c, d, y, col) => O.quad(m, [a, y, d], [b, y, d], [b, y, c], [a, y, c], col); q('fondoT', -L, L, -L, B[2] - 0.02, -0.05, k); q('aguaF', -L, L, B[3], L, AGUA, 1);
    for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-L, B[0]] : [B[1], L]; q('aguaF', a, b, CANTIL, B[3], AGUA, 1); q('fondoT', a, b, B[2] - 0.02, CANTIL - 1.3, -0.02, k); O.quad('fondoT', [a, -3, CANTIL], [b, -3, CANTIL], [b, -0.05, CANTIL], [a, -0.05, CANTIL], pie); q('fondoT', a, b, CANTIL - 1.3, CANTIL, 0.04, pie); }
    // Manzanas de la ciudad, por detrás del Ayuntamiento y de la muralla
    for (let f = 0; f < 5; f++) for (let i = 0, x = -196 + 9 * f; x < 196; i++) { const n = f * 57 + i, w = 11 + 9 * azar(n), z = -98 - f * 23 - 6 * azar(n + 0.3), g = 13 + 4 * azar(n + 0.6), h = 9.6 + 3.2 * floor(3 * azar(n + 0.9)) + f * 1.6, c = lin([0xb9a27e, 0xa98d6c, 0xc4b498, 0x9c8672, 0xb08f78][n % 5]), x1 = x + w; const cara = (p, r, l) => O.quad('casaN', [p[0], -0.1, p[1]], [r[0], -0.1, r[1]], [r[0], h, r[1]], [p[0], h, p[1]], c, 1, [[0, 0], [l, 0], [l, h], [0, h]]); cara([x, z], [x1, z], w); cara([x1, z], [x1, z - g], g); cara([x, z - g], [x, z], g); O.quad('fondoL', [x, h, z], [x1, h, z], [x1, h, z - g], [x, h, z - g], lin(0x5a4a3e)); x = x1 + (azar(n + 0.2) > 0.72 ? 7 : 0.4); }
    // Y a los lados, las que miran al muelle
    for (const s of [-1, 1]) for (let i = 0, x = 108; x < (s > 0 ? 300 : 176); i++) { const n = 900 + i * 7 + s * 40, w = 12 + 9 * azar(n), z = -34 - 8 * azar(n + 0.3) - (x - 108) * 0.12, h = 9.6 + 3.2 * floor(3 * azar(n + 0.9)), c = lin([0xb9a27e, 0xa98d6c, 0xc4b498, 0x9c8672][i % 4]), X0 = s > 0 ? x : -x - w, X1 = X0 + w, g = 15; const cara = (p, r, l) => O.quad('casaN', [p[0], -0.1, p[1]], [r[0], -0.1, r[1]], [r[0], h, r[1]], [p[0], h, p[1]], c, 1, [[0, 0], [l, 0], [l, h], [0, h]]); cara([X0, z], [X1, z], w); cara([X1, z], [X1, z - g], g); cara([X0, z - g], [X0, z], g); O.quad('fondoL', [X0, h, z], [X1, h, z], [X1, h, z - g], [X0, h, z - g], lin(0x5a4a3e)); x += w + (azar(n + 0.2) > 0.7 ? 8 : 0.4); }
  } }); soltar.push(lejos);
  // Farolas del muelle que se aleja, luces de la bocana y del barrio de pescadores
  grupo(mats, escena, (O) => { for (const s of [-1, 1]) for (let x = 88; x < X; x += 24) { tubo(O, 'hierro', [[s * x, 0, 34], [s * x, 5, 34]], 0.07, 5, lin(0x2d3033)); bom.push([s * x, 5.1, 34, 0xffdca0, 4]); } });
  for (let i = 0; i < 46; i++) bom.push([110 + 180 * azar(i), 3.4, 22 - 40 * azar(i + 0.7), 0xffc27a, 1.6 + 1.6 * azar(i + 0.1)]); bom.push([-168, 9, 262, 0x50ff80, 6], [172, 9, 268, 0xff5038, 6]);
  const p = luces(bom, { value: 1 }, { radio: 0.05, k: 5, minimo: 1.2 }); escena.add(p); soltar.push(p.geometry, p.material); void abs; void T;
  return { lejos, agua: () => agua, grupos: escena.children.filter((o) => !antes.has(o)) };
}
