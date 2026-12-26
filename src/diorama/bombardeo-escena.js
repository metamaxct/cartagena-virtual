// La noche del bombardeo: gente entre dos oleadas, sirena, carrera al refugio, reflectores y silencio. Nadie muere a la vista: lo ocurrido lo cuenta la guía.
import * as T from '../../vendor/three.module.js';
import { afueras, bombillas, lamparas, parpadeo, suave, uno, Fuego } from './foto-maqueta.js';
import { Obra } from './obra.js';
import { haz } from './fuegos.js';
import { tubo } from './puerto-barcos.js';
import { CICLO, SIRENA, OLEADA, FIN, gente, camino, donde, camilla, abajo, SOTANO, LAMPARA, AVIONES, reflectores, luceros, INCENDIARIA, INCENDIO, estallidos, altura } from './bombardeo-datos.js';
const { sin, cos, abs, max, min, PI, hypot, atan2, round } = Math, osc = (t, w, f = 0) => sin(t * w + f), lin = (h) => new T.Color(h).convertLinearToSRGB();
const ABAJO = new T.Vector3(0, -1, 0);
const PIEL = [0xd9a27a, 0xc68a60, 0xe2b18c, 0xcf9870], PELO = [0x2a1c14, 0x1c1614, 0x3a281c], ella = /senora|nina|enfermera/, viejos = /viejo|mayor/;

