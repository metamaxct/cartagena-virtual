// El vestíbulo y la gran escalera imperial. Se entra por el pórtico (z≈0) y se sube hacia −Z.
// Distribución según las fotos del interior; adornos, cuadros, muebles y colores son interpretación.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { escalera as E } from './palacio-datos.js';
const { sin, cos, PI, abs, min, max, round, hypot, atan2, sqrt } = Math, H = PI / 2;

// ---------- Trazado (matemática pura: también lo usan las rutas) ----------
const SUELO = 0.9, NOBLE = 6.3, Y1 = E.rellano.y, TZ0 = E.tramo.z0, TZ1 = E.tramo.z1, RC = (Y1 - SUELO) / 14, HUELLA = (TZ0 - TZ1) / 11, Y3 = SUELO + 3 * RC;
// Línea de las narices del tramo central
const nariz = (z) => Y3 + RC + ((TZ0 - z) / (TZ0 - TZ1)) * (Y1 - Y3);
// Curva del tramo derecho: sale del costado del rellano hacia +X y llega a la galería mirando a +Z.
const BZ = [[2.2, -18.0], [6.4, -18.2], [4.75, -15.0], [4.5, -12.0]];
const bez = (t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * BZ[0][i] + 3 * u * u * t * BZ[1][i] + 3 * u * t * t * BZ[2][i] + t * t * t * BZ[3][i]); };
const tabla = []; { let s = 0, a = bez(0); for (let i = 0; i <= 240; i++) { const p = bez(i / 240); s += hypot(p[0] - a[0], p[1] - a[1]); tabla.push([s, i / 240]); a = p; } }
const LC = tabla.at(-1)[0];
function curva(s) {
  s = max(0, min(LC, s)); let i = 1; while (i < 240 && tabla[i][0] < s) i++; const [s0, t0] = tabla[i - 1], [s1, t1] = tabla[i], t = t0 + ((t1 - t0) * (s - s0)) / (s1 - s0 || 1);
  const [x, z] = bez(t), a = bez(max(0, t - 0.002)), b = bez(min(1, t + 0.002)), l = hypot(b[0] - a[0], b[1] - a[1]); return { x, z, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l };
}
const NC = E.curvos.n, RK = (NOBLE - Y1) / NC, ancho = (s) => E.curvos.w + 1.0 * max(0, 1 - s / (0.3 * LC)) ** 2;
// Punto a distancia s y desplazado «off» (positivo: hacia el hueco central)
const lado = (s, off) => { const c = curva(s); return [c.x - c.tz * off, c.z + c.tx * off]; };
const lineaC = (s) => Y1 + RK * 0.7 + (s / LC) * (NOBLE - Y1);

export const rutaEscalera = (() => {
  const r = [[0.7, SUELO, -3], [0.7, SUELO, -11.0], [0.7, SUELO + RC, -11.4], [0.7, SUELO + 2 * RC, -11.8], [0.7, Y3, -12.2]];
  for (let j = 0; j < 11; j++) r.push([0.7, Y3 + (j + 1) * RC, TZ0 - (j + 0.5) * HUELLA]);
  r.push([0.7, Y1, -17.0], [1.2, Y1, -17.8]);
  for (let i = 0; i <= NC; i++) { const c = curva((i / NC) * LC); r.push([c.x, Y1 + i * RK, c.z]); }
  r.push([4.5, NOBLE, -11]); return r;
})();
export const rutaBaja = rutaEscalera.map(([x, y, z]) => [-x, y, z]).reverse();

// Vidriera central: escudo con corona mural, castillo sobre peña y mar, entre laureles (dibujo propio)
function vitral(g) {
  const poli = (col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.stroke(); };
  g.fillStyle = '#e9e6d2'; g.fillRect(0, 0, 384, 480); g.strokeStyle = '#4a4438'; g.lineWidth = 2; for (let i = 0; i <= 384; i += 48) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 480); g.stroke(); } for (let i = 0; i <= 480; i += 48) { g.beginPath(); g.moveTo(0, i); g.lineTo(384, i); g.stroke(); }
  g.strokeStyle = '#d9a12c'; g.lineWidth = 14; g.strokeRect(8, 8, 368, 464); g.strokeStyle = '#3a2a1c'; g.lineWidth = 3;
  for (const d of [-1, 1]) for (let i = 0; i < 15; i++) { const a = 0.15 + i * 0.165, x = 192 + d * 148 * Math.sin(a), y = 290 + 148 * Math.cos(a) * 0.98; for (const e of [-1, 1]) { g.fillStyle = i % 2 ? '#3f7a34' : '#5b9440'; g.beginPath(); g.ellipse(x + e * 12, y, 9, 21, d * (-a + e * 0.5), 0, 7); g.fill(); g.stroke(); } }
  poli('#d9a12c', [[88, 150], [296, 150], [296, 310], [270, 370], [192, 412], [114, 370], [88, 310]]);
  poli('#b92a22', [[106, 168], [278, 168], [278, 306], [256, 355], [192, 390], [128, 355], [106, 306]]);
  poli('#2a62b0', [[128, 320], [256, 320], [240, 356], [192, 382], [144, 356]]); g.strokeStyle = '#cfe4ff'; for (const y of [334, 350]) { g.beginPath(); for (let x = 142; x <= 242; x += 20) g.quadraticCurveTo(x + 5, y - 8, x + 20, y); g.stroke(); } g.strokeStyle = '#3a2a1c';
  poli('#6c8a3a', [[124, 322], [156, 282], [178, 292], [212, 270], [236, 296], [260, 322]]);
  poli('#f0d070', [[152, 286], [152, 226], [168, 226], [168, 242], [180, 242], [180, 202], [204, 202], [204, 242], [216, 242], [216, 226], [232, 226], [232, 286]]);
  for (const [x, y] of [[186, 216], [160, 252], [224, 252], [192, 262]]) { g.fillStyle = '#5a1a12'; g.fillRect(x - 4, y, 9, 18); }
  poli('#d9a12c', [[104, 146], [104, 112], [280, 112], [280, 146]]);
  for (let i = 0; i < 5; i++) { const x = 110 + i * 37, h = i % 2 ? 30 : 46; poli('#e8b840', [[x, 112], [x, 112 - h], [x + 7, 112 - h], [x + 7, 112 - h + 9], [x + 17, 112 - h + 9], [x + 17, 112 - h], [x + 24, 112 - h], [x + 24, 112]]); g.fillStyle = '#7a2018'; g.fillRect(x + 8, 126, 9, 12); }
  poli('#b92a22', [[132, 422], [192, 436], [252, 422], [262, 448], [192, 462], [122, 448]]);
}

