// Lo que sigue más allá del tablero: la misma agua, el muelle que continúa, la ciudad a oscuras y los montes de la bocana.
// [D] plantas, alturas y terreno de la ciudad de hoy (velada-ciudad.js); [H] qué ventanas están encendidas, los colores y lo que ha cambiado desde 1972.
import { lejania, lin, tubo, grupo, T } from './aire.js';
import { REJA, SUELO, CASAS } from './velada-ciudad.js';
import { receta, luces } from './velada-agua.js';
import { B, CANTIL, AGUA, LUNA, MURALLA } from './velada-datos.js';
const { sin, abs, floor, min, max } = Math, azar = (n) => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
// Altura del terreno real, suavizada junto al tablero para que case con él
const crudo = (x, z) => { const u = min(REJA.nx - 1.001, max(0, (x - REJA.x0) / REJA.paso)), v = min(REJA.nz - 1.001, max(0, (z - REJA.z0) / REJA.paso)), i = floor(u), j = floor(v), f = u - i, g = v - j, h = (a, b) => SUELO[b * REJA.nx + a] / 10; return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; };
const suelo = (x, z) => { const k = abs(x) < B[1] + 24 ? min(1, max(0, (B[2] - z) / 26 + max(0, abs(x) - B[1]) / 24)) : 1, borde = x > MURALLA.x ? MURALLA.y : 0; return borde * (1 - k) + max(x > MURALLA.x + 30 && z > -110 ? 8.2 : 0, crudo(x, z)) * k; };
// Pie de la Muralla del Mar hacia levante
const PIE = [[74, -51.8], [96, -46], [128, -46], [160, -48], [192, -58], [222, -74], [256, -90], [290, -100], [336, -104]], pieDe = (x) => { let i = 0; while (i < PIE.length - 2 && x > PIE[i + 1][0]) i++; const [a, b] = [PIE[i], PIE[i + 1]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
export function alrededores({ A, escena, mats, U, soltar }) {
  const L = 620, k = lin(0x4a453c), pie = lin(0xa3957c), bom = [], X = 300; let agua; const antes = new Set(escena.children);
  const lejos = lejania(A, escena, mats, { borde: B, y: -0.05, alto: 420, dentro: [420, 560], llano: false, niebla: 0.05, montes: [[20, -430, 420, 110, 34, 7], [-500, -40, 150, 190, 120, 1], [-262, 250, 130, 130, 104, 5], [268, 262, 130, 126, 90, 8]], dibuja: (O, M, Fo) => {
    agua = M.aguaF = Fo(0xffffff, receta(U, LUNA)); M.casaN = Fo(0xffffff, { strokes: 0.3, tone: 0.3, bump: 0.3, rough: 0.9, key: 'casaN', vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl; float azarV(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }', fragmentColor: '{ vec2 id=floor(vPl/vec2(2.7,3.2)), f=fract(vPl/vec2(2.7,3.2))*vec2(2.7,3.2)-vec2(1.35,0.); float hu=step(abs(f.x),.5)*step(.8,f.y)*step(f.y,2.5), s=azarV(id+3.); base*=1.-.6*hu; gEmi=vec3(1.,.66,.34)*hu*step(.86,s)*(.08+.30*azarV(id+9.)); }' });
    const q = (m, a, b, c, d, y, col) => O.quad(m, [a, y, d], [b, y, d], [b, y, c], [a, y, c], col); q('fondoT', -L, L, -L, B[2] - 0.02, -0.05, k); q('aguaF', -L, L, B[3], L, AGUA, 1);
    for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-L, B[0]] : [B[1], L]; q('aguaF', a, b, CANTIL, B[3], AGUA, 1); q('fondoT', a, b, B[2] - 0.02, CANTIL - 1.3, -0.02, k); O.quad('fondoT', [a, -3, CANTIL], [b, -3, CANTIL], [b, -0.05, CANTIL], [a, -0.05, CANTIL], pie); q('fondoT', a, b, CANTIL - 1.3, CANTIL, 0.04, pie); }
    // El suelo sube hacia el cerro de la Concepción; a levante lo sostiene la Muralla del Mar
    const cm = lin(0x4d463b), malla = (xs, z0, n) => { for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n; j++) { const P = (x, k) => { const z = z0(x) + (-300 - z0(x)) * (k / n); return [x, suelo(x, z), z]; }; O.quad('fondoT', P(xs[i], j), P(xs[i + 1], j), P(xs[i + 1], j + 1), P(xs[i], j + 1), cm); } }, tira = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    malla(tira(-336, B[0], 20), () => -30, 22); malla([...tira(B[0], MURALLA.x, 9), ...tira(MURALLA.x + 0.05, B[1], 4)], () => B[2] - 0.03, 18); malla(tira(B[1], 336, 22), pieDe, 20);
    for (let i = 0; i < PIE.length - 1; i++) { const [a, b] = [PIE[i], PIE[i + 1]], ya = suelo(...a) + 1, yb = suelo(...b) + 1; O.quad('fondoT', [a[0], -0.1, a[1] + 0.9], [b[0], -0.1, b[1] + 0.9], [b[0], yb, b[1]], [a[0], ya, a[1]], lin(0xb7a682)); }
    // Las casas que hay de verdad detrás del Ayuntamiento, en la calle Real y sobre la muralla
    CASAS.forEach(([h, piedra, ...q], n) => { const p = []; for (let i = 0; i < q.length; i += 2) p.push([q[i], q[i + 1]]); const ys = p.map((v) => suelo(...v)), y0 = min(...ys) - 0.4, y1 = ys.reduce((a, b) => a + b, 0) / ys.length + h, c = lin(piedra ? 0xa8997a : [0x8d7c62, 0x82705a, 0x978a74, 0x7a6b5c, 0x877460][n % 5]), des = 40 * azar(n);
      p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) return; O.quad(piedra ? 'fondoT' : 'casaN', [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], c, 1, [[des, y0 - y1], [des + l, y0 - y1], [des + l, 0], [des, 0]]); });
      for (const [i, j, k] of T.ShapeUtils.triangulateShape(p.map((v) => new T.Vector2(...v)), [])) { const P = (m) => [p[m][0], y1, p[m][1]]; const [A1, B1, C1] = [P(i), P(j), P(k)], sube = (B1[2] - A1[2]) * (C1[0] - A1[0]) - (B1[0] - A1[0]) * (C1[2] - A1[2]) > 0; O.quad('fondoT', A1, sube ? B1 : C1, sube ? C1 : B1, sube ? C1 : B1, lin(0x8a6a54)); } });
  } }); soltar.push(lejos);
  // Farolas del muelle que se aleja, luces de la bocana y farolas de lo alto de la muralla
  grupo(mats, escena, (O) => { for (const s of [-1, 1]) for (let x = 88; x < X; x += 24) { tubo(O, 'hierro', [[s * x, 0, 34], [s * x, 5, 34]], 0.07, 5, lin(0x2d3033)); bom.push([s * x, 5.1, 34, 0xffdca0, 4]); } });
  for (let x = 84; x < 330; x += 22) bom.push([x, suelo(x, pieDe(x) - 5) + 4.6, pieDe(x) - 5, 0xffc27a, 2.6]); bom.push([-168, 9, 262, 0x50ff80, 6], [172, 9, 268, 0xff5038, 6]);
  const p = luces(bom, { value: 1 }, { radio: 0.05, k: 5, minimo: 1.2 }); escena.add(p); soltar.push(p.geometry, p.material); void abs; void T;
  return { lejos, agua: () => agua, grupos: escena.children.filter((o) => !antes.has(o)) };
}