export async function construir(X) {
  const { E, juego, tallas, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, det, dato } = X, hora = (t) => ((t % CICLO) + CICLO) % CICLO;
  avisar('Salen los vecinos…'); await respiro();
  // ---------- los que van y vienen ----------
  const P = [0, 0, 0], tono = (n, c, i) => ({ piel: PIEL[i % 4], pelo: viejos.test(n) ? 0x8f8a84 : PELO[i % 3], mujer: ella.test(n), tela: c[0], manto: c[1], orla: 0xb9a98c, opciones: { seda: 0.08 } });
  // Por cada puerta pasan de uno en uno: quien coincidiría con otro sale un poco más tarde
  const turno = gente.filter((_, i) => !ligera || i % 3 < 2).map((p, i) => { const c = camino(p), v = p.v || 2.5, n = c.pts.findIndex(([x, , z]) => hypot(x - p.puerta[1][0], z - p.puerta[1][1]) < 0.05); return { p, c, v, L: c.l.at(-1), umbral: n < 0 ? c.l.at(-1) : c.l[n], sale: SIRENA[0] + 0.6 + (i % 5) * 0.35, vuelve: FIN + 0.2 + (i % 4) * 0.3 }; });
  // Se mira en el umbral y al pie de la rampa, porque no todos andan igual de deprisa
  for (const [k, llega] of [['sale', (o) => [o.umbral, o.L - 1].map((d) => o.sale + d / o.v)], ['vuelve', (o) => [1, o.L - o.umbral].map((d) => o.vuelve + d / o.v)]]) { const ult = new Map(); for (const o of [...turno].sort((a, b) => llega(a)[0] - llega(b)[0])) { const q = String(o.p.puerta[1]), u = ult.get(q) || [-99, -99], d = max(...llega(o).map((h, j) => u[j] + 0.42 - h)); if (d > 0) o[k] += d; ult.set(q, llega(o)); } }
  const personas = turno.map(({ p, c, v, L, sale, vuelve }, i) => {
    const f = i * 1.7;
    return E.entra(p.t, tono(p.t, p.c, i), (a, t) => {
      const u = hora(t); let s, sentido = 1, quieto = false; if (u < sale) { s = 0; quieto = true; } else if (u < vuelve) s = (u - sale) * v; else { s = L - (u - vuelve) * v; sentido = -1; if (s <= 0) quieto = true; } const dentro = s >= L; a.g.visible = !dentro || !!p.baja; s = max(0, min(L, s));
      if (quieto) { a.g.position.set(c.pts[0][0], c.pts[0][1], c.pts[0][2]); a.g.rotation.y = p.en[2]; a.anda(0, 0); hace[p.gesto || 'mira'](a, t, f); a.gira('brazoI'); return; }
      const g = donde(c, s, P); a.g.position.set(P[0], P[1], P[2]); if (dentro) { a.g.rotation.y = p.baja?.[2] || 0; a.anda(0, 0); encoge(a, t, f, u); return; }
      a.g.rotation.y = g + (sentido < 0 ? PI : 0); const k = s * 3.6 * sentido, m = ella.test(p.t) ? 0.7 : 1; a.anda(k, 0.95, m); a.gira('torso', 0.12, 0.07 * sin(k), 0); a.gira('cabeza', -0.05, 0.16 * osc(t, 1.1, f), 0); if (!/farol|cubo|pala|viejo|rebeca/.test(p.t)) { a.gira('brazoD', 0.5 * sin(k)); a.gira('brazoI', -0.5 * sin(k)); } else { a.gira('brazoD'); a.gira('brazoI'); }
    }, [p.en[0], 0, p.en[1], p.en[2]], p.t === 'w_g_nina' ? 1 : ella.test(p.t) ? 0.97 : 1);
  });
  // ---------- camilla ----------
  const via = { pts: camilla.camino.flatMap(([x, z], i, l) => { const q = l[i + 1]; if (!q) return [[x, altura(x, z), z]]; const n = max(1, round(hypot(q[0] - x, q[1] - z) / 0.7)); return Array.from({ length: n }, (_, j) => { const X2 = x + ((q[0] - x) * j) / n, Z = z + ((q[1] - z) * j) / n; return [X2, altura(X2, Z), Z]; }); }) }; via.l = [0]; for (let i = 1; i < via.pts.length; i++) via.l.push(via.l[i - 1] + hypot(...via.pts[i].map((v, k) => v - via.pts[i - 1][k])));
  const util = new T.Group(); { const O = new Obra(), g = new T.Group(); for (const s of [-1, 1]) tubo(O, 'liso', [[s * 0.27, 0, -1.25], [s * 0.27, 0, 1.25]], 0.022, 6, lin(0x8a6a44)); O.box('trapo', 0, -0.06, 0, 0.52, 0.03, 1.86, { color: lin(0x8d866f), skip: '' }); O.box('trapo', 0, -0.03, -0.72, 0.36, 0.09, 0.28, { color: lin(0xcfc8b6), bevel: 0.03, skip: '' }); O.meshes(mats, g); util.add(g); } escena.add(util);
  const tramo = (t) => { const u = hora(t); return { u, s: max(0, (u - camilla.entra) * camilla.v), va: u > camilla.entra && u < camilla.sale }; }, Q = [0, 0, 0], tope = via.l.at(-1);
  for (const [k, sig] of [[0, 1], [1, -1]]) E.entra('w_g_camilla', tono('', k ? [0x4c5058, 0x3a3f48] : [0x5c5238, 0x3b382f], k + 1), (a, t) => { const { s, va } = tramo(t), q = s - (k ? camilla.largo * 0.92 : 0); a.g.visible = va && q > 0; a.g.rotation.y = donde(via, min(q, tope - (k ? camilla.largo * 0.92 : 0)), Q); a.g.position.set(Q[0], Q[1], Q[2]); const parado = s >= tope, f = s * 4.2 + k; a.anda(f, parado ? 0 : 0.62); a.gira('torso', 0.05, 0.02 * sin(f), 0); a.gira('cabeza', 0.05, k ? 0.2 * osc(t, 0.7) : 0.15 * osc(t, 0.5), 0); void sig; }, [0, 0, 0, 0], 1);
  const herido = E.entra('w_g_manta', tono('', [0x6d5a4a, 0x4a4540], 2), (a, t) => { const { s, va } = tramo(t), m = s - camilla.largo * 0.46; util.visible = a.g.visible = va && m > 0; const g = donde(via, min(m, tope - camilla.largo * 0.46), Q); util.position.set(Q[0], Q[1] + 0.8 + 0.012 * sin(s * 8), Q[2]); util.rotation.y = g; dato.camilla[0] = Q[0]; dato.camilla[2] = Q[2]; a.g.rotation.order = 'YXZ'; a.g.rotation.set(-PI / 2, g, 0); a.g.position.set(Q[0] + 0.86 * sin(g), Q[1] + 0.92, Q[2] + 0.86 * cos(g)); a.anda(0, 0); a.gira('cabeza', 0.16, 0.2 * osc(t, 0.5), 0); }, [0, 0, 0, 0], 0.96); void herido;
  // ---------- los que ya estaban en el sótano ----------
  avisar('Bajan al sótano…'); await respiro(); const PANO = [0x4c4a44, 0x5b4636, 0x3a4250, 0x6a5a48, 0x2f3036, 0x5a3a36, 0x4a5a4c];
  abajo.forEach(([k, x, z, g, alto], i) => { if (ligera && i % 3 === 2) return; E.entra(k, tono(k, [PANO[(i * 3) % 7], PANO[(i * 5 + 2) % 7]], i), (a, t) => { if (!alto) a.anda(0, 0); encoge(a, t, i * 2.1, hora(t)); }, [x, SOTANO.y + alto, z, g], ella.test(k) && !/nina/.test(k) ? 0.97 : 1); });
  // ---------- luces ----------
  const L = lamparas(escena, nivel), llamitas = luceros.map(([x, z]) => [x, altura(x, z) + 0.13, z, 0xffb45c, 1.1]), encendidas = bombillas(llamitas, { radio: 0.036, k: 8 }), candil = bombillas([[LAMPARA[0], LAMPARA[1], LAMPARA[2], 0xffd9a0, 1]], { radio: 0.03, k: 12 }); escena.add(encendidas, candil); soltar.push(encendidas.material, candil.material);
  const fSot = focos.pon(0xffb978, ligera ? 34 : 15, LAMPARA[0], LAMPARA[1] + 0.35, LAMPARA[2], 11), fMano = focos.pon(0xffae62, 17, 0, -90, 0, 11), fSuelo = luceros.map(([x, z]) => focos.pon(0xffa858, 15, x, altura(x, z) + 0.55, z, 10)), fInc = focos.pon(0xffe2c0, 13, INCENDIARIA[0], 0.5, INCENDIARIA[1], 10), fLejos = focos.pon(0xff7a30, 900, INCENDIO[0] * 0.55, 26, INCENDIO[2] * 0.55, 90);
  const candela = ligera ? null : L.pon(0xffb978, 34, LAMPARA[0], 0.9, LAMPARA[2] - 0.4, { hacia: [LAMPARA[0], SOTANO.y, LAMPARA[2] - 0.6], cono: 1.25, lejos: 9, tam: 1024, borde: 0.9 }), farolG = ligera ? null : L.pon(0xffae62, 60, -9, 3.6, -6, { hacia: [-9.4, -0.8, -3.4], cono: 1.2, lejos: 16, tam: 1024, borde: 1 });
  // Bomba incendiaria que dos vecinos apagan con arena [H]
  const brasa = new Fuego([[INCENDIARIA[0], 0.02, INCENDIARIA[1], 0.42]], { n: ligera ? 24 : 60, semilla: 9 }); escena.add(brasa.m); soltar.push(brasa);
  // Farol de mano: la llama sigue al antebrazo
  const J = tallas.get('w_g_farol')[0].userData.joints, FAROL = [-0.235, 1.03, 0.36], enMano = new T.Vector3(FAROL[0] - J.antebrazoD[0], FAROL[1] - J.antebrazoD[1], FAROL[2] - J.antebrazoD[2]), punto = bombillas([[0, 0, 0, 0xffb45c, 1.2]], { radio: 0.036, k: 8 }), v = new T.Vector3(); escena.add(punto); soltar.push(punto.material); const guia = personas[0];
  // ---------- cielo ----------
  const cielo = new T.Group(), haces = reflectores.map(([x, z, f]) => { const m = haz(0xcfe0ff, 170, 5.2); m.position.set(x, -3, z); m.userData.f = f; cielo.add(m); soltar.push(m.material); return m; }), aviones = trimotores(mats, soltar), flak = antiaereos(soltar), resplandor = incendio(soltar); escena.add(cielo, aviones, flak.m, resplandor.m);
  const lejos = afueras(escena, (O) => alrededor(O, rnd, det), { ...mats, umbralLuz: 1.1, fuerzaLuz: 0 }, { borde: [-29, 29, -22.5, 20.5], alto: 30, dentro: [18, 32] }); soltar.push(lejos);
  const ap = new T.Vector3(); void uno; void uT;
  return {
    lejos, personas, antesDeReflejar(q) { cielo.visible = !q; flak.m.visible = !q; },
    actualiza(t, c) {
      const u = hora(t), noche = 1 - suave(SIRENA[0] + 1, SIRENA[0] + 5, u) + suave(FIN + 1, FIN + 5, u), ola = suave(OLEADA[0] - 5, OLEADA[0], u) * (1 - suave(OLEADA[1], OLEADA[1] + 4, u)), tiembla = suave(OLEADA[0] + 4, OLEADA[0] + 9, u) * (1 - suave(OLEADA[1] - 8, OLEADA[1], u));
      encendidas.visible = noche > 0.05; fSuelo.forEach((i, k) => focos.brilla(i, noche * parpadeo(t, k * 2.3) + 0.001)); if (farolG) farolG.intensity = 60 * noche * parpadeo(t, 4);
      const vela = parpadeo(t, 1) * (1 - 0.3 * tiembla * (0.5 + 0.5 * osc(t, 7.3) * osc(t, 3.1))); focos.brilla(fSot, vela); if (candela) candela.intensity = 34 * vela;
      const arde = 1 - suave(5, 19, u) + suave(FIN - 9, FIN - 6, u); brasa.actualiza(t, max(0, min(1, arde)) * 0.8); focos.brilla(fInc, max(0, min(1, arde)) * parpadeo(t * 1.3, 5));
      guia.g.updateMatrixWorld(true); v.copy(enMano).applyMatrix4(guia.h.antebrazoD.matrixWorld); punto.position.copy(v); focos.uFocoP.value[max(0, fMano)].set(v.x, v.y, v.z, 11); focos.brilla(fMano, parpadeo(t, 3) * (0.25 + 0.75 * noche));
      for (const h of haces) { const f = h.userData.f; ap.set(AVIONES.desde[0] * 0.55 + (AVIONES.hasta[0] - AVIONES.desde[0]) * 0.55 * max(0, min(1, (u - AVIONES.entra) / 25)) + 34 * osc(t, 0.33, f), AVIONES.y + 14 * osc(t, 0.27, f * 2), -97 + 26 * osc(t, 0.23, f * 3)).sub(h.position).normalize(); h.quaternion.setFromUnitVectors(ABAJO, ap); h.userData.u.uK.value = 26 * ola; h.visible = ola > 0.01; }
      const w = (u - AVIONES.entra) / (AVIONES.sale - AVIONES.entra); aviones.visible = w > 0 && w < 1; aviones.position.set(AVIONES.desde[0] + (AVIONES.hasta[0] - AVIONES.desde[0]) * w, AVIONES.y, AVIONES.desde[1] + (AVIONES.hasta[1] - AVIONES.desde[1]) * w); for (const g of aviones.children) for (const h of g.userData.helices) h.rotation.z = t * 31;
      flak.actualiza(u); resplandor.actualiza(t); focos.brilla(fLejos, 0.8 + 0.2 * parpadeo(t * 0.35)); lejos.ve(c.position); L.actualiza(); dato.tiembla = tiembla;
    },
  };
}
// Lo que hace cada uno mientras espera
const alma = (a, t, f, k = 1) => { a.gira('torso', 0.015 * osc(t, 1.4, f), 0.06 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.05 + 0.05 * osc(t, 0.5, f), 0.3 * k * osc(t, 0.37, f * 2), 0); };
const hace = {
  mira: alma,
  cava(a, t, f) { const u = (t * 0.42 + f) % 1, baja = suave(0, 0.3, u) * (1 - suave(0.42, 0.62, u)), echa = suave(0.5, 0.68, u) * (1 - suave(0.75, 1, u)); a.gira('torso', 0.5 * baja + 0.08, 0.5 * echa, 0); a.gira('cabeza', 0.12, 0.1 * osc(t, 0.5, f), 0); },
  arena(a, t, f) { const u = (t * 0.3 + f) % 1, k = suave(0.1, 0.35, u) * (1 - suave(0.5, 0.75, u)); a.gira('torso', 0.12 + 0.3 * k, -0.35 * k, 0); a.gira('cabeza', 0.2, 0, 0); a.gira('brazoD', -0.75 * k, 0, -0.1 * k); },
};
function encoge(a, t, f, u) { const k = suave(OLEADA[0] + 3, OLEADA[0] + 8, u) * (1 - suave(OLEADA[1] - 6, OLEADA[1], u)); a.gira('torso', 0.12 * k + 0.012 * osc(t, 1.5, f), 0.05 * osc(t, 0.3, f), 0); a.gira('cabeza', 0.24 * k - 0.16 * k * max(0, osc(t, 0.45, f)) + 0.04 * osc(t, 0.5, f), (0.28 - 0.14 * k) * osc(t, 0.35, f * 2), 0); }