// ---------- Materiales propios ----------
function materiales(mats, soltar, luz) { // luz: refuerzo cuando no hay focos (calidad ligera)
  const c = (h) => new T.Color(h).multiplyScalar(1.634);
  // Luz de interior fingida: el material devuelve un poco de su propio color, en cálido.
  const calido = (n, k0, op) => { const k = k0 * luz, m = painted({ strokes: 0.6, tone: 0.34, rough: 0.45, sombra2: true, ...op }), antes = m.onBeforeCompile, fk = m.customProgramCacheKey();
    m.customProgramCacheKey = () => fk + 'esc' + k; m.onBeforeCompile = (s) => { antes(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.76,.52)*${k.toFixed(3)};`); }; mats[n] = m; return m; };
  calido('esc_muro', 0.13, { color: c(0xd9cdbd), veins: 0.12, rough: 0.6 });
  calido('esc_gris', 0.17, { color: c(0xd6ccc4), veins: 0.45, rough: 0.55 });
  calido('esc_marmol', 0.12, { color: c(0xe4d3b4), veins: 0.45, rough: 0.28, env: 1.3 });
  calido('esc_talla', 0.11, { color: c(0xe0caa4), strokes: 1.2, hondo: 0.75, veins: 0.2, key: 'escT' });
  calido('esc_columna', 0.12, { color: c(0xdcc198), veins: 0.85, rough: 0.24, env: 1.4, strokes: 0.8, tone: 0.45 });
  calido('esc_oscuro', 0.06, { color: c(0x4a4d58), veins: 0.7, rough: 0.18, env: 1.6 });
  calido('esc_blanco', 0.14, { color: c(0xe8e2d6), rough: 0.4 });
  calido('esc_cristal', 0.55, { color: c(0xcfd8e6), rough: 0.05, metal: 0.4, env: 2.6, strokes: 2 });
  calido('esc_terciopelo', 0.09, { color: c(0x7f1626), strokes: 1.6, tone: 0.7, rough: 0.9, env: 0.6 });
  calido('esc_azul', 0.16, { color: c(0x3f6aa8), strokes: 1.8, tone: 0.6 });
  calido('esc_oro', 0.14, { color: c(0xd9a441), strokes: 1.4, metal: 0.6, rough: 0.3, env: 1.9 });
  calido('esc_alfombra', 0.08, { color: c(0x8e1220), strokes: 2.2, tone: 0.55, bump: 1.4, rough: 0.95, env: 0.4, key: 'escAlf', vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl;', fragmentColor: `
    { float x=min(vPl.x,1.-vPl.x), g=max(fwidth(vPl.x)*1.2,.004), y=abs(fract(vPl.y/.2)-.5)*2.; float d=abs(length(vec2((x-.13)/.035,y*1.05))-.8), cad=(1.-smoothstep(.18,.34+g*12.,d))*step(abs(x-.13),.05); float hilo=1.-smoothstep(.008,.012+g,min(abs(x-.06),abs(x-.2))); base=mix(base,vec3(.85,.55,.14),max(cad,hilo)*.9); base*=mix(.7,1.08,smoothstep(0.,.03,x)); }` });
  // Solado: losas blancas con rombos en las esquinas y bandas grises.
  calido('esc_suelo', 0.07, { color: c(0xd8d2c8), veins: 0.75, rough: 0.14, env: 1.7, strokes: 0.5, key: 'escSuelo', fragmentColor: `
    { vec2 p=vObj.xz-vec2(0.,-.3), q=p/1.3; float g=max(fwidth(q.x)+fwidth(q.y),.004); vec2 f=abs(fract(q)-.5); float rombo=1.-smoothstep(.2-g,.2+g,(.5-f.x)+(.5-f.y)); float junta=smoothstep(.5-g,.5,max(f.x,f.y));
      float ax=abs(p.x), h=fwidth(p.x)+fwidth(p.y)+.002; float banda=0.; for(int i=0;i<3;i++){ float b=i==0?3.9:(i==1?7.15:2.6); float d= i<2? abs(ax-b) : abs(p.y+1.55); banda=max(banda,1.-smoothstep(.13-h,.13+h,d)); }
      banda=max(banda,1.-smoothstep(.13-h,.13+h,abs(p.y+9.9))); banda=max(banda,(1.-smoothstep(.04-h,.04+h,abs(ax-3.6)))*.8);
      base*=1.-.14*junta; base*=mix(1.,.93,step(.5,fract((floor(q.x)+floor(q.y))*.5))); base=mix(base,base*vec3(.2,.22,.29),max(rombo,banda)); }` });
  calido('esc_porcelana', 0.12, { color: c(0xeef0f2), rough: 0.12, env: 1.8, key: 'escPorc', fragmentColor: `
    { float a=sin(vObj.x*23.+2.*sin(vObj.y*17.))*sin(vObj.y*21.+2.*sin(vObj.z*19.))+.5*sin(vObj.z*31.); float t=smoothstep(.12,.3,a); float aro=step(.86,sin(vObj.y*11.+.6)); base=mix(base,base*vec3(.08,.17,.5),max(t,aro)); }` });
  const v = new T.MeshStandardMaterial({ color: 0xbfd6e8, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, envMapIntensity: 2.5, depthWrite: false }); v.userData.noShadow = true; mats.esc_vidrio = v;
  // Cuadros pintados aquí: dos marinas y dos paisajes (inventados)
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'); let sm = 11; const r = (a, b) => a + (b - a) * ((sm = (sm * 16807) % 2147483647) / 2147483647);
  const trazo = (x, y, l, a, col, w, al = 0.7) => { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (l / 2) * cos(a), y + (l / 2) * sin(a) - w, x + l * cos(a), y + l * sin(a)); g.stroke(); g.globalAlpha = 1; };
  const marina = (X, Y, W, Hh, cielo, mar, barco) => { g.save(); g.beginPath(); g.rect(X, Y, W, Hh); g.clip(); const gr = g.createLinearGradient(0, Y, 0, Y + Hh * 0.55); gr.addColorStop(0, cielo[0]); gr.addColorStop(1, cielo[1]); g.fillStyle = gr; g.fillRect(X, Y, W, Hh);
    for (let i = 0; i < 260; i++) trazo(X + r(-30, W), Y + r(0, Hh * 0.45), r(20, 70), r(-0.3, 0.3), cielo[2 + (i % 2)], r(4, 14), 0.3);
    g.fillStyle = mar[0]; g.fillRect(X, Y + Hh * 0.55, W, Hh * 0.45); for (let i = 0; i < 700; i++) { const t = r(0, 1); trazo(X + r(-20, W), Y + Hh * (0.55 + 0.45 * t), 8 + 40 * t, r(-0.12, 0.12), mar[1 + (i % 3)], 1.5 + 5 * t); }
    if (barco) { const bx = X + W * barco[0], by = Y + Hh * 0.66, s = Hh * barco[1]; g.fillStyle = '#2a1a14'; g.beginPath(); g.moveTo(bx - s * 0.5, by); g.lineTo(bx + s * 0.55, by - s * 0.06); g.lineTo(bx + s * 0.34, by + s * 0.14); g.lineTo(bx - s * 0.34, by + s * 0.15); g.fill();
      g.strokeStyle = '#3a2a22'; g.lineWidth = 1; for (const [ax, ay, bx2] of [[-0.25, 0.7, -0.68], [-0.25, 0.7, 0.05], [0.05, 0.9, 0.32], [0.32, 0.65, 0.75]]) { g.beginPath(); g.moveTo(bx + ax * s, by - s * ay); g.lineTo(bx + bx2 * s, by); g.stroke(); }
      for (const [a1, b1, c1] of [[0.34, 0.62, 0.72], [0.34, 0.45, 0.62]]) { g.fillStyle = '#d9cbb0'; g.beginPath(); g.moveTo(bx + a1 * s, by - s * b1); g.quadraticCurveTo(bx + (c1 - 0.08) * s, by - s * b1 * 0.5, bx + c1 * s, by - s * 0.09); g.lineTo(bx + a1 * s, by - s * 0.14); g.fill(); }
      for (const [dx, h] of [[-0.25, 0.7], [0.05, 0.9], [0.32, 0.65]]) { const lona = g.createLinearGradient(bx + dx * s - s * 0.15, 0, bx + dx * s + s * 0.18, 0); lona.addColorStop(0, '#fff3d8'); lona.addColorStop(1, '#a8998a'); g.fillStyle = lona; for (let k = 0; k < 3; k++) { const yy = by - s * h * (1 - k * 0.3), w = s * (0.1 + k * 0.045); g.beginPath(); g.moveTo(bx + dx * s - w, yy); g.quadraticCurveTo(bx + dx * s + w * 0.3, yy + s * 0.04, bx + dx * s + w, yy); g.quadraticCurveTo(bx + dx * s + w * 1.25, yy + s * 0.1, bx + dx * s + w, yy + s * h * 0.24); g.lineTo(bx + dx * s - w, yy + s * h * 0.24); g.fill(); } trazo(bx + dx * s, by, s * h * 1.05, -H, '#2a1a14', 2.5, 1); }
      for (let i = 0; i < 90; i++) trazo(bx + r(-0.8, 0.7) * s, by + r(0.1, 0.25) * s, r(6, 26), 0, '#e9efe8', r(1, 4), 0.6); }
    g.restore(); };
  marina(0, 0, 640, 448, ['#33405a', '#d79a62', '#8a7a78', '#f0c48a'], ['#1d3a3c', '#3f6a62', '#132a30', '#b9c9b4'], [0.56, 0.42]);
  marina(640, 0, 384, 256, ['#4a6a92', '#e8c9a0', '#cfd4d8', '#f2dcc0'], ['#24506a', '#5a88a0', '#173850', '#d0dce0'], [0.4, 0.55]);
  marina(640, 256, 384, 256, ['#56402e', '#c99a58', '#7a5a40', '#e0b878'], ['#4a3a26', '#7a6a42', '#2e2418', '#b09a60'], [0.6, 0.45]);
  marina(0, 448, 640, 64, ['#000', '#000', '#000', '#000'], ['#000', '#000', '#000', '#000']);
  const ce = document.createElement('canvas'); ce.width = 384; ce.height = 480; vitral(ce.getContext('2d'));
  const te = new T.CanvasTexture(ce); te.colorSpace = T.SRGBColorSpace; te.anisotropy = 4; soltar.push(te);
  const me = new T.MeshStandardMaterial({ map: te, color: 0x555555, roughness: 0.95, emissive: 0xffffff, emissiveMap: te, emissiveIntensity: 0.95 }); me.userData.noShadow = true; mats.esc_vitral = me;
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; soltar.push(tex);
  mats.esc_lienzo = new T.MeshStandardMaterial({ map: tex, roughness: 0.55, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.16 });
}

export function construir({ T: _t, O, k, techo, mats, grupo, tallas, nivel, fino, soltar, REPETIDAS }) {
  materiales(mats, soltar, nivel === 'ligera' ? 2.1 : 1);
  const { poner, pano, hueco, marco, pilastra, linea } = k, col = (r, g, b) => new T.Color(r, g, b);
  // Tallas compartidas con el material cálido de dentro. Devuelve false si aún no existen.
  const talla = (n, origen, mat = 'esc_talla', lim = [14, 40]) => { const l = tallas.get(origen); if (!l?.length) return false; tallas.set(n, l.map((g) => g.clone())); REPETIDAS[n] = [mat, lim, { radio: 1.6 }]; return true; };
  const hay = { balaustre: talla('esc_balaustre', 'p_balaustre', 'esc_marmol', [13]), voluta: talla('esc_voluta', 'p_voluta'), hojas: talla('esc_hojas', 'p_hojas'), escudo: talla('esc_escudo', 'p_escudo', 'esc_oro'), clave: talla('esc_clave', 'p_clave'), cartela: talla('esc_cartela', 'p_cartela'), capitel: talla('esc_capitel', 'capitel'), guirnalda: talla('esc_guirnalda', 'p_guirnalda'), florero: talla('esc_florero', 'p_florero') };
  talla('esc_capitelp', 'p_capitelp'); // los de las pilastras del taller común
  const suelo = (mat, x0, x1, z0, z1, y, ao = 1) => O.quad(mat, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], 1, ao, [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]]);
  const bajo = (R, mat, x0, x1, z0, z1, y, ao = 0.85) => R.quad(mat, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], 1, ao);
  const bola = (mat, x, y, z, r, n = 10) => O.lathe(mat, x, y, z, [[0.01, -1], [0.71, -0.71], [1, 0], [0.71, 0.71], [0.01, 1]], n, { scale: r });

  // ---------- Barras, balaustradas y pilaretes ----------
  const normales = (p) => p.map((_, i) => { const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], l = hypot(b[0] - a[0], b[2] - a[2]) || 1; return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; });
  function barra(mat, p, hw, y0, y1, ao = 1) {
    const n = normales(p), V = (i, s, y) => [p[i][0] + n[i][0] * hw * s, p[i][1] + y, p[i][2] + n[i][1] * hw * s];
    for (let i = 0; i + 1 < p.length; i++) { const j = i + 1; O.quad(mat, V(i, 1, y1), V(j, 1, y1), V(j, -1, y1), V(i, -1, y1), 1.06, ao); O.quad(mat, V(i, -1, y0), V(j, -1, y0), V(j, 1, y0), V(i, 1, y0), 1, ao * 0.6); O.quad(mat, V(i, 1, y0), V(j, 1, y0), V(j, 1, y1), V(i, 1, y1), 1, [0.8, 0.8, ao, ao]); O.quad(mat, V(j, -1, y0), V(i, -1, y0), V(i, -1, y1), V(j, -1, y1), 1, [0.8, 0.8, ao, ao]); }
    const f = p.length - 1; O.quad(mat, V(0, -1, y0), V(0, 1, y0), V(0, 1, y1), V(0, -1, y1)); O.quad(mat, V(f, 1, y0), V(f, -1, y0), V(f, -1, y1), V(f, 1, y1));
  }
  // p: línea de apoyo [x,y,z]; pasamanos a 0,95
  function barandilla(p, paso = 0.23) {
    barra('esc_marmol', p, 0.11, 0, 0.07); barra('esc_marmol', p, 0.085, 0.07, 0.11);
    barra('esc_marmol', p, 0.08, 0.77, 0.82); barra('esc_marmol', p, 0.135, 0.82, 0.9); barra('esc_marmol', p, 0.1, 0.9, 0.95);
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2]));
    const L = s.at(-1), m = max(1, round(L / paso)); for (let j = 0, i = 1; j < m; j++) { const d = ((j + 0.5) * L) / m; while (s[i] < d) i++; const t = (d - s[i - 1]) / (s[i] - s[i - 1] || 1), q = [0, 1, 2].map((e) => p[i - 1][e] + (p[i][e] - p[i - 1][e]) * t); poner('esc_balaustre', q[0], q[1] + 0.1, q[2], 0, 0.42, 0.68, 0.42); }
  }
  const recta = (a, b, n = 2) => Array.from({ length: n + 1 }, (_, i) => [0, 1, 2].map((e) => a[e] + ((b[e] - a[e]) * i) / n));
  function remate(x, y, z, s = 1) {
    O.lathe('esc_talla', x, y, z, [[0.1, 0], [0.06, 0.04], [0.09, 0.09], [0.15, 0.15], [0.17, 0.19], [0.1, 0.2], [0.07, 0.25], [0.02, 0.3]], 12, { scale: s });
    for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; O.box('esc_talla', x + 0.16 * s * sin(a), y + 0.14 * s, z + 0.16 * s * cos(a), 0.085 * s, 0.075 * s, 0.07 * s, { yaw: a, bevel: 0.03, skip: '' }); O.box('esc_talla', x + 0.095 * s * sin(a + 0.3), y + 0.01 * s, z + 0.095 * s * cos(a + 0.3), 0.05 * s, 0.14 * s, 0.035 * s, { yaw: a + 0.3, bevel: 0.015 }); }
  }
  function pilarete(x, y, z, h = 1.08, w = 0.3, yaw = 0) {
    O.box('esc_marmol', x, y, z, w + 0.08, 0.12, w + 0.08, { bevel: 0.02, yaw }); O.box('esc_marmol', x, y + 0.12, z, w - 0.04, h - 0.24, w - 0.04, { bevel: 0.02, yaw, skip: 'bt' }); O.box('esc_marmol', x, y + h - 0.12, z, w + 0.08, 0.12, w + 0.08, { bevel: 0.03, yaw, skip: '' });
    for (let i = 0; i < 4; i++) { const a = yaw + i * H; O.box('esc_talla', x + sin(a) * (w / 2 - 0.02), y + 0.24, z + cos(a) * (w / 2 - 0.02), w * 0.45, h - 0.52, 0.035, { yaw: a, bevel: 0.012 }); }
    remate(x, y + h, z);
  }

  // ---------- Solado ----------
  suelo('esc_suelo', -8.2, 8.2, -21.4, -1, SUELO, 1);
  // ---------- Gradas abocinadas y tramo central ----------
  const AL = 0.82; // medio ancho de la alfombra
  const alfombra = (x0, x1, a, b, va, vb) => O.quad('esc_alfombra', [x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]], 1, 1, [[0, va], [1, va], [1, vb], [0, vb]]);
  const varilla = (y, z, w = AL + 0.07) => { O.box('laton', 0, y + 0.012, z, 2 * w, 0.022, 0.022, { skip: '' }); for (const s of [-1, 1]) bola('laton', s * w, y + 0.024, z, 0.026, 6); };
  const GR = [[2.95, -11.15], [2.62, -11.55], [2.3, -11.95]];
  GR.forEach(([w, zf], i) => {
    const y = SUELO + (i + 1) * RC, y0 = y - RC, n = fino ? 36 : 16, fz = (x) => { const u = abs(x) / w; return zf + 0.16 * (1 - u * u) - (u > 0.82 ? 0.38 * (1 - sqrt(max(0, 1 - ((u - 0.82) / 0.18) ** 2))) : 0); };
    const xs = []; for (let j = 0; j <= n; j++) xs.push(-w * cos((PI * j) / n)); for (const a of [-AL, AL]) xs.push(a); xs.sort((a, b) => a - b);
    for (let j = 0; j + 1 < xs.length; j++) { const a = xs[j], b = xs[j + 1]; if (b - a < 1e-4) continue;
      O.quad('esc_marmol', [a, y, fz(a)], [b, y, fz(b)], [b, y, -13.1], [a, y, -13.1], 1.04, 1);
      O.quad('esc_marmol', [a, y0, fz(a) - 0.035], [b, y0, fz(b) - 0.035], [b, y - 0.05, fz(b) - 0.035], [a, y - 0.05, fz(a) - 0.035], 1, [0.6, 0.6, 0.9, 0.9]);
      for (const [p, q, ya, yb, da, db] of [[0, 0, y - 0.05, y - 0.038, -0.035, 0.015], [0, 0, y - 0.038, y - 0.008, 0.015, 0.02], [0, 0, y - 0.008, y, 0.02, 0]]) O.quad('esc_marmol', [a, ya, fz(a) + da + p], [b, ya, fz(b) + da + q], [b, yb, fz(b) + db], [a, yb, fz(a) + db], 1.08, 1);
      if (a >= -AL - 1e-4 && b <= AL + 1e-4) { const u = (x) => (x + AL) / (2 * AL), zb = i < 2 ? GR[i + 1][1] : TZ0, v = 12 - zf;
        O.quad('esc_alfombra', [a, y + 0.012, fz(a) + 0.028], [b, y + 0.012, fz(b) + 0.028], [b, y + 0.012, zb], [a, y + 0.012, zb], 1, 1, [[u(a), v], [u(b), v], [u(b), v + 0.5], [u(a), v + 0.5]]);
        O.quad('esc_alfombra', [a, y0 + 0.012, fz(a) - 0.02], [b, y0 + 0.012, fz(b) - 0.02], [b, y + 0.012, fz(b) + 0.028], [a, y + 0.012, fz(a) + 0.028], 0.85, 1, [[u(a), v - RC], [u(b), v - RC], [u(b), v], [u(a), v]]); }
    }
  });
  // Alfombra llana desde la entrada, con el escudo bordado
  alfombra(-AL, AL, [SUELO + 0.012, -2.2], [SUELO + 0.012, GR[0][1] + 0.19], 0, 8.8);
  O.box('oro', 0, SUELO + 0.012, -9.9, 0.6, 0.006, 0.7, {}); O.box('esc_terciopelo', 0, SUELO + 0.018, -9.9, 0.5, 0.004, 0.6, {});
  O.lathe('oro', 0, SUELO + 0.02, -9.9, [[0.2, 0], [0.17, 0.006], [0.01, 0.008]], 14); for (let i = -2; i <= 2; i++) O.box('oro', i * 0.08, SUELO + 0.02, -10.17, 0.05, 0.008, 0.1, {});
  // Once escalones
  for (let j = 0; j < 11; j++) {
    const y0 = Y3 + j * RC, y = y0 + RC, z0 = TZ0 - j * HUELLA, z1 = z0 - HUELLA;
    pano('esc_marmol', -1.62, 1.62, y0, y - 0.045, z0, 0.95, 0.85); O.box('esc_marmol', 0, y - 0.045, (z0 + 0.035 + z1) / 2, 3.24, 0.045, HUELLA + 0.035, { bevel: 0.012, skip: 'ew', color: 1.05 });
    alfombra(-AL, AL, [y0 + 0.012, z0 + 0.012], [y + 0.012, z0 + 0.042], j * 0.55, j * 0.55 + RC); alfombra(-AL, AL, [y + 0.012, z0 + 0.042], [y + 0.012, z1 + 0.012], j * 0.55 + RC, (j + 1) * 0.55); varilla(y, z1 + 0.04);
  }
  // Zancas del tramo central: cara moldurada hasta el suelo
  const ZP = -13.0;
  for (const s of [-1, 1]) {
    const zs = [TZ0 - 0.5, TZ0 - 1.6, TZ0 - 2.9, TZ1];
    for (let i = 0; i + 1 < zs.length; i++) { const a = zs[i], b = zs[i + 1], ya = nariz(a) + 0.04, yb = nariz(b) + 0.04, x = s * 1.86, q = [[x, SUELO, a], [x, SUELO, b], [x, yb, b], [x, ya, a]]; O.quad('esc_marmol', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), 1, s > 0 ? [0.6, 0.6, 1, 1] : [0.6, 0.6, 1, 1]);
      const t = [[s * 1.6, ya, a], [s * 1.86, ya, a], [s * 1.86, yb, b], [s * 1.6, yb, b]]; O.quad('esc_marmol', ...(s > 0 ? t : [t[1], t[0], t[3], t[2]])); }
    pano('esc_marmol', s * 1.73 - 0.13, s * 1.73 + 0.13, SUELO, nariz(TZ0 - 0.5) + 0.04, TZ0 - 0.5);
    barra('esc_talla', recta([s * 1.89, nariz(-13) - 0.34, -13], [s * 1.89, nariz(TZ1) - 0.34, TZ1], 4), 0.045, 0, 0.09); barra('esc_talla', recta([s * 1.885, nariz(-13) - 0.12, -13], [s * 1.885, nariz(TZ1) - 0.12, TZ1], 4), 0.03, 0, 0.045);
    { const x = s * 1.875, t = [[-13.55, SUELO + 0.35], [-16.3, SUELO + 0.35], [-16.3, nariz(-16.3) - 0.55], [-13.55, nariz(-13.55) - 0.55]];
      for (let i = 0; i < 4; i++) { const [za, ya] = t[i], [zb, yb] = t[(i + 1) % 4]; barra('esc_talla', [[x, ya, za], [x, yb, zb === za ? zb - 0.001 : zb]], 0.03, -0.03, 0.04); }
      if (hay.cartela) poner('esc_cartela', x, SUELO + 0.62, -15.45, s * H, 0.75); if (hay.guirnalda) poner('esc_guirnalda', x, nariz(-15.45) - 0.62, -15.45, s * H, 0.8); }
    barandilla(recta([s * 1.73, nariz(ZP - 0.1) + 0.04, ZP - 0.1], [s * 1.73, nariz(TZ1) + 0.04, TZ1], 6));
    // Plinto con su voluta tallada y el lampadario
    const px = s * 2.05; O.box('esc_marmol', px, SUELO + 2 * RC, ZP, 0.56, 0.3, 0.62, { bevel: 0.04 }); O.box('esc_marmol', px, Y3 + 0.1, ZP, 0.44, 1.25, 0.5, { bevel: 0.03, skip: 'bt' }); O.box('esc_marmol', px, Y3 + 1.35, ZP, 0.6, 0.16, 0.66, { bevel: 0.05, skip: '' });
    for (const [a, w] of [[0, 0.24], [s * H, 0.3]]) O.box('esc_talla', px + sin(a) * 0.22, Y3 + 0.35, ZP + cos(a) * 0.25, w, 0.82, 0.04, { yaw: a, bevel: 0.015 });
    if (hay.voluta) poner('esc_voluta', px, Y3 - 0.16, ZP + 0.2, s * 0.12, 1, 1.05, 0.72); else voluta(px, Y3, ZP + 0.2, s);
    if (hay.hojas) poner('esc_hojas', s * 2.3, Y3 + 1.3, ZP, s * H, 0.6);
    lampadario(px, Y3 + 1.51, ZP);
    pilarete(s * 1.73, nariz(TZ1) - 0.04, TZ1 - 0.03, 1.2, 0.34);
  }
  // Voluta de reserva: rollo en S extruido
  function voluta(x, y, z, s) {
    const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([z + t * 1.15, y + 1.15 * (1 - t) ** 2 + 0.12]); }
    for (let i = 0; i < 14; i++) { const [a, ya] = p[i], [b, yb] = p[i + 1]; for (const d of [-1, 1]) { const q = [[x + d * 0.17, y - 0.1, a], [x + d * 0.17, y - 0.1, b], [x + d * 0.17, yb, b], [x + d * 0.17, ya, a]]; O.quad('esc_marmol', ...(d < 0 ? q : [q[1], q[0], q[3], q[2]])); } O.quad('esc_talla', [x - 0.21, ya + 0.02, a], [x + 0.21, ya + 0.02, a], [x + 0.21, yb + 0.02, b], [x - 0.21, yb + 0.02, b]); }
    for (const d of [-1, 1]) O.at(x + d * 0.19, y + 0.14, z + 1.08, d * H, () => { for (let r = 0.24; r > 0.03; r -= 0.075) for (let i = 0; i < 14; i++) { const A = (i * PI) / 7, B = A + PI / 7, P = (rr, t, q) => [rr * cos(t), rr * sin(t), q]; O.quad('esc_talla', P(r - 0.05, A, 0.03), P(r, A, 0), P(r, B, 0), P(r - 0.05, B, 0.03)); } });
  }
  function globo(x, y, z, r) { const m = fino ? 10 : 6; O.lathe('globo', x, y, z, Array.from({ length: m + 1 }, (_, i) => [max(0.01, sin((PI * i) / m)), -cos((PI * i) / m)]), fino ? 16 : 8, { scale: r }); O.lathe('laton', x, y - r, z, [[r * 0.3, -0.03], [r * 0.55, 0.01], [r * 0.5, 0.035]], 10); }
  // Lampadario de latón con seis brazos y globos
  function lampadario(x, y, z) {
    O.lathe('laton', x, y, z, [[0.2, 0], [0.22, 0.05], [0.12, 0.09], [0.07, 0.18], [0.13, 0.3], [0.1, 0.4], [0.04, 0.5], [0.035, 1.0], [0.08, 1.06], [0.04, 1.14], [0.03, 1.55], [0.09, 1.62], [0.11, 1.68], [0.03, 1.72], [0.025, 1.9]], 12);
    globo(x, y + 2.02, z, 0.13); O.lathe('laton', x, y + 2.14, z, [[0.06, 0], [0.02, 0.05], [0.03, 0.09], [0, 0.14]], 8);
    for (let i = 0; i < 6; i++) { const a = (i * PI) / 3 + H; O.at(x, y + 1.3, z, a, () => { const p = [[0.03, 0.02], [0.12, -0.08], [0.24, -0.07], [0.33, 0.04], [0.35, 0.18]]; for (let j = 0; j + 1 < p.length; j++) barra('laton', [[0, p[j][1], p[j][0]], [0, p[j + 1][1], p[j + 1][0]]], 0.016, -0.016, 0.016); O.lathe('laton', 0, 0.18, 0.35, [[0.015, 0], [0.085, 0.03], [0.09, 0.05], [0.03, 0.06]], 8); globo(0, 0.32, 0.35, 0.09); }); }
  }

  // ---------- Rellano ----------
  suelo('esc_marmol', -2.2, 2.2, -19.4, TZ1, Y1);
  alfombra(-AL, AL, [Y1 + 0.012, TZ1], [Y1 + 0.012, -18.9], 6.05, 8.3);
  O.quad('esc_alfombra', [-2.2, Y1 + 0.016, -17.45], [2.2, Y1 + 0.016, -17.45], [2.2, Y1 + 0.016, -18.55], [-2.2, Y1 + 0.016, -18.55], 1, 1, [[0, 0], [0, 4.4], [1, 4.4], [1, 0]]);
  for (const s of [-1, 1]) { const x = s * 2.2; // costados bajo el rellano
    O.at(x, 0, -18, s * H, () => { pano('esc_muro', -1.4, 1.4, SUELO, Y1 - 0.02, 0, 1, 0.85); linea('esc_oscuro', 2.8, SUELO, 0, [[0.05, 0, 0.7], [0.05, 0.42], [0, 0.5]]); marco(0, 1.1, SUELO + 0.02, SUELO + 1.45, { arco: true, e: 0.14, s: 0.06, mat: 'esc_marmol', pie: false }); pano('esc_gris', -0.55, 0.55, SUELO, SUELO + 1.45, 0.012); }); }
  for (const s of [-1, 1]) O.at(s * 1.93, 0, TZ1 + 0.0, 0, () => pano('esc_marmol', -0.3, 0.3, SUELO, Y1, 0));
  // Fondo: muro, pilares, paño de terciopelo y escudo
  const ZF = -19.45;
  pano('esc_muro', -2.4, 2.4, Y1, NOBLE - 0.5, ZF); pano('esc_marmol', -2.4, 2.4, NOBLE - 0.5, NOBLE, ZF); linea('esc_oscuro', 4.8, Y1, ZF, [[0.04, 0, 0.7], [0.04, 0.3], [0, 0.36]]);
  for (const s of [-1, 1]) { O.at(s * 1.72, 0, ZF, 0, () => pilastra(0, Y1, NOBLE - 0.42, 0.46, 0.18, { mat: 'esc_marmol', talla: 'esc_capitelp' }));
    const x = s * 2.4, q = [[x, SUELO, ZF], [x, SUELO, -20.0], [x, NOBLE, -20.0], [x, NOBLE, ZF]]; O.quad('esc_marmol', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]])); }
  O.quad('estucoI', [2.4, SUELO, -20], [-2.4, SUELO, -20], [-2.4, NOBLE - 0.55, -20], [2.4, NOBLE - 0.55, -20]);
  { // colgadura con pliegues
    const x0 = -1.2, w = 2.4, y0 = Y1 + 0.28, y1 = NOBLE - 0.12, n = 30, m = 8, z = (u, t) => ZF + 0.14 + 0.045 * sin(u * w * 9.5) * (1 - t * 0.6) + 0.03 * sin(t * PI);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = i / n, v = (i + 1) / n, a = j / m, b = (j + 1) / m, Y = (t) => y0 + (y1 - y0) * t; O.quad('esc_terciopelo', [x0 + u * w, Y(a), z(u, a)], [x0 + v * w, Y(a), z(v, a)], [x0 + v * w, Y(b), z(v, b)], [x0 + u * w, Y(b), z(u, b)], 1.05, 0.75 + 0.25 * sin(u * w * 9.5) ** 2); }
    for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n; for (const [ya, h, dz] of [[y0, 0.06, 0.012], [y0 + 0.16, 0.035, 0.014], [y1 - 0.2, 0.035, 0.014]]) O.quad('oro', [x0 + u * w, ya, z(u, 0) + dz], [x0 + v * w, ya, z(v, 0) + dz], [x0 + v * w, ya + h, z(v, 0) + dz], [x0 + u * w, ya + h, z(u, 0) + dz]); }
    for (let i = 0; i < 48; i++) O.box('oro', x0 + 0.025 + (i * (w - 0.05)) / 47, y0 - 0.14, z(i / 47, 0), 0.022, 0.14, 0.022, { skip: 't' });
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) for (let q = 0; q < 4; q++) O.at(s * 0.98, y0 + 0.45 + j * 0.42, ZF + 0.2, 0, () => k.inclina(0, 0, 0, q * H, () => O.box('oro', 0, 0.01, 0, 0.022, 0.065, 0.015, { skip: 'n' })));
    barra('laton', recta([-1.35, y1, ZF + 0.16], [1.35, y1, ZF + 0.16]), 0.03, 0, 0.06); for (const s of [-1, 1]) bola('laton', s * 1.4, y1 + 0.03, ZF + 0.16, 0.07);
    if (hay.escudo) poner('esc_escudo', 0, Y1 + 0.95, ZF + 0.2, 0, 0.66); else escudo(0, Y1 + 1.75, ZF + 0.22, 0.85);
  }
  function escudo(x, y, z, s) {
    O.at(x, y, z, 0, () => { const p = [[-0.42, 0.45], [-0.42, -0.1], [-0.3, -0.35], [0, -0.52], [0.3, -0.35], [0.42, -0.1], [0.42, 0.45]], cara = (m, e, q) => { for (let i = 0; i + 1 < p.length; i++) k.tri(m, [0, 0, q], [p[i][0] * e, p[i][1] * e, q], [p[i + 1][0] * e, p[i + 1][1] * e, q]); k.tri(m, [0, 0, q], [p[6][0] * e, p[6][1] * e, q], [p[0][0] * e, p[0][1] * e, q]); };
      cara('esc_oro', 1, 0); cara('esc_terciopelo', 0.84, 0.012); O.box('esc_azul', 0, -0.3, 0.016, 0.4, 0.14, 0.01, {}); O.box('esc_oro', 0, -0.16, 0.024, 0.3, 0.34, 0.012, {}); for (const i of [-1, 0, 1]) O.box('esc_oro', i * 0.11, 0.16, 0.024, 0.07, 0.12, 0.012, {});
      O.box('esc_oro', 0, 0.49, 0.02, 0.66, 0.09, 0.07, { bevel: 0.015 }); for (let i = -2; i <= 2; i++) { O.box('esc_oro', i * 0.15, 0.58, 0.02, 0.09, i % 2 ? 0.1 : 0.16, 0.06, { bevel: 0.015 }); bola('esc_oro', i * 0.15, i % 2 ? 0.7 : 0.77, 0.02, 0.03, 6); }
      for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const a = -1.35 + i * 0.24; k.inclina(d * 0.55 * cos(a), 0.55 * sin(a), 0.005, d * (a - 0.3), () => O.box('esc_oro', 0, 0, 0, 0.06, 0.17, 0.02, { bevel: 0.008 })); } }, s);
  }

  // ---------- Tramos curvos ----------
  for (const sg of [1, -1]) {
    // Cuadrilátero del tramo derecho; a la izquierda se refleja (y se invierte el orden)
    const Q = (m, a, b, c, d, color = 1, ao = 1, uv) => { if (sg > 0) return O.quad(m, a, b, c, d, color, ao, uv); const e = (p) => [-p[0], p[1], p[2]], v = (l) => (Array.isArray(l) ? [l[1], l[0], l[3], l[2]] : l); O.quad(m, e(b), e(a), e(d), e(c), color, v(ao), v(uv)); };
    const P = (s, off, y) => { const [x, z] = lado(s, off); return [x, y, z]; };
    const W = (s) => ancho(s) / 2, under = (s) => Y1 - 0.34 + (s / LC) * (NOBLE - Y1), tapa = (s) => lineaC(s) + 0.06, sub = fino ? 3 : 2;
    for (let i = 0; i < NC; i++) {
      const s0 = (i * LC) / NC, s1 = ((i + 1) * LC) / NC, y0 = Y1 + i * RK, y = y0 + RK;
      // contrahuella y huella con vuelo
      Q('esc_marmol', P(s0, -W(s0), y0), P(s0, W(s0), y0), P(s0, W(s0), y - 0.045), P(s0, -W(s0), y - 0.045), 0.95, [0.7, 0.7, 0.9, 0.9]);
      const n0 = max(0, s0 - 0.035);
      Q('esc_marmol', P(n0, -W(s0), y - 0.045), P(n0, W(s0), y - 0.045), P(n0, W(s0), y), P(n0, -W(s0), y), 1.1);
      for (let j = 0; j < sub; j++) { const a = j ? s0 + ((s1 - s0) * j) / sub : n0, b = s0 + ((s1 - s0) * (j + 1)) / sub;
        Q('esc_marmol', P(a, W(a), y), P(b, W(b), y), P(b, -W(b), y), P(a, -W(a), y), 1.04);
        const va = i * 0.55 + (j / sub) * 0.55, vb = i * 0.55 + ((j + 1) / sub) * 0.55;
        Q('esc_alfombra', P(a, 0.5, y + 0.012), P(b, 0.5, y + 0.012), P(b, -0.5, y + 0.012), P(a, -0.5, y + 0.012), 1, 1, [[0, va], [0, vb], [1, vb], [1, va]]);
      }
      Q('esc_alfombra', P(n0, -0.5, y0 + 0.012), P(n0, 0.5, y0 + 0.012), P(n0, 0.5, y + 0.012), P(n0, -0.5, y + 0.012), 0.82, 1, [[0, i * 0.55], [1, i * 0.55], [1, i * 0.55 + 0.1], [0, i * 0.55 + 0.1]]);
      const v0 = lado(s0 + 0.16 * (s1 - s0) + 0.3, 0.56), v1 = lado(s0 + 0.16 * (s1 - s0) + 0.3, -0.56); if (i < NC - 1) barra('laton', recta([sg * v0[0], y, v0[1]], [sg * v1[0], y, v1[1]], 1), 0.011, 0.014, 0.034);
    }
    // Vientre abombado, zancas molduradas y su remate
    const n = fino ? 40 : 20, hondo = (u) => 0.1 * (1 - u * u);
    for (let i = 0; i < n; i++) {
      const a = (i * LC) / n, b = ((i + 1) * LC) / n;
      for (let j = 0; j < 4; j++) { const u = -1 + j / 2, v = u + 0.5; Q('esc_gris', P(a, u * W(a), under(a) - hondo(u)), P(b, u * W(b), under(b) - hondo(u)), P(b, v * W(b), under(b) - hondo(v)), P(a, v * W(a), under(a) - hondo(v)), 1, 0.85); }
      for (const [u0, u1, dy, m] of [[-0.86, -0.72, 0.05, 'esc_marmol'], [-0.6, -0.54, 0.03, 'esc_oro'], [0.54, 0.6, 0.03, 'esc_oro'], [0.72, 0.86, 0.05, 'esc_marmol'], [-0.07, 0.07, 0.035, 'esc_marmol']]) { const p = (t, u) => P(t, u * W(t), under(t) - hondo(u) - dy); Q(m, p(a, u0), p(b, u0), p(b, u1), p(a, u1), 1.05); Q(m, P(a, u0 * W(a), under(a) - hondo(u0)), P(b, u0 * W(b), under(b) - hondo(u0)), p(b, u0), p(a, u0), 0.8); Q(m, p(a, u1), p(b, u1), P(b, u1 * W(b), under(b) - hondo(u1)), P(a, u1 * W(a), under(a) - hondo(u1)), 0.8); }
      for (const d of [1, -1]) { // d=1: cara interior
        const cara = (m, o0, h0, o1, h1, color = 1, ao = 1) => { const A = P(a, d * (W(a) + o0), h0(a)), B = P(b, d * (W(b) + o0), h0(b)), C = P(b, d * (W(b) + o1), h1(b)), D = P(a, d * (W(a) + o1), h1(a)); d > 0 ? Q(m, A, B, C, D, color, ao) : Q(m, B, A, D, C, color, ao); };
        const h = (e) => (s) => under(s) + e, t = (e) => (s) => tapa(s) + e;
        cara('esc_marmol', 0.04, h(0), 0.04, h(0.07), 0.95); cara('esc_marmol', 0.04, h(0.07), 0.09, h(0.1)); cara('esc_talla', 0.09, h(0.1), 0.09, h(0.15), 1.06); cara('esc_marmol', 0.09, h(0.15), 0.03, h(0.18));
        cara('esc_marmol', 0.03, h(0.18), 0.03, t(-0.12), 1, 0.95); cara('esc_talla', 0.03, t(-0.12), 0.09, t(-0.09), 1.08); cara('esc_marmol', 0.09, t(-0.09), 0.09, t(0)); cara('esc_marmol', 0, h(0), 0.04, h(0), 0.7, 0.6);
        cara('esc_marmol', 0.09, t(0), -0.24, t(0), 1.05); cara('esc_marmol', -0.24, t(0), -0.24, (s) => under(s) + 0.3, 0.9, 0.8);
      }
    }
    // Balaustradas: interior desde el costado del rellano; exterior por fuera
    for (const d of [1, -1]) { const m = fino ? 30 : 16, p = []; for (let i = 0; i <= m; i++) { const s = 0.04 + ((LC - 0.2) * i) / m, [x, z] = lado(s, d * (W(s) - 0.07)); p.push([sg * x, tapa(s), z]); } barandilla(p);
      for (const f of d > 0 ? [0, 0.52, 1] : [0, 0.5, 1]) { const s = f * (LC - 0.2) + 0.04, [x, z] = lado(s, d * (W(s) - 0.07)), c = curva(s); pilarete(sg * x, tapa(s) - 0.02, z, f === 0.52 || f === 0.5 ? 1.05 : 1.14, 0.3, atan2(sg * c.tx, c.tz)); }
    }
    // Hojas de acanto y ménsulas bajo el vuelo
    for (const [f, d] of [[0.16, 1], [0.42, 1], [0.7, 1], [0.3, -1], [0.6, -1]]) { const s = f * LC, c = curva(s), [x, z] = lado(s, d * (W(s) + 0.05)), yaw = atan2(sg * -c.tz * d, c.tx * d), y = lineaC(s) - 0.12; if (hay.hojas) poner('esc_hojas', sg * x, y, z, yaw, 0.85, 0.85, 0.85); else ramo(sg * x, y, z, yaw); }
  }
  // Hoja de acanto: nace en el origen, sube «largo» y vuelca la punta hacia +Z
  function hoja(largo, w, curl = 0.3) {
    const m = fino ? 9 : 5, P = (j) => { const t = j / m; return [w * sin(PI * min(0.93, t * 0.86 + 0.09)) * (j % 2 ? 1.18 : 0.8), largo * (t - 0.22 * t ** 4), curl * largo * t ** 3 + 0.015]; };
    for (let j = 0; j < m; j++) { const [a, y, z] = P(j), [b, v, q] = P(j + 1), r = 0.05 * w / 0.12, c = j % 2 ? 1.08 : 0.94;
      O.quad('esc_talla', [-a, y, z], [0, y, z + r], [0, v, q + r], [-b, v, q], c, [0.7, 1, 1, 0.7]); O.quad('esc_talla', [0, y, z + r], [a, y, z], [b, v, q], [0, v, q + r], c, [1, 0.7, 0.7, 1]);
      O.quad('esc_talla', [0, y, z - 0.01], [-a, y, z - 0.012], [-b, v, q - 0.012], [0, v, q - 0.01], 0.85, 0.7); O.quad('esc_talla', [a, y, z - 0.012], [0, y, z - 0.01], [0, v, q - 0.01], [b, v, q - 0.012], 0.85, 0.7); }
  }
  // Ramo colgante de reserva: rollo arriba y tres hojas
  function ramo(x, y, z, yaw) { O.at(x, y, z, yaw, () => { for (const [a, L, d] of [[PI - 0.75, 0.55, 0.03], [PI + 0.75, 0.55, 0.03], [PI, 0.85, 0.06]]) k.inclina(0, -0.02, d, a, () => hoja(L, L * 0.2, 0.22));
    for (const s of [-1, 1]) k.inclina(s * 0.02, 0, 0.09, s * H, () => O.lathe('esc_talla', 0, 0, 0, [[0.01, 0], [0.09, 0.02], [0.1, 0.09], [0.06, 0.15], [0.085, 0.24], [0.11, 0.3], [0.07, 0.34], [0.01, 0.35]], 10)); }); }

  // ---------- Muros ----------
  // Muro de (x,z) mirando según yaw, con trasdós liso y remate
  function muro(x, z, yaw, L, y0, y1, fn, g = 0.25) {
    O.at(x, 0, z, yaw, () => { pano('esc_muro', -L / 2, L / 2, y0, y1, 0); O.quad('estucoI', [L / 2, y0, -g], [-L / 2, y0, -g], [-L / 2, y1, -g], [L / 2, y1, -g]); suelo('estucoI', -L / 2, L / 2, -g, 0, y1); for (const s of [-1, 1]) { const q = [[s * L / 2, y0, 0], [s * L / 2, y0, -g], [s * L / 2, y1, -g], [s * L / 2, y1, 0]]; O.quad('estucoI', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]])); } fn?.(); });
  }
  const zocalo = (L, y, x = 0) => O.at(x, 0, 0, 0, () => linea('esc_oscuro', L, y, 0, [[0.07, 0, 0.6], [0.07, 0.14], [0.04, 0.2], [0.04, 0.72], [0.07, 0.76], [0.07, 0.82], [0, 0.86]]));
  const cornisa = (L, y, h = 0.45, s = 0.3, m = 'esc_blanco') => { linea(m, L, y, 0, [[0, 0, 0.6], [s * 0.2, h * 0.1], [s * 0.2, h * 0.35, 0.7], [s * 0.45, h * 0.45], [s * 0.85, h * 0.6, 0.8], [s * 0.85, h * 0.8], [s, h * 0.9], [s, h], [0, h]]); if (fino) for (let i = 0, n = round(L / 0.16); i < n; i++) O.box('esc_blanco', -L / 2 + ((i + 0.5) * L) / n, y + h * 0.18, s * 0.3, 0.08, h * 0.2, s * 0.3, { skip: 'nt' }); linea('esc_oro', L, y - 0.07, 0, [[0, 0], [0.025, 0.012], [0.025, 0.035], [0, 0.047]]); };
  const panel = (x, y0, y1, w, mat = 'esc_gris') => { pano(mat, x - w / 2, x + w / 2, y0, y1, 0.008); for (const s of [-1, 1]) { O.box('esc_blanco', x + s * (w / 2), y0, 0.02, 0.07, y1 - y0, 0.04, { bevel: 0.015, skip: 'n' }); O.box('esc_blanco', x, s < 0 ? y0 : y1 - 0.07, 0.022, w + 0.07, 0.07, 0.044, { bevel: 0.015, skip: 'n' }); if (fino) for (const t of [-1, 1]) O.box('esc_oro', x + s * (w / 2 - 0.14), t < 0 ? y0 + 0.11 : y1 - 0.19, 0.022, 0.08, 0.08, 0.025, { bevel: 0.012, skip: 'n' }); } };
  // Puerta blanca de dos hojas, con marco, montante y sobrepuerta
  function puerta(x, y, w = 1.4, h = 2.7, sobre = true) {
    pano('esc_blanco', x - w / 2, x + w / 2, y, y + h, 0.015, 0.95, 0.9); marco(x, w, y, y + h, { e: 0.15, s: 0.09, mat: 'esc_marmol', pie: false });
    for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.8], [0.95, h * 0.68], [h * 0.73, h - 0.16]]) { const cx = x + s * w / 4, q = w / 2 - 0.2; for (const t of [-1, 1]) { O.box('esc_blanco', cx + t * q / 2, y + a, 0.035, 0.05, b - a, 0.04, { bevel: 0.012, skip: 'n' }); O.box('esc_blanco', cx, y + (t < 0 ? a : b - 0.05), 0.037, q, 0.05, 0.044, { bevel: 0.012, skip: 'n' }); } }
    O.box('esc_oro', x, y, 0.022, 0.012, h, 0.012, { skip: 'n' }); for (const s of [-1, 1]) bola('laton', x + s * 0.07, y + 1.15, 0.07, 0.035, 8);
    if (sobre) { O.box('esc_marmol', x, y + h + 0.2, 0.1, w + 0.55, 0.11, 0.2, { bevel: 0.04, skip: 'n' }); if (hay.cartela) poner('esc_cartela', x, y + h + 0.32, 0.02, 0, w * 0.6, 0.55, 0.7); else bola('esc_talla', x, y + h + 0.48, 0.04, 0.15, 10); }
  }
  function aplique(x, y, z = 0) { O.box('laton', x, y - 0.14, z + 0.015, 0.12, 0.28, 0.03, { bevel: 0.015, skip: 'n' }); for (const s of [-1, 0, 1]) { const q = [x + s * 0.17, y + 0.1 - (s ? 0 : -0.09), z + 0.19]; barra('laton', [[x, y - 0.06, z + 0.03], [q[0], q[1] - 0.14, q[2]], [q[0], q[1] - 0.05, q[2]]], 0.012, -0.012, 0.012); bola('globo', ...q, 0.055, 8); } }
  // Cuadro con marco dorado. uv: recorte del lienzo [u0,v0,u1,v1]
  function cuadro(x, y, w, h, [u0, v0, u1, v1]) {
    O.quad('esc_lienzo', [x - w / 2, y, 0.05], [x + w / 2, y, 0.05], [x + w / 2, y + h, 0.05], [x - w / 2, y + h, 0.05], 1, 1, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    for (const [e, g, q] of [[0.02, 0.06, 0.09], [0.08, 0.08, 0.12], [0.16, 0.05, 0.07]]) { for (const s of [-1, 1]) { O.box('oro', x + s * (w / 2 + e), y - e - g / 2, q / 2, g, h + 2 * e + g, q, { bevel: 0.02, skip: 'n' }); O.box('oro', x, s < 0 ? y - e - g / 2 : y + h + e - g / 2, q / 2 + 0.001, w + 2 * e - g, g, q, { bevel: 0.02, skip: 'n' }); } }
    if (fino) for (let i = 0, n = round(w / 0.11); i < n; i++) for (const yy of [y - 0.08, y + h + 0.08]) bola('oro', x - w / 2 + ((i + 0.5) * w) / n, yy, 0.12, 0.028, 5);
  }
  // Arco fingido con cartela, para paños
  function arcoFingido(x, y, w, h, fondo = 'esc_gris') {
    const b = y + h - w / 2, n = 14; pano(fondo, x - w / 2, x + w / 2, y, b, 0.008); for (let i = 0; i < n; i++) { const A = PI - (PI * i) / n, B = PI - (PI * (i + 1)) / n, R = w / 2, p = (t) => [x + R * cos(t), b + R * sin(t), 0.008]; k.tri(fondo, [x, b, 0.008], p(B), p(A)); }
    marco(x, w, y, b, { arco: true, e: 0.17, s: 0.08, mat: 'esc_marmol', pie: false }); if (hay.clave) poner('esc_clave', x, b + w / 2 - 0.1, 0.08, 0, 0.7);
  }

  // Vestíbulo: costados
  for (const s of [-1, 1]) muro(s * 7.6, -6.5, -s * H, 11, SUELO, 6.2, () => {
    pano('esc_muro', -5.5, 5.5, 5.75, 6.2, -0.001);
    zocalo(11, SUELO);
    for (const x of [-5.35, -1.85, 1.85, 5.35]) pilastra(x, SUELO, 5.3, 0.46, 0.13, { mat: 'esc_marmol', talla: 'esc_capitelp' });
    for (const x of [-3.6, 0, 3.6]) { arcoFingido(x, SUELO + 0.86, 2.5, 3.85, x ? 'esc_gris' : 'esc_muro'); }
    puerta(0, SUELO, 1.5, 2.75); for (const x of [-3.6, 3.6]) { panel(x, SUELO + 1.05, SUELO + 3.0, 1.75, 'esc_muro'); aplique(x, 3.35, 0.02); }
    cornisa(11, 5.3, 0.45, 0.3);
  });
  function forja(x) {
    for (let i = 1; i < 12; i++) O.box('hierro', x - 1.1 + (i * 2.2) / 12, SUELO, -0.12, 0.028, i % 3 ? 2.55 : 3.7, 0.028, { skip: 'bt' });
    for (const y of [1.0, 1.75, 3.45, 3.62]) O.box('hierro', x, y, -0.12, 2.2, 0.04, 0.035, { skip: '' });
    for (let i = 0; i < 6; i++) { const u = x - 0.91 + i * 0.364; k.aro(u, 1.38, -0.11, 0.165, 0.022); k.aro(u, 3.2, -0.11, 0.12, 0.018); if (fino) { k.aro(u, 1.38, -0.11, 0.08, 0.018, 'laton'); } }
    for (const d of [-1, 1]) for (const [cx, cy, R] of [[0.28, 3.95, 0.25], [0.72, 3.85, 0.17]]) { k.aro(x + d * cx, cy, -0.11, R, 0.024); k.aro(x + d * cx, cy, -0.11, R * 0.5, 0.018, 'laton'); }
    bola('laton', x, 4.25, -0.11, 0.09);
  }
  // Vestíbulo: frente, con los tres huecos de las puertas
  O.at(0, 0, -1, PI, () => {
    for (const [x, a, b] of [[-3.6, -7.6, -1.8], [0, -1.8, 1.8], [3.6, 1.8, 7.6]]) {
      hueco('esc_muro', a, b, SUELO, 5.75, { x, w: 2.2, a: SUELO, b: 4.6, fondo: 0.35, jamba: 'esc_marmol' }); marco(x, 2.2, SUELO, 4.6, { e: 0.22, s: 0.1, mat: 'esc_marmol', pie: false }); if (hay.clave) poner('esc_clave', x, 4.6, 0.12, 0, 0.75);
      if (x) { pano('esc_vidrio', x - 1.1, x + 1.1, SUELO, 4.6, -0.22); for (const e of [-1.06, 0, 1.06]) O.box('esc_blanco', x + e, SUELO, -0.21, 0.08, 3.7, 0.06, {}); for (const y of [SUELO, 1.85, 3.55, 4.52]) O.box('esc_blanco', x, y, -0.205, 2.2, 0.08, 0.07, { skip: '' }); forja(x); }
      else for (const s of [-1, 1]) { O.box('nogal', s * 1.04, SUELO, 0.3, 0.08, 3.62, 1.05, { bevel: 0.02, skip: '' }); for (const t of [-1, 1]) for (const [a, h] of [[0.2, 0.7], [1.05, 1.35], [2.6, 0.85]]) O.box('nogal', s * 1.04 + t * 0.045, SUELO + a, 0.3, 0.03, h, 0.75, { bevel: 0.012 }); bola('laton', s * 0.96, SUELO + 1.15, 0.7, 0.045); }
    }
    // trasdós del frente
    for (const [a, b] of [[-7.6, -4.7], [-2.5, -1.1], [1.1, 2.5], [4.7, 7.6]]) O.quad('estucoI', [b, SUELO, -0.35], [a, SUELO, -0.35], [a, 5.75, -0.35], [b, 5.75, -0.35]); O.quad('estucoI', [7.85, 4.6, -0.35], [-7.85, 4.6, -0.35], [-7.85, 6.2, -0.35], [7.85, 6.2, -0.35]);
    for (const s of [-1, 1]) { zocalo(1.1, SUELO, s * 1.8 - 0); zocalo(2.55, SUELO, s * 6.1); for (const x of [1.8, 5.45, 7.25]) pilastra(s * x, SUELO, 5.3, 0.4, 0.13, { mat: 'esc_marmol', talla: 'esc_capitelp' }); panel(s * 6.35, 2.0, 4.6, 1.2); aplique(s * 6.35, 3.5, 0.02); }
    cornisa(15.2, 5.3, 0.45, 0.3);
  });
  // Artesonado del vestíbulo (azul, blanco y oro) y su trasdós
  {
    const x0 = -7.6, x1 = 7.6, z0 = -11.75, z1 = -1, nx = 5, nz = 4, a = (x1 - x0) / nx, b = (z1 - z0) / nz, Yt = 5.75;
    bajo(O, 'esc_blanco', x0, x1, z0, z1, Yt); suelo('estucoI', -7.85, 7.85, -10, -0.65, 6.2);
    const caja = (m, x, y, z, w, h, d) => O.box(m, x, y, z, w, h, d, { skip: 't', bevel: min(0.025, h / 3) });
    for (let i = 0; i <= nx; i++) { const x = max(x0 + 0.16, min(x1 - 0.16, x0 + i * a)); caja('esc_blanco', x, Yt - 0.16, (z0 + z1) / 2, 0.32, 0.16, z1 - z0); for (const s of [-1, 1]) caja('esc_oro', x + s * 0.18, Yt - 0.11, (z0 + z1) / 2, 0.04, 0.11, z1 - z0); }
    for (let j = 0; j <= nz; j++) { const z = max(z0 + 0.16, min(z1 - 0.16, z0 + j * b)); caja('esc_blanco', (x0 + x1) / 2, Yt - 0.158, z, x1 - x0, 0.158, 0.32); for (const s of [-1, 1]) caja('esc_oro', (x0 + x1) / 2, Yt - 0.108, z + s * 0.18, x1 - x0, 0.108, 0.04); }
    for (let i = 1; i < nx; i++) for (let j = 1; j < nz; j++) { const x = x0 + i * a, z = z0 + j * b; caja('esc_oro', x, Yt - 0.2, z, 0.26, 0.04, 0.26); O.lathe('esc_oro', x, Yt - 0.2, z, [[0.0, -0.09], [0.06, -0.06], [0.04, -0.03], [0.09, 0]], 10); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = x0 + (i + 0.5) * a, z = z0 + (j + 0.5) * b, w = a - 0.56, d = b - 0.56;
      const aro = (m, w2, d2, g, h) => { for (const s of [-1, 1]) { caja(m, x, Yt - h, z + s * (d2 / 2 - g / 2), w2, h, g); caja(m, x + s * (w2 / 2 - g / 2), Yt - h, z, g, h, d2 - 2 * g); } };
      bajo(O, 'esc_azul', x - w / 2, x + w / 2, z - d / 2, z + d / 2, Yt - 0.006, 1); aro('esc_oro', w, d, 0.07, 0.07); aro('esc_blanco', w - 0.46, d - 0.46, 0.1, 0.05); aro('esc_oro', w - 0.72, d - 0.72, 0.04, 0.035);
      O.lathe('esc_oro', x, Yt, z, [[0.0, -0.13], [0.05, -0.11], [0.05, -0.07], [0.13, -0.05], [0.15, -0.02], [0.17, 0]], 14);
      for (let q = 0; q < 16; q++) { const t = (q * PI) / 8, R = q % 2 ? 0.23 : 0.27; O.box(q % 2 ? 'esc_blanco' : 'esc_oro', x + R * cos(t), Yt - (q % 2 ? 0.035 : 0.05), z + R * sin(t), q % 2 ? 0.12 : 0.18, 0.03, 0.06, { yaw: -t, bevel: 0.01, skip: 't' }); }
      // corona de perlas y roleos en las esquinas
      for (let q = 0; q < 28; q++) { const t = (q * PI) / 14; O.box('esc_oro', x + 0.56 * cos(t), Yt - 0.03, z + 0.56 * sin(t), 0.055, 0.025, 0.055, { yaw: -t, bevel: 0.008, skip: 't' }); }
      for (const s of [-1, 1]) for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const t = i / 3, cx = x + s * (w / 2 - 0.44 - 0.2 * sin(t * PI)), cz = z + q * (d / 2 - 0.44 - 0.2 * (1 - t)); caja('esc_blanco', cx, Yt - 0.035, cz, 0.11 - i * 0.015, 0.035, 0.11 - i * 0.015); }
      if (fino) for (const s of [-1, 1]) for (const q of [-1, 1]) caja('esc_oro', x + s * (w / 2 - 0.16), Yt - 0.04, z + q * (d / 2 - 0.16), 0.13, 0.04, 0.13);
    }
  }
  // ---------- Los tres arcos sobre columnas (z = −12) ----------
  const IMP = 4.15;
  function arco(x0, x1, rise) {
    const n = fino ? 24 : 12, c = (x0 + x1) / 2, a = (x1 - x0) / 2, y = (u) => IMP + rise * sqrt(max(0, 1 - (u / a) ** 2));
    for (let i = 0; i < n; i++) {
      const u = -a * cos((PI * i) / n), v = -a * cos((PI * (i + 1)) / n), p = [c + u, y(u)], q = [c + v, y(v)];
      for (const [d, z] of [[1, -11.75], [-1, -12.25]]) { const Z = (e) => z + d * e, c4 = (m, A, B, C, D, co = 1, ao = 1) => (d > 0 ? O.quad(m, A, B, C, D, co, ao) : O.quad(m, B, A, D, C, co, ao));
        c4(d > 0 ? 'esc_muro' : 'esc_marmol', [p[0], p[1], Z(0)], [q[0], q[1], Z(0)], [q[0], NOBLE, Z(0)], [p[0], NOBLE, Z(0)]);
        // Arquivolta: tres resaltos siguiendo la curva
        const off = (pt, ux, e) => [c + ux * (1 + e / a), pt[1] + e];
        for (const [e0, d0, e1, d1, co] of [[0, 0, 0, 0.06, 0.8], [0, 0.06, 0.09, 0.06, 1.04], [0.09, 0.06, 0.1, 0.11, 0.9], [0.1, 0.11, 0.17, 0.11, 1.1], [0.17, 0.11, 0.19, 0, 0.85]]) { const cl = (h) => min(NOBLE - 0.55, h), A = off(p, u, e0), B = off(q, v, e0), C = off(q, v, e1), D = off(p, u, e1); c4('esc_talla', [A[0], cl(A[1]), Z(d0)], [B[0], cl(B[1]), Z(d0)], [C[0], cl(C[1]), Z(d1)], [D[0], cl(D[1]), Z(d1)], co); }
      }
      O.quad('esc_marmol', [p[0], p[1], -12.25], [q[0], q[1], -12.25], [q[0], q[1], -11.75], [p[0], p[1], -11.75], 1, 0.85);
    }
    if (hay.clave) { poner('esc_clave', c, y(0) - 0.12, -11.66, 0, 0.8); poner('esc_clave', c, y(0) - 0.12, -12.34, PI, 0.8); }
  }
  arco(-3.08, 3.08, 1.32); arco(3.52, 7.6, 1.15); arco(-7.6, -3.52, 1.15);
  for (const s of [-1, 1]) {
    // jambas y macizos
    for (const [x0, x1] of [[3.08, 3.52], [7.6, 8.2]]) { const a = s > 0 ? x0 : -x1, b = s > 0 ? x1 : -x0; pano('esc_muro', a, b, IMP, NOBLE, -11.75); O.at(0, 0, -12.25, PI, () => pano('esc_marmol', -b, -a, x0 > 5 ? SUELO : IMP, NOBLE, 0)); }
    O.box('esc_marmol', s * 7.55, SUELO, -12, 0.22, IMP - SUELO, 0.5, { bevel: 0.03 });
    const x = s * 3.3, z = -11.98;
    columna(x, z, SUELO, IMP - SUELO - 0.14, 0.46);
    O.box('esc_marmol', x, IMP - 0.14, -12, 0.72, 0.14, 0.64, { bevel: 0.035, skip: '' }); O.box('esc_marmol', s * 7.45, IMP - 0.14, -12, 0.5, 0.14, 0.62, { bevel: 0.035, skip: '' });
    if (hay.cartela) poner('esc_cartela', x, 4.62, -11.72, 0, 0.42);
  }
  // Friso y cornisa sobre los arcos, por las dos caras
  O.at(0, 0, -11.75, 0, () => cornisa(15.2, 5.64, 0.12, 0.12));
  O.at(0, 0, -12.25, PI, () => { linea('esc_marmol', 12.2, NOBLE - 0.45, 0, [[0, 0, 0.6], [0.05, 0.05], [0.05, 0.14], [0.02, 0.17], [0.02, 0.3], [0.1, 0.36], [0.16, 0.4], [0.16, 0.47], [0, 0.47]]); if (fino) for (let i = -22; i <= 22; i++) O.box('esc_talla', i * 0.27, NOBLE - 0.26, 0.04, 0.12, 0.09, 0.04, { bevel: 0.02, skip: 'n' }); });
  // Columna estriada de mármol crema con capitel rico
  function columna(x, z, y, h, d) {
    const pl = 0.42, ba = 0.3 * d, cap = 1.12 * d, hs = h - pl - ba - cap, est = 20, sub = fino ? 4 : 2;
    O.box('esc_columna', x, y, z, d * 1.6, 0.1, d * 1.6, { bevel: 0.025 }); O.box('esc_columna', x, y + 0.1, z, d * 1.38, pl - 0.18, d * 1.38, { skip: 'bt' }); O.box('esc_columna', x, y + pl - 0.08, z, d * 1.55, 0.08, d * 1.55, { bevel: 0.025, skip: '' });
    O.lathe('esc_columna', x, y + pl, z, [[0.7, 0], [0.73, 0.05], [0.68, 0.11], [0.58, 0.13], [0.56, 0.18], [0.62, 0.21], [0.62, 0.25], [0.51, 0.3]], 24, { scale: d });
    const l = O.lot('esc_columna'), w = col(1, 1, 1), n = est * sub, tr = 6, y0 = y + pl + ba, base = l.p.length / 3;
    for (let j = 0; j <= tr; j++) { const t = j / tr, R = 0.5 * d * (1 - 0.15 * t ** 1.8); for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, f = (i / sub) % 1, ha = sin(PI * f), r = R * (1 - 0.11 * ha), sc = cos(PI * f) * 0.9; O.vert(l, x + sin(a) * r, y0 + t * hs, z + cos(a) * r, sin(a) + cos(a) * sc, 0.02, cos(a) - sin(a) * sc, w, 1 - 0.45 * ha, a * d, t * hs); } }
    for (let j = 0; j < tr; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + n + 1; l.i.push(a, a + 1, b + 1, a, b + 1, b); }
    const yc = y + h - cap; O.lathe('esc_talla', x, yc - 0.05, z, [[0.43, 0], [0.49, 0.025], [0.43, 0.05]], 24, { scale: d });
    if (hay.capitel) poner('esc_capitel', x, yc, z, 0, d);
    else { O.lathe('esc_talla', x, yc, z, [[0.42, 0], [0.43, 0.35], [0.5, 0.72], [0.64, 0.92]], 20, { scale: d });
      for (let i = 0; i < 8; i++) for (const [f, L, q] of [[0, 0.56, 0], [1, 0.84, 0.5]]) O.at(x, yc, z, ((i + q) * PI) / 4, () => O.at(0, 0, 0.41 * d, 0, () => hoja(L * d, 0.15 * d, 0.34)));
      for (let i = 0; i < 4; i++) { const a = H / 2 + i * H; O.at(x, yc + 0.88 * d, z, a, () => k.inclina(0, 0, 0.7 * d, H, () => O.lathe('esc_talla', 0, 0, 0, [[0.01, -0.05], [0.13, -0.04], [0.13, 0.04], [0.01, 0.05]], 10, { scale: d }))); bola('esc_talla', x + 0.56 * d * sin(a - H / 2), yc + 0.92 * d, z + 0.56 * d * cos(a - H / 2), 0.07 * d, 8); }
      O.box('esc_talla', x, y + h - 0.16 * d, z, 1.38 * d, 0.16 * d, 1.38 * d, { bevel: 0.025, skip: '' }); }
  }
  // ---------- Caja: muros bajos (bajo la galería) ----------
  for (const s of [-1, 1]) muro(s * 8.2, -16.7, -s * H, 9.4, SUELO, NOBLE, () => {
    zocalo(9.4, SUELO); for (const x of [-4.4, -1.5, 1.5, 4.4]) pilastra(x, SUELO, 5.3, 0.42, 0.13, { mat: 'esc_marmol', talla: 'esc_capitelp' });
    for (const x of [-2.95, 2.95]) { arcoFingido(x, SUELO + 0.86, 2.0, 3.6); aplique(x, 3.2, 0.02); } puerta(0, SUELO, 1.4, 2.7); cornisa(9.4, 5.3, 0.45, 0.28);
  });
  muro(0, -21.4, 0, 16.4, SUELO, NOBLE, () => { zocalo(16.4, SUELO); for (const x of [-7.7, -5.2, -2.6, 2.6, 5.2, 7.7]) pilastra(x, SUELO, 5.3, 0.42, 0.13, { mat: 'esc_marmol', talla: 'esc_capitelp' }); for (const x of [-6.45, -3.9, 3.9, 6.45]) arcoFingido(x, SUELO + 0.86, 1.7, 3.5); cornisa(16.4, 5.3, 0.45, 0.28); });

  // ---------- Galería de la planta noble ----------
  // Forjado: suelo, techo inferior y canto moldurado hacia el hueco
  for (const [x0, x1, z0, z1] of [[-8.2, 8.2, -11.75, -10], [-6.1, 6.1, -12.25, -11.75], [-8.2, -6.1, -21.4, -11.75], [6.1, 8.2, -21.4, -11.75], [-6.1, 6.1, -21.4, -20], [-2.4, 2.4, -20, -19.4]]) {
    suelo('esc_suelo', x0, x1, z0, z1, z0 === -12.25 ? NOBLE - 0.006 : NOBLE); if (z1 <= -11.75) bajo(O, 'esc_muro', x0, x1, z0, z1, NOBLE - 0.55);
  }
  const canto = (x, z, yaw, L) => O.at(x, 0, z, yaw, () => { pano('esc_marmol', -L / 2, L / 2, NOBLE - 0.55, NOBLE, 0); linea('esc_marmol', L, NOBLE - 0.55, 0, [[0, 0, 0.6], [0.04, 0.03], [0.04, 0.09], [0, 0.12]]); linea('esc_marmol', L, NOBLE - 0.16, 0, [[0, 0, 0.6], [0.05, 0.03], [0.1, 0.09], [0.14, 0.1], [0.14, 0.17], [0, 0.17]]); for (let i = 0, n = round(L / 1.1); i < n; i++) { const u = -L / 2 + ((i + 0.5) * L) / n; O.box('esc_talla', u, NOBLE - 0.4, 0.015, L / n - 0.3, 0.19, 0.03, { bevel: 0.012, skip: 'n' }); } });
  for (const s of [-1, 1]) { canto(s * 6.1, -16, -s * H, 8); canto(s * 4.25, -20, 0, 3.7); }
  canto(0, -19.4, 0, 4.8);
  // Balaustradas del borde; en z = −12 se abren los pasos de los tramos
  const Y = NOBLE, ZB = -12.12;
  barandilla(recta([-3.5, Y, ZB], [3.5, Y, ZB]));
  for (const s of [-1, 1]) {
    barandilla(recta([s * 5.55, Y, ZB], [s * 6.2, Y, ZB])); barandilla(recta([s * 6.2, Y, ZB], [s * 6.2, Y, -20.1], 2)); barandilla(recta([s * 6.2, Y, -20.1], [s * 2.5, Y, -20.1])); barandilla(recta([s * 2.45, Y, -20.1], [s * 2.45, Y, -19.5], 1));
    for (const x of [1.25, 3.55, 5.55]) pilarDe(s * x, ZB); for (const z of [-14.7, -17.4]) pilarDe(s * 6.2, z); pilarDe(s * 6.2, -20.1); pilarDe(s * 2.45, -19.5);
    florero(s * 2.35, Y + 0.95, ZB);
  }
  barandilla(recta([-2.35, Y, -19.5], [2.35, Y, -19.5]));
  // Columnillas de fundición verde agua sobre pedestal, hasta el techo
  function pilarDe(x, z) {
    O.box('esc_marmol', x, Y, z, 0.34, 1.02, 0.34, { bevel: 0.025 }); O.box('esc_marmol', x, Y + 1.02, z, 0.42, 0.09, 0.42, { bevel: 0.025, skip: '' });
    const y = Y + 1.11, h = 12.7 - y;
    O.lathe('verdeagua', x, y, z, [[0.17, 0], [0.17, 0.08], [0.11, 0.12], [0.14, 0.2], [0.09, 0.28], [0.13, 0.5], [0.12, 0.85], [0.08, 0.95], [0.11, 1.0], [0.085, 1.06], [0.07, h - 0.5], [0.1, h - 0.46], [0.07, h - 0.4], [0.075, h - 0.28], [0.13, h - 0.12], [0.19, h - 0.04], [0.19, h]], fino ? 14 : 8);
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; for (const [yy, r, al] of [[y + 0.3, 0.125, 0.4], [y + h - 0.3, 0.1, 0.22]]) O.box('verdeagua', x + r * sin(a), yy, z + r * cos(a), 0.045, al, 0.035, { yaw: a, bevel: 0.012 }); }
    O.box('verdeagua', x, 12.7, z, 0.44, 0.1, 0.44, { bevel: 0.03, skip: '' });
  }
  // Viga sobre las columnas, con bombillas, por las cuatro bandas del hueco
  for (const [x, z, yaw, L] of [[0, ZB, 0, 12.6], [0, -20.1, PI, 12.6], [-6.2, -16.1, H, 8.2], [6.2, -16.1, -H, 8.2]]) for (const d of [0, PI]) O.at(x, 0, z, yaw, () => O.at(0, 0, 0, d, () => {
    pano('esc_blanco', -L / 2, L / 2, 12.8, 13.3, 0.14); linea('esc_blanco', L, 12.8, 0.14, [[0, 0, 0.6], [0.04, 0.03], [0.04, 0.1], [0, 0.12]]); linea('esc_blanco', L, 13.1, 0.14, [[0, 0, 0.6], [0.06, 0.04], [0.13, 0.11], [0.13, 0.2], [0, 0.2]]); linea('esc_oro', L, 12.98, 0.14, [[0, 0], [0.025, 0.012], [0.025, 0.04], [0, 0.05]]); bajo(O, 'esc_blanco', -L / 2, L / 2, 0, 0.14, 12.8);
    for (let i = 0, n = round(L / 0.55); i < n; i++) if (i % 4) bola('globo', -L / 2 + ((i + 0.5) * L) / n, 12.72, 0.1, 0.045, 6);
  }));
  // Muros altos: fondo del vestíbulo (el de la marina grande), costados y trasera
  muro(0, -10, PI, 16.4, NOBLE, 13.3, () => {
    linea('esc_oscuro', 16.4, NOBLE, 0, [[0.04, 0, 0.7], [0.04, 0.28], [0, 0.32]]); linea('esc_blanco', 16.4, 7.35, 0, [[0, 0, 0.7], [0.04, 0.03], [0.04, 0.09], [0, 0.11]]);
    cuadro(0, 8.0, 2.9, 2.0, [0, 0.125, 0.625, 1]); for (const s of [-1, 1]) { cuadro(s * 3.15, 8.15, 1.0, 1.55, s < 0 ? [0.72, 0, 0.9, 0.5] : [0.7, 0.5, 0.88, 1]); puerta(s * 5.4, NOBLE, 1.35, 2.9); aplique(s * 4.3, 9.2, 0.02); panel(s * 7.2, 7.6, 10.4, 1.1, 'esc_muro'); }
    for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) { panel(x, 10.85, 11.95, 2.2, 'esc_muro'); if (hay.guirnalda) poner('esc_guirnalda', x, 11.7, 0.05, 0, 0.95); } cornisa(16.4, 12.3, 0.55, 0.38);
  });
  // Cristalera blanca con cortina roja
  function cristalera(x, y, w = 1.6, h = 3.4) {
    pano('cristal', x - w / 2, x + w / 2, y, y + h, 0.012, col(0.8, 0.75, 0.7)); marco(x, w, y, y + h, { e: 0.14, s: 0.09, mat: 'esc_blanco', pie: false });
    for (let i = 0; i <= 4; i++) O.box('esc_blanco', x - w / 2 + (i * w) / 4, y, 0.04, i % 2 ? 0.035 : 0.07, h, 0.05, { skip: 'n' }); for (let j = 0; j <= 7; j++) O.box('esc_blanco', x, y + (j * (h - 0.06)) / 7, 0.042, w, j ? 0.04 : 0.45, 0.055, { skip: 'n' });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const P = (u, t) => [x + s * (w / 2 - u * (t > 0.5 ? 0.09 : 0.055 + 0.04 * (t < 0.01))), y + 0.05 + (h - 0.1) * t, 0.1 + 0.045 * (u % 2)]; for (const [a, b] of [[0, 0.36], [0.36, 1]]) { const q = [P(i, a), P(i + 1, a), P(i + 1, b), P(i, b)]; O.quad('esc_terciopelo', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), i % 2 ? 1.15 : 0.85); } }
    O.box('esc_terciopelo', x, y + h - 0.12, 0.14, w + 0.2, 0.3, 0.08, { bevel: 0.03, skip: 'n' }); O.box('oro', x, y + h + 0.16, 0.14, w + 0.3, 0.07, 0.1, { bevel: 0.025, skip: 'n' });
  }
  for (const s of [-1, 1]) muro(s * 8.2, -15.7, -s * H, 11.4, NOBLE, 13.3, () => {
    linea('esc_oscuro', 11.4, NOBLE, 0, [[0.04, 0, 0.7], [0.04, 0.28], [0, 0.32]]);
    for (const x of [-4.1, 0, 4.1]) { cristalera(x, NOBLE + 0.02); if (hay.cartela) poner('esc_cartela', x, 10.08, 0.02, 0, 0.85); }
    for (const x of [-4.1, -1.4, 1.4, 4.1]) if (hay.guirnalda) poner('esc_guirnalda', x, 11.72, 0.05, 0, 0.9); for (const x of [-2.05, 2.05]) { panel(x, 7.5, 10.2, 1.0, 'esc_muro'); aplique(x, 9.0, 0.03); }
    for (const x of [-4.1, -1.4, 1.4, 4.1]) panel(x, 10.85, 11.95, 2.0, 'esc_muro'); cornisa(11.4, 12.3, 0.55, 0.38);
  });
  muro(0, -21.4, 0, 16.4, NOBLE, 13.3, () => {
    linea('esc_oscuro', 16.4, NOBLE, 0, [[0.04, 0, 0.7], [0.04, 0.28], [0, 0.32]]);
    // Hornacina central con un busto (interpretación)
    arcoFingido(0, 7.35, 1.5, 2.9, 'esc_terciopelo'); O.box('esc_marmol', 0, NOBLE, 0.2, 0.55, 1.1, 0.36, { bevel: 0.04 }); O.lathe('esc_oro', 0, 7.4, 0.22, [[0.16, 0], [0.1, 0.08], [0.2, 0.2], [0.27, 0.45], [0.09, 0.55], [0.08, 0.64], [0.14, 0.74], [0.13, 0.88], [0.02, 0.98]], 14);
    for (const s of [-1, 1]) { puerta(s * 2.45, NOBLE, 1.35, 2.9); cuadro(s * 4.55, 8.1, 1.35, 1.0, s < 0 ? [0.625, 0.5, 1, 1] : [0.625, 0, 1, 0.5]); puerta(s * 6.8, NOBLE, 1.35, 2.9); aplique(s * 3.55, 9.4, 0.02); aplique(s * 1.2, 9.4, 0.02); }
    for (const x of [-6.6, -4, -1.35, 1.35, 4, 6.6]) panel(x, 10.85, 11.95, 2.0, 'esc_muro'); cornisa(16.4, 12.3, 0.55, 0.38);
  });

  // ---------- Techo y claraboya (se levantan con los tejados) ----------
  {
    const R = techo.O, C = E.claraboya, cz = (C.z0 + C.z1) / 2;
    for (const [x0, x1, z0, z1] of [[-8.2, -6.2, -21.4, -10], [6.2, 8.2, -21.4, -10], [-6.2, 6.2, -12.12, -10], [-6.2, 6.2, -21.4, -20.1]]) bajo(R, 'esc_blanco', x0, x1, z0, z1, 13.3, 0.8);
    // Cavetto desde el borde del hueco hasta el lucernario
    const esq = (t) => { const e = 1 - cos(t * H), x = 6.1 + (C.x - 6.1) * e, a = -20 + (C.z0 + 20) * e, b = -12.1 + (C.z1 + 12.1) * e, y = 13.3 + (C.y - 13.3) * sin(t * H); return [[-x, y, b], [-x, y, a], [x, y, a], [x, y, b]]; };
    const n = 8; for (let j = 0; j < n; j++) { const A = esq(j / n), B = esq((j + 1) / n); for (let i = 0; i < 4; i++) { const i2 = (i + 1) % 4; R.quad('esc_blanco', A[i], A[i2], B[i2], B[i], j === 0 || j === 6 ? 1.08 : 1, 0.75 + 0.25 * (j / n)); } }
    // Nervios con ménsulas y filetes dorados
    for (let i = 0; i < 4; i++) { const m = i % 2 ? 6 : 6; for (let q = 0; q <= m; q++) { const f = q / m; for (let j = 0; j < n; j++) { const p = (t, d) => { const P = esq(t), a = P[i], b = P[(i + 1) % 4], l = hypot(b[0] - a[0], b[2] - a[2]), u = max(0, min(1, f + d / l)); return [a[0] + (b[0] - a[0]) * u, a[1] - 0.05, a[2] + (b[2] - a[2]) * u]; }; for (const [m, u, v] of [['esc_marmol', 0.1, -0.1], ['esc_oro', 0.14, 0.1], ['esc_oro', -0.1, -0.14]]) R.quad(m, p(j / n, v), p(j / n, u), p((j + 1) / n, u), p((j + 1) / n, v), 1.05); } } }
    for (let i = 0; i < 4; i++) for (let q = 0; q < 6; q++) { const t = 0.42, P = esq(t), a = P[i], b = P[(i + 1) % 4], u = (q + 0.5) / 6; R.at(a[0] + (b[0] - a[0]) * u, a[1] - 0.02, a[2] + (b[2] - a[2]) * u, 0, () => R.lathe('esc_oro', 0, -0.14, 0, [[0.01, 0], [0.07, 0.03], [0.06, 0.07], [0.2, 0.1], [0.22, 0.15]], 10)); }
    for (const [t, g, m] of [[0.04, 0.1, 'esc_oro'], [0.8, 0.07, 'esc_oro'], [0.97, 0.06, 'esc_marmol']]) { const A = esq(t), B = esq(min(1, t + g)); for (let i = 0; i < 4; i++) { const i2 = (i + 1) % 4, d = (p) => [p[0], p[1] - 0.07, p[2]]; R.quad(m, d(A[i]), d(A[i2]), d(B[i2]), d(B[i])); } }
    // Vidriera y su retícula
    R.quad('vidriera', [-C.x, C.y, C.z0], [C.x, C.y, C.z0], [C.x, C.y, C.z1], [-C.x, C.y, C.z1], 0.55, 1, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    R.quad('esc_vitral', [-1.15, C.y - 0.006, cz - 1.45], [1.15, C.y - 0.006, cz - 1.45], [1.15, C.y - 0.006, cz + 1.45], [-1.15, C.y - 0.006, cz + 1.45], 1, 1, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    const h = (C.z1 - C.z0) / 2; for (const s of [-1, 1]) { R.box('esc_oro', s * C.x, C.y - 0.09, cz, 0.16, 0.09, 2 * h + 0.16, { skip: 't' }); R.box('esc_oro', 0, C.y - 0.088, cz + s * h, 2 * C.x, 0.088, 0.16, { skip: 't' }); R.box('esc_oro', s * C.x / 2, C.y - 0.05, cz, 0.05, 0.05, 2 * h, { skip: 't' }); R.box('esc_oro', 0, C.y - 0.048, cz + s * h / 2, 2 * C.x, 0.048, 0.05, { skip: 't' }); R.box('esc_oro', s * 1.2, C.y - 0.06, cz, 0.1, 0.06, 3.0, { skip: 't' }); R.box('esc_oro', 0, C.y - 0.058, cz + s * 1.5, 2.5, 0.058, 0.1, { skip: 't' }); }
    // Araña de latón y cristal
    const ay = 10.9;
    R.lathe('laton', 0, ay, cz, [[0.01, -0.55], [0.09, -0.48], [0.05, -0.36], [0.2, -0.2], [0.24, -0.05], [0.08, 0.1], [0.05, 0.5], [0.13, 0.62], [0.05, 0.75], [0.02, C.y - ay]], 14);
    for (const [r, y, m, g] of [[1.15, -0.05, 12, 0.085], [0.65, 0.45, 8, 0.07]]) { for (let i = 0; i < m * 2; i++) { const a = (i * PI) / m, b = a + PI / m, p = (t, rr, yy) => [rr * sin(t), ay + y + yy, cz + rr * cos(t)]; R.quad('laton', p(a, r, -0.03), p(b, r, -0.03), p(b, r, 0.04), p(a, r, 0.04)); R.quad('laton', p(b, r - 0.05, -0.03), p(a, r - 0.05, -0.03), p(a, r - 0.05, 0.04), p(b, r - 0.05, 0.04)); for (const [rr, yy, t] of [[r - 0.02, -0.07, 1], [r - 0.02, -0.17, 1.5], [r * 0.55, -0.27, 1.2]]) R.lathe('esc_cristal', rr * sin(a), ay + y + yy, cz + rr * cos(a), [[0.001, -0.075], [0.022, -0.04], [0.008, 0], [0.001, 0.015]].map(([u, v]) => [u * t, v * t]), 5); }
      for (let i = 0; i < m; i++) { const a = (i * 2 * PI) / m, x = r * sin(a), z = cz + r * cos(a); R.lathe('laton', x, ay + y + 0.03, z, [[0.02, 0], [0.07, 0.04], [0.02, 0.06]], 8); R.lathe('globo', x, ay + y + 0.08, z, [[0.01, 0], [1, 0.8], [0.8, 1.7], [0.01, 2.3]].map(([u, v]) => [u * g, v * g]), 8); const q = 8; for (let j = 0; j < q; j++) { const t0 = j / q, t1 = (j + 1) / q, P = (t) => [r * t * sin(a), ay + y - 0.22 * sin(PI * t), cz + r * t * cos(a)], p0 = P(t0), p1 = P(t1), d = 0.016, nx = cos(a) * d, nz = -sin(a) * d; R.quad('laton', [p0[0] + nx, p0[1], p0[2] + nz], [p1[0] + nx, p1[1], p1[2] + nz], [p1[0] - nx, p1[1], p1[2] - nz], [p0[0] - nx, p0[1], p0[2] - nz]); R.quad('laton', [p0[0] - nx, p0[1], p0[2] - nz], [p1[0] - nx, p1[1], p1[2] - nz], [p1[0] + nx, p1[1], p1[2] + nz], [p0[0] + nx, p0[1], p0[2] + nz]); } }
    }
  }

  // ---------- Muebles ----------
  function florero(x, y, z, s = 1) {
    O.lathe('esc_porcelana', x, y, z, [[0.07, 0], [0.05, 0.05], [0.14, 0.14], [0.15, 0.22], [0.09, 0.3], [0.12, 0.34]], 12, { scale: s });
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.2 * sqrt(i / 26) * s; bola(i % 4 ? 'esc_terciopelo' : 'hojaP', x + r * cos(a), y + (0.4 + 0.14 * (1 - i / 26)) * s, z + r * sin(a), 0.055 * s, 6); }
  }
  function palmera(x, z, giro) {
    for (const s of [-1, 1]) for (const t of [-1, 1]) { O.box('laton', x + s * 0.24, SUELO, z + t * 0.24, 0.06, 0.34, 0.06, { bevel: 0.02 }); }
    O.box('laton', x, SUELO + 0.3, z, 0.58, 0.06, 0.58, { bevel: 0.02 });
    O.lathe('esc_porcelana', x, SUELO + 0.36, z, [[0.18, 0], [0.16, 0.05], [0.3, 0.2], [0.37, 0.45], [0.33, 0.66], [0.22, 0.76], [0.24, 0.83], [0.31, 0.88], [0.27, 0.9], [0.2, 0.86]], 22);
    suelo('tierra', x - 0.15, x + 0.15, z - 0.15, z + 0.15, SUELO + 1.2);
    for (let f = 0; f < 15; f++) { const a = giro + f * 2.4, L = 1.0 + (f % 4) * 0.22, alza = 1.15 - (f % 5) * 0.17, m = 12, P = (t) => { const r = L * t * cos(alza * (1 - t * 0.6)); return [x + r * sin(a), SUELO + 1.2 + L * (sin(alza) * t * 1.5 - 0.75 * t * t), z + r * cos(a)]; };
      for (let i = 0; i < m; i++) { const t = i / m, p = P(t), q = P(t + 1 / m); barra('hojaP', [p, q], 0.008, 0, 0.012); if (i < 2) continue; const w = 0.36 * sin(PI * min(0.92, t)) + 0.08, tip = P(min(1, t + 0.2)); for (const s of [-1, 1]) { const e = [tip[0] + s * w * cos(a), tip[1] - w * 0.45, tip[2] - s * w * sin(a)], g = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; O.quad('hojaP', p, e, e, g, col(0.9 + 0.3 * t, 1, 0.8), 0.7 + 0.3 * t); } } }
  }
  function vitrina(x, z, yaw) {
    O.at(x, SUELO, z, yaw, () => {
      for (const s of [-1, 1]) for (const t of [-1, 1]) O.lathe('caoba', s * 0.68, 0, t * 0.27, [[0.04, 0], [0.055, 0.1], [0.035, 0.3], [0.06, 0.62], [0.05, 0.72]], 8);
      O.box('caoba', 0, 0.72, 0, 1.55, 0.12, 0.7, { bevel: 0.025, skip: '' }); O.box('caoba', 0, 0.3, 0, 1.36, 0.04, 0.05, {});
      for (const s of [-1, 1]) { for (const t of [-1, 1]) O.box('laton', s * 0.71, 0.84, t * 0.29, 0.028, 0.95, 0.028, {}); O.box('laton', 0, 1.77, s * 0.29, 1.45, 0.028, 0.028, { skip: '' }); O.box('laton', s * 0.71, 1.77, 0, 0.028, 0.028, 0.58, { skip: '' }); }
      for (const [a, w, d] of [[0, 1.42, 0.29], [PI, 1.42, 0.29], [H, 0.58, 0.71], [-H, 0.58, 0.71]]) O.at(0, 0, 0, a, () => pano('esc_vidrio', -w / 2, w / 2, 0.84, 1.77, d));
      // Maqueta de navío: casco, palos y velas
      O.box('caoba', 0, 0.84, 0, 0.5, 0.07, 0.16, { bevel: 0.02 }); const sec = (u) => { const b = 0.11 * sqrt(max(0.02, 1 - (u / 0.5) ** 2)), y = 1.02 + 0.07 * (u / 0.5) ** 2; return [u, y, b]; };
      for (let i = 0; i < 10; i++) { const [u, y, b] = sec(-0.5 + i / 10), [v, w, c] = sec(-0.4 + i / 10); for (const s of [-1, 1]) { const q = [[u, 0.92, s * b * 0.3], [v, 0.92, s * c * 0.3], [v, w, s * c], [u, y, s * b]]; O.quad('nogal', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]])); O.box('oro', (u + v) / 2, (y + w) / 2 - 0.015, s * (b + c) / 2, 0.1, 0.014, 0.012, {}); } O.quad('caoba', [u, y, b], [v, w, c], [v, w, -c], [u, y, -b]); }
      for (const [u, h] of [[-0.24, 0.45], [0.02, 0.6], [0.27, 0.4]]) { O.box('nogal', u, 1.02, 0, 0.012, h, 0.012, {}); for (let j = 0; j < 3; j++) { const y = 1.1 + j * h * 0.3, w = 0.11 - j * 0.022; for (const s of [-1, 1]) { const q = [[u + 0.02, y, -w], [u + 0.02, y, w], [u + 0.015, y + h * 0.24, w * 0.8], [u + 0.015, y + h * 0.24, -w * 0.8]]; O.quad('papel', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q)); } } }
      k.inclina(0.55, 1.12, 0, -1.1, () => O.box('nogal', 0, 0, 0, 0.012, 0.26, 0.012, {}));
    });
  }
  function mesa(x, z) {
    O.lathe('esc_terciopelo', x, SUELO, z, [[0.82, 0.02], [0.74, 0.2], [0.68, 0.6], [0.64, 0.86], [0.6, 0.9], [0.0, 0.905]], 28); O.lathe('oro', x, SUELO, z, [[0.828, 0.02], [0.81, 0.07], [0.79, 0.09]], 28); O.lathe('oro', x, SUELO, z, [[0.655, 0.8], [0.66, 0.83], [0.65, 0.85]], 28);
    florero(x, SUELO + 0.9, z, 2.0);
  }
  for (const s of [-1, 1]) {
    palmera(s * 4.9, -10.7, s); palmera(s * 7.0, -2.2, s * 2 + 1);
    vitrina(s * 5.0, -13.4, -s * 0.25); vitrina(s * 7.15, -9.8, -s * H);
  }
  mesa(5.9, -5.0); mesa(-5.9, -5.0);

  // Tres luces cálidas, sin sombra
  if (nivel !== 'ligera') for (const [x, y, z, f, r] of [[0, 4.7, -6.0, 22, 11], [0, 5.6, -14.8, 26, 11], [0, 11.0, -16.5, 30, 11]]) { const l = new T.PointLight(0xffb866, f, r, 1.6); l.position.set(x, y, z); grupo.add(l); }
  return {};
}
