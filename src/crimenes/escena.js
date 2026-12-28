// La mesa, la luz y el libro como objeto. Convierte los pliegos (listas de cartulinas) en mallas.
import * as THREE from '../../vendor/three.module.js';
import { PAG, giroHoja, pliego } from './plegado.js';
import { Pincel, lienzo, azar } from './papel.js';
import { cargaLaminas, material as muestra } from './laminas.js';
import { creaLibro } from './encuadernado.js';
import { crearVela } from './vela.js';
import { ponPapel } from './idioma.js';
const GRUESO = 0.2, TAPA = 0.05, VUELO = 0.06;

export function tela(c, r, color = true) { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t; }
export function crearEscena(canvas, { movil, ppu = movil ? 300 : 460 }) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.75 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const s = new THREE.Scene(); s.background = new THREE.Color('#050304'); s.fog = new THREE.Fog('#050304', 11, 24); const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 60), suelo = -GRUESO - TAPA;
  // una sola luz de verdad: la llama. Lo demás es el poco rebote que devuelve la habitación
  s.add(new THREE.HemisphereLight('#6d7690', '#7a4a28', 0.9)); const vela = crearVela(r, s, { suelo, movil });
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshStandardMaterial({ color: '#7d6047', roughness: 0.6 })); mesa.rotation.x = -Math.PI / 2; mesa.position.set(0.3, suelo, 0.4); mesa.receiveShadow = true; s.add(mesa);
  const listos = [Promise.all(['color', 'relieve', 'brillo'].map((n) => new THREE.TextureLoader().loadAsync(`./assets/crimenes/mesa-${n}.webp`))).then(([c, n, b]) => { for (const t of [c, n, b]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(4, 4); t.anisotropy = r.capabilities.getMaxAnisotropy(); } c.colorSpace = THREE.SRGBColorSpace; Object.assign(mesa.material, { map: c, normalMap: n, roughnessMap: b, roughness: 1 }); mesa.material.color.set('#fff'); mesa.material.normalScale.set(0.9, 0.9); mesa.material.needsUpdate = true; }).catch(() => {})];
  const relieve = new THREE.Texture(); relieve.wrapS = relieve.wrapT = THREE.RepeatWrapping; relieve.anisotropy = 4;
  const fibra = (w, h) => { const q = relieve.clone(); q.repeat.set(w / 0.8, h / 0.8); q.offset.set(w * 7.3 % 1, h * 3.1 % 1); q.needsUpdate = true; return q; };
  let libro = null; const izq = new THREE.Group(); s.add(izq); listos.push(cargaLaminas().then(() => { const i = muestra('cartulina-relieve'); if (i) relieve.image = i; libro = creaLibro(THREE, { r, s, izq, tela, muestra, GRUESO, TAPA, VUELO, movil }); }));
  const listo = Promise.all(listos);

  let caso = null, n = 0; const cache = new Map(), base = new THREE.Matrix4(), M = new THREE.Matrix4(), vx = new THREE.Vector3(), vy = new THREE.Vector3(), vz = new THREE.Vector3();
  const reverso = (m) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if(!gl_FrontFacing){ vec3 fb = texture2D(normalMap, vNormalMapUv).xyz * 2. - 1.; float hb = fract(sin(dot(floor(vMapUv * 260.), vec2(12.9898, 78.233))) * 43758.5453); diffuseColor.rgb = vec3(.47,.35,.22) * (1. + fb.x * 1.3 - fb.y) * (hb > .985 ? .62 : hb < .02 ? 1.3 : 1.); }').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(!gl_FrontFacing) totalEmissiveRadiance *= 0.;'); }; return m; };
  function material(p, corte) { const m = new THREE.MeshStandardMaterial({ map: tela(p.c, r), roughness: 0.9, side: THREE.DoubleSide, normalMap: fibra(p.r[1] - p.r[0], p.r[3] - p.r[2]), normalScale: new THREE.Vector2(0.38, 0.38) }); if (corte) m.alphaTest = 0.5; if (p.brillo) { m.emissiveMap = tela(p.brillo, r); m.emissive = new THREE.Color('#ffb866'); m.emissiveIntensity = 0.85; } return reverso(m); }
  /** El canto: la misma silueta, en cartón crudo, un poco más atrás. Da grosor al recorte cuando se ve de lado */
  function carton(m) { const c = new THREE.MeshStandardMaterial({ map: m.map, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide }); c.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = gl_FrontFacing ? vec3(.62,.5,.34) : vec3(.3,.2,.115);'); }; return c; }
  const CAPAS = movil ? [0.007] : [0.0045, 0.009];
  /** Etiqueta de cartulina con su ojal, para las piezas que se tocan */
  const etiquetas = new Map(), asa = (t, w) => { const k = t + w; if (etiquetas.has(k)) return etiquetas.get(k); const a = 0.115, p = new Pincel([-w / 2 - 0.02, w / 2 + 0.02, -a / 2 - 0.02, a / 2 + 0.02], ppu, 77); p.rec([[-w / 2 + 0.025, -a / 2], [w / 2, -a / 2], [w / 2, a / 2], [-w / 2 + 0.025, a / 2], [-w / 2, a / 2 - 0.03], [-w / 2, -a / 2 + 0.03]], '#ecd9a8', 0); p.disco(-w / 2 + 0.03, 0, 0.012, 0.012, '#8a1a1c', 0.003); p.letra(t, 0.012, -0.022, 0.062, '#3a120f', { peso: 'bold', ancho: w - 0.08 }); p.acaba(0.006); const m = new THREE.MeshStandardMaterial({ map: tela(p.c, r), roughness: 0.9, alphaTest: 0.5 }); m.emissive = new THREE.Color('#ffb066'); m.emissiveMap = m.map; m.emissiveIntensity = 0.12; const e = { m, g: new THREE.PlaneGeometry(p.r[1] - p.r[0], p.r[3] - p.r[2]) }; etiquetas.set(k, e); return e; };
  function monta(k) {
    if (cache.has(k)) return cache.get(k); const P = caso.pliegos[k](), g = new THREE.Group(), mats = new Map(), mallas = [], asas = [], cantos = []; let i = 1;
    for (const q of P.piezas) {
      let m, rl = q.r; if (q.liso) { m = mats.get(q.liso) || new THREE.MeshStandardMaterial({ color: q.liso, roughness: 1, side: THREE.DoubleSide }); mats.set(q.liso, m); }
      else { rl = q.lienzo.r; m = mats.get(q.lienzo.clave); if (!m) { const p = new Pincel(rl, ppu, i++ + k * 40); q.lienzo.arte(p); p.acaba(0.009); m = material(p, true); m.userData.asas = p.asas; if (q.embiste && !p.brillo) { m.emissiveMap = m.map; m.emissive = new THREE.Color('#ffd9b0'); m.emissiveIntensity = 0.36; } mats.set(q.lienzo.clave, m); } }
      const [x0, x1, y0, y1] = q.r, geo = new THREE.BufferGeometry(), u = (x) => (x - rl[0]) / (rl[1] - rl[0]), v = (y) => (y - rl[2]) / (rl[3] - rl[2]); geo.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0], 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([u(x0), v(y0), u(x1), v(y0), u(x1), v(y1), u(x0), v(y1)], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
      const o = new THREE.Mesh(geo, m); o.matrixAutoUpdate = false; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.userData = { q, gesto: q.gesto }; g.add(o); mallas.push(o);
      for (const [x, y, w, t] of q.gesto && !q.liso ? m.userData.asas : []) { const { m: mm, g: gg } = asa(t, w), a = new THREE.Mesh(gg, mm); a.position.set(x, y, 0.012); a.castShadow = true; a.receiveShadow = true; a.visible = false; a.userData.comun = true; o.add(a); asas.push({ a, id: q.gesto }); }
      if (!q.liso && !q.tirador) { const c = m.userData.canto ||= carton(m); for (const d of CAPAS) { const e = new THREE.Mesh(geo, c); e.position.z = -d; e.frustumCulled = false; e.receiveShadow = true; e.userData.canto = d; o.add(e); cantos.push(e); } }
    }
    const hojas = [-1, 1].map((lado) => { const rr = lado < 0 ? [-PAG.w, 0, -PAG.d / 2, PAG.d / 2] : [0, PAG.w, -PAG.d / 2, PAG.d / 2], p = new Pincel(rr, ppu, 900 + k * 2 + lado); (lado < 0 ? P.pag.izq : P.pag.der)(p); p.acaba(0); const o = new THREE.Mesh(new THREE.PlaneGeometry(PAG.w, PAG.d), new THREE.MeshStandardMaterial({ map: tela(p.c, r), roughness: 0.9, normalMap: fibra(PAG.w, PAG.d), normalScale: new THREE.Vector2(0.5, 0.5) })); o.geometry.translate(lado * PAG.w / 2, 0, 0); o.matrixAutoUpdate = false; o.receiveShadow = true; o.castShadow = true; o.userData = { hoja: lado }; g.add(o); return o; });
    g.matrixAutoUpdate = false; s.add(g); const e = { P, g, mallas, hojas, asas, cantos, v: Object.fromEntries(P.gestos.map((x) => [x.id, 0])), u: Object.fromEntries(P.gestos.map((x) => [x.id, 1])) }; cache.set(k, e); return e;
  }
  const marco = (o, m) => { vx.set(...m.ex); vy.set(...m.ey); vz.crossVectors(vx, vy).normalize(); o.matrix.makeBasis(vx, vy, vz).setPosition(...m.o); o.matrixWorldNeedsUpdate = true; };
  function coloca(paso) {
    izq.rotation.z = -(Math.PI - giroHoja(0, paso)); libro?.lomo(giroHoja(0, paso) / 2);
    for (let k = 0; k < n; k++) { const { media, giro } = pliego(k, paso), visto = media > 0.004; if (!visto && !cache.has(k)) continue; const c = visto ? monta(k) : cache.get(k); c.g.visible = visto; if (!visto) continue; const e = { media, v: c.v, u: c.u }; for (const { a, id } of c.asas) { const u = c.u[id] ?? 1, q = u * u * (3 - 2 * u) + 0.22 * Math.sin(Math.PI * u) * u; a.visible = u > 0.02; a.scale.setScalar(Math.max(0.01, q)); a.rotation.z = (1 - u) * 0.8 - 0.05; a.position.z = 0.012 + 0.12 * Math.sin(Math.PI * u); } for (const h of c.cantos) h.position.z = -h.userData.canto * Math.sin(media); /* al cerrarse, el cartón se aplasta con la pieza: si no, asoma por el otro lado de la hoja */ for (const o of c.mallas) { const q = o.userData.q; marco(o, q.marco(e)); if (q.fulgor) o.material.emissiveIntensity = q.fulgor(c.v[q.gesto] ?? 0, c.v); if (q.oculta) o.visible = c.v[q.gesto] > (q.oculta === true ? 0.04 : q.oculta); if (q.tirador) o.visible = (c.u[q.gesto] ?? 1) > 0.02; } c.hojas.forEach((h, i) => { const l = i ? 1 : -1, si = Math.sin(media), co = Math.cos(media); marco(h, { o: [0, 0, 0], ex: [si, l * co, 0], ey: [0, 0, -1] }); }); c.g.matrix.copy(base.makeRotationZ(giro)); c.g.matrixWorldNeedsUpdate = true; }
  }
  function tira(i) { const c = cache.get(i); s.remove(c.g); c.g.traverse((o) => { if (o.userData.comun) return; o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.emissiveMap?.dispose(); o.material.dispose(); } }); cache.delete(i); }
  function olvida(k) { for (const i of [...cache.keys()]) if (Math.abs(i - k) > 1) tira(i); }
  /** Cambia el caso: suelta los pliegos del anterior */
  function usa(c) { for (const i of [...cache.keys()]) tira(i); caso = c; n = c.pliegos.length; ponPapel(c.papel); }
  return { r, s, cam, monta, coloca, olvida, usa, cache, vela, listo, libro: () => libro, THREE };
}