// ---------- en el aire ----------
// Tres trimotores de ala baja y tren fijo, en siluetas sin insignias; bajados de altura y reducidos
function trimotores(mats, soltar) {
  const O = new Obra(), g = new T.Group(), gris = lin(0x6b7076), F = (mat, z0, z1, r, x = 0, y = 0) => { const n = 10; for (let i = 0; i < r.length - 1; i++) for (let j = 0; j < n; j++) { const a = (j / n) * 2 * PI, b = ((j + 1) / n) * 2 * PI, za = z0 + ((z1 - z0) * i) / (r.length - 1), zb = z0 + ((z1 - z0) * (i + 1)) / (r.length - 1), p = (k, s, z) => [x + r[k] * cos(s), y + r[k] * 1.12 * sin(s), z]; O.quad(mat, p(i, a, za), p(i, b, za), p(i + 1, b, zb), p(i + 1, a, zb), gris); } };
  F('trapo', -9.2, 9, [0.25, 0.7, 0.95, 1, 1, 1, 1, 0.92, 0.6]); for (const s of [-1, 1]) { const A = [s * 0.6, -0.6, 3.4], B = [s * 14.6, 0.55, 0.9], C = [s * 14.6, 0.55, -0.7], D = [s * 0.6, -0.6, -1.9]; O.quad('trapo', A, B, C, D, gris); O.quad('trapo', A.map((v, i) => v - (i === 1 ? 0.35 : 0)), B, C, D.map((v, i) => v - (i === 1 ? 0.35 : 0)), lin(0x565b61)); F('trapo', 1.6, 5.2, [0.35, 0.62, 0.7, 0.55], s * 4.6, -0.2); O.quad('trapo', [s * 0.2, 0.5, -7.2], [s * 4.9, 0.55, -8], [s * 4.9, 0.55, -9.3], [s * 0.2, 0.5, -9.3], gris); tubo(O, 'trapo', [[s * 1.6, -0.6, 1.8], [s * 1.9, -2.2, 1.9]], 0.12, 5, gris); O.box('trapo', s * 1.9, -2.7, 1.9, 0.4, 0.95, 1.5, { color: gris, bevel: 0.15, skip: '' }); } O.quad('trapo', [0, 0.5, -6.6], [0, 0.5, -9.4], [0, 3.3, -9.4], [0, 3.1, -8.2], gris);
  const base = new T.Group(); O.meshes(mats, base); const mh = new T.MeshBasicMaterial({ color: 0x3a4048, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }), gh = new T.PlaneGeometry(2.9, 0.16); soltar.push(mh); base.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  for (const [x, y, z] of [[0, 0, 0], [-19, -2, -17], [20, 1, -15]]) { const a = new T.Group(); a.add(base.clone()); a.userData.helices = [[0, 0, 9.15], [-4.6, -0.2, 5.3], [4.6, -0.2, 5.3]].map((p) => { const h = new T.Mesh(gh, mh); h.position.set(...p); a.add(h); return h; }); a.position.set(x, y, z); a.scale.setScalar(AVIONES.escala); g.add(a); }
  g.rotation.y = atan2(AVIONES.hasta[0] - AVIONES.desde[0], AVIONES.hasta[1] - AVIONES.desde[1]); g.visible = false; return g;
}
// Estallidos de la defensa: un punto que se enciende y una nube que se deshace. Pequeños y espaciados: nunca iluminan la pantalla
function antiaereos(soltar) {
  const g = new T.BufferGeometry(), u = { uH: { value: 0 }, uAlto: { value: 500 } }; g.setAttribute('position', new T.Float32BufferAttribute(estallidos.flatMap((e) => e.slice(0, 3)), 3)); g.setAttribute('aT', new T.Float32BufferAttribute(estallidos.map((e) => e[3]), 1));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'attribute float aT; uniform float uH, uAlto; varying float vE; void main(){ vE=uH-aT; vec4 q=modelViewMatrix*vec4(position+vec3(.35*max(0.,vE),0.,0.),1.); gl_Position=vE<0.||vE>7.?vec4(2.,2.,2.,1.):projectionMatrix*q; gl_PointSize=(1.2+2.2*(1.-exp(-vE*1.6)))*projectionMatrix[1][1]*uAlto/-q.z; }', fragmentShader: 'varying float vE; void main(){ vec2 q=gl_PointCoord-.5; float r=length(q)*2.; if(r>1.) discard; float b=.75+.25*sin(q.x*17.+2.*sin(q.y*13.)), n=(1.-r)*b, f=exp(-vE*5.)*smoothstep(0.,.05,vE)*exp(-r*r*7.); float a=n*.5*smoothstep(7.,1.,vE)*smoothstep(0.,.4,vE); gl_FragColor=vec4(vec3(.055,.06,.075)*a+vec3(1.5,.85,.42)*f,a); }' }));
  m.frustumCulled = false; m.onBeforeRender = (r) => { const t = r.getRenderTarget(); u.uAlto.value = (t ? t.height : r.domElement.height) * 0.5; }; soltar.push(m.material); return { m, actualiza(h) { u.uH.value = h; } };
}
// Resplandor de un almacén de maderas que arde lejos, sobre los tejados
function incendio(soltar) {
  const u = { uK: { value: 1 }, uT: { value: 0 } }, m = new T.Mesh(new T.PlaneGeometry(120, 62), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying vec2 vP; void main(){ vP=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vP; uniform float uK,uT; void main(){ float y=vP.y+1.; float n=.5+.5*sin(vP.x*9.+uT*.23+2.*sin(y*5.-uT*.4)); float d=exp(-vP.x*vP.x*7.)*exp(-y*2.1)*(.7+.3*n)*smoothstep(1.,.6,abs(vP.x))*smoothstep(2.,1.2,y); gl_FragColor=vec4(vec3(1.,.36,.1)*d*.34*uK,1.); }' }));
  m.position.set(INCENDIO[0], INCENDIO[1] + 31, INCENDIO[2]); m.rotation.y = atan2(-INCENDIO[0], -INCENDIO[2]); m.renderOrder = 1; soltar.push(m.material); return { m, actualiza(t) { u.uT.value = t; u.uK.value = 0.85 + 0.15 * parpadeo(t * 0.4); } };
}
// Calles vecinas a oscuras: volúmenes genéricos
function alrededor(O, rnd, det) {
  const S = (x0, x1, z0, z1) => O.quad('fondoS', [x0, -0.02, z1], [x1, -0.02, z1], [x1, -0.02, z0], [x0, -0.02, z0], 0.7); S(-150, 150, 22.5, 130); S(-150, 150, -140, -24.5); S(-150, -31, -24.5, 22.5); S(31, 150, -24.5, 22.5);
  const TONO = [0xc9b48c, 0xb98a72, 0xcfc4a8, 0x9da898, 0xb99c6c], caja = (x, z, w, h, d) => O.at(x, 0, z, 0, () => { const c = lin(TONO[(rnd() * 4.99) | 0]).multiplyScalar(0.8), X = w / 2, Z = d / 2, q = (a, b, L) => O.quad('fondoC', [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], c, 1, [[0, 0], [L, 0], [L, h], [0, h]]); q([-X, Z], [X, Z], w); q([X, Z], [X, -Z], d); q([X, -Z], [-X, -Z], w); q([-X, -Z], [-X, Z], d); O.quad('fondoL', [-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z], c); });
  for (let i = -7; i < 8; i++) for (let j = -7; j < 8; j++) { const x = i * 15 + (i > 0 ? 7 : -7) + 4, z = j * 15 + (j > 0 ? 6 : -6); if (rnd() > det + 0.25 || (x > -40 && x < 41 && z > -33 && z < 31)) continue; if (x > 31 && z > 0.5 && z < 10.5) continue; caja(x, z, rnd(11, 14), rnd(8, 15), rnd(11, 14)); }
} void abs;
