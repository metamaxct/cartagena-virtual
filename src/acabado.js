// Acabado visual común a toda la ciudad: color de cámara, oscurecido de esquinas y bajos, luz de las farolas
// sobre suelo y fachadas, y relieve y brillo de los materiales cercanos.
// Los trozos de sombreador de three.js se amplían una sola vez, antes de compilar nada: así ningún material cambia
// su onBeforeCompile (clipStaticMeshes solo recorta los que lo tienen intacto) ni hace falta una pasada extra
// de pantalla completa. Intensidades y radios, a ojo.
import {attachOcclusion} from './static-ao.js';
import * as THREE from '../vendor/three.module.js';

// three.js copia los uniformes de cada material, pero conserva por referencia los objetos corrientes:
// con cambiarlos aquí, cambian en todos.
const plain = (x = 0, y = 0, z = 0, w = 0) => ({ x, y, z, w });
export const finish = {
  area: plain(),            // esquina x, z; 1/lado; intensidad (0 = apagado)
  key: plain(),
  grade: plain(),
  mood: plain(0, 0),        // luz de farolas, brillo de los suelos
  sun: plain(0, 1, 0, 0),   // dirección e intensidad del sol
  sky: plain(),             // color del horizonte
  map: { value: null },
};

const N = 256, STEP = 2;    // ventana de 512 m con texeles de 2 m
const SIDE = N * STEP;
const cells = new Uint16Array(N * N * 4);
const texture = new THREE.DataTexture(cells, N, N, THREE.RGBAFormat, THREE.HalfFloatType);
texture.magFilter = texture.minFilter = THREE.LinearFilter;
texture.clone = () => texture; // la misma textura para todos los materiales

const chunk = THREE.ShaderChunk;
const DECLARE = `
uniform vec4 cvKey; uniform vec4 cvGrade; uniform vec4 cvArea; uniform vec4 cvMood; uniform vec4 cvSun; uniform vec4 cvSky; uniform highp sampler2D cvMap;
float cvHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cvNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(cvHash(i), cvHash(i + vec2(1., 0.)), f.x), mix(cvHash(i + vec2(0., 1.)), cvHash(i + 1.), f.x), f.y);
}
float cvGrain(vec2 p) { return cvNoise(p * 5.) * .62 + cvNoise(p * 17.) * .38; }
`;

// Relieve: revoco y piedra en las paredes, árido en los suelos. Se apaga entre 14 y 45 m, donde ya no se distingue.
const RELIEF = `
#ifdef CV_RELIEF
{
  float cvFar = length(vViewPosition);
  float cvNear = 1. - smoothstep(14., 45., cvFar);
  #ifdef CV_PACKED
    cvNear *= 1.-cvLoaded*cvMood.z;
  #endif
  if (cvNear > .01) {
    vec3 p = cameraPosition + (vec4(-vViewPosition, 0.) * viewMatrix).xyz;
    vec3 n = inverseTransformDirection(normal, viewMatrix);
    vec3 a = abs(n);
    vec3 du = a.x > max(a.y, a.z) ? vec3(0., 0., 1.) : vec3(1., 0., 0.);
    vec3 dv = a.y > max(a.x, a.z) ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
    vec2 uv = vec2(dot(p, du), dot(p, dv));
    // Los vidrios y rejas de las fachadas son colores oscuros: van lisos.
    cvNear *= smoothstep(.015, .09, dot(diffuseColor.rgb, vec3(.33)));
    float h = cvGrain(uv);
    vec2 slope = vec2(cvGrain(uv + vec2(.03, 0.)), cvGrain(uv + vec2(0., .03))) - h;
    vec3 bump = du * slope.x + dv * slope.y;
    normal = normalize(normal - (viewMatrix * vec4(bump, 0.)).xyz * cvNear * (a.y > .7 ? .24 : .2));
    diffuseColor.rgb *= 1. + (h - .5) * .14 * cvNear;
  }
}
#endif
`;

const LIGHT = `
#if defined(LAMBERT) || defined(PHONG)
if (cvArea.w > 0.) {
  vec3 cvP = cameraPosition + (vec4(-vViewPosition, 0.) * viewMatrix).xyz;
  vec3 cvN = inverseTransformDirection(normal, viewMatrix);
  vec2 cvUv = (cvP.xz + cvN.xz * 1.3 - cvArea.xy) * cvArea.z;
  vec2 cvOff = abs(cvUv - .5);
  float cvIn = 1. - smoothstep(.36, .48, max(cvOff.x, cvOff.y));
  if (cvIn > 0.) {
    // r y g: relieve de tejados y suelo, desenfocado cerca y lejos; b: suelo; a: luz de farolas.
    vec4 cvM = texture2D(cvMap, cvUv);
    float cvUp = cvP.y - cvM.b;
    float cvShade = .30 * clamp((cvM.r - cvP.y) / 5., 0., 1.) + .34 * clamp((cvM.g - cvP.y) / 13., 0., 1.);
    if (abs(cvN.y) < .5) cvShade += .20 * (1. - smoothstep(0., 1.6, cvUp));
    float cvAo = 1. - cvIn * cvArea.w * min(cvShade, .62);
    reflectedLight.indirectDiffuse *= cvAo;
    reflectedLight.directDiffuse *= mix(1., cvAo, .3);
    float cvLamp = cvM.a * cvMood.x * cvIn * (1. - smoothstep(3.5, 11., cvUp)) * step(-3., cvUp);
    reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .62, .29) * cvLamp * (.62 + .38 * abs(cvN.y));
  }
}
#ifdef CV_RELIEF
if (cvMood.y > 0.) {
  // Suelos y paredes pulidos por el uso: a ras devuelven algo de cielo y, de cara al sol, un brillo ancho.
  vec3 cvV = normalize(vViewPosition);
  float cvEdge = 1. - abs(dot(cvV, normal));
  float cvPow = cvEdge * cvEdge; cvPow *= cvPow;
  vec3 cvS = (viewMatrix * vec4(cvSun.xyz, 0.)).xyz;
  float cvSpec = pow(max(dot(normalize(cvV + cvS), normal), 0.), 26.) * cvSun.w;
  #if NUM_DIR_LIGHT_SHADOWS > 0 && defined(USE_SHADOWMAP)
    cvSpec *= min(1., dot(reflectedLight.directDiffuse, vec3(4.)) );
  #endif
  reflectedLight.indirectDiffuse += cvMood.y * (cvSky.rgb * cvPow * .13 + vec3(1., .86, .66) * cvSpec * .10);
}
#endif
#endif
`;

const once = (name, change) => { if (!chunk[name].includes('/*cv*/')) chunk[name] = `/*cv*/${change(chunk[name])}`; };
// Gradación en espacio lineal antes del mapeo tonal. La bruma tiene
// dispersión frontal hacia el sol y aumenta con la distancia de visión.
once('opaque_fragment',code=>`
#if defined(LAMBERT) || defined(PHONG)
  if(cvGrade.w>0.){
    if(cvKey.w>.0){
      // Softbox virtual de superficie amplia, solidaria a la cámara de fotos.
      float keyLight=smoothstep(-.48,1.,dot(normal,cvKey.xyz));
      outgoingLight+=diffuseColor.rgb*vec3(1.,.945,.84)*keyLight*cvKey.w*(1.-smoothstep(5.,30.,length(vViewPosition)));
    }
    float grey=dot(outgoingLight,vec3(.2126,.7152,.0722));
    vec3 gain=vec3(1.)+cvGrade.x*vec3(.14,.016,-.105)
      +cvGrade.y*vec3(-.055,.005,.105)+cvGrade.z*vec3(-.07,.008,.035);
    outgoingLight=mix(vec3(grey),outgoingLight,1.-cvGrade.z*.19)*gain;
    if(cvGrade.w>1. && cvSun.w>.01){
      float phase=max(dot(-normalize(vViewPosition),mat3(viewMatrix)*cvSun.xyz),0.);
      float haze=smoothstep(8.,190.,length(vViewPosition))*(.016+.042*cvGrade.z+.024*cvGrade.x);
      outgoingLight+=vec3(1.,.84,.64)*haze*pow(phase,12.)*cvSun.w;
    }
  }
#endif
${code}`);
once('lights_pars_begin', (code) => `${DECLARE}\n${code}`);
once('normal_fragment_maps', (code) => `${code}\n${RELIEF}`);
once('aomap_fragment', (code) => `${code}\n${LIGHT}`);
// La sombra se desvanece antes del borde del mapa de sombras, en vez de cortarse en línea recta.
once('shadowmap_pars_fragment', (code) => code.replace('return mix( 1.0, shadow, shadowIntensity );', `
  vec2 cvRim = abs(shadowCoord.xy - .5);
  return mix(1.0, shadow, shadowIntensity * (1. - smoothstep(.40, .5, max(cvRim.x, cvRim.y))));`));
// Muchos tejados y muros a dos caras tienen la normal hacia dentro: la separación de la sombra se aplica siempre
// hacia la luz, o esas superficies se rayarían con su propia sombra.
once('shadowmap_vertex', (code) => code.replace('shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias', `
  shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias * (dot(shadowWorldNormal,
    vec3(directionalShadowMatrix[ i ][ 0 ].z, directionalShadowMatrix[ i ][ 1 ].z, directionalShadowMatrix[ i ][ 2 ].z)) > 0. ? -1. : 1.)`));
// Color de cámara: sombras azuladas, luces cálidas, algo más de contraste y hombro suave en los blancos.
// El cielo, el mar y la niebla no pasan por aquí; por eso el giro de color es corto y no se nota la unión.
once('tonemapping_pars_fragment', (code) => code.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/, `
vec3 CustomToneMapping( vec3 color ) {
  color = max(color * toneMappingExposure, vec3(0.));
  float l = dot(color, vec3(.2126, .7152, .0722));
  color *= mix(vec3(.985, .995, 1.03), vec3(1.03, 1., .965), smoothstep(.02, .55, l));
  color *= pow(max(l, .0005) / .2, .10);
  float g = dot(color, vec3(.2126, .7152, .0722));
  color = max(mix(vec3(g), color, 1.10), vec3(0.));
  float peak = max(color.r, max(color.g, color.b));
  if (peak > .72) {
    float soft = 1. - .0784 / (peak - .72 + .28);
    color = mix(color * soft / peak, vec3(soft), .10 * smoothstep(.72, 2., peak));
  }
  return color;
}`));
for (const name of ['lambert', 'phong']) Object.assign(THREE.ShaderLib[name].uniforms, {
  cvKey: {value:finish.key}, cvGrade: { value: finish.grade }, cvArea: { value: finish.area }, cvMood: { value: finish.mood }, cvSun: { value: finish.sun }, cvSky: { value: finish.sky },
  cvMap: { value: texture },
});

export function prepareRenderer(renderer) {
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.toneMappingExposure = 1;
}

// Sombras y relieve para la obra fija. Los materiales con userData.smooth (chapa, plástico) van lisos. compact limita quién proyecta: el recorte por barrios no actúa en la
// pasada de sombras y una malla que cruza el mapa se dibujaría entera.
export function dressStatic(root, { compact = 420 } = {}) {
  root.traverse((mesh) => {
    if (!mesh.isMesh || mesh.isInstancedMesh) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (!list.every((m) => (m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !m.transparent)) return;
    mesh.receiveShadow = true;
    if (!mesh.castShadow && !mesh.groundTile && mesh.geometry.attributes.position) {
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      if (mesh.geometry.boundingSphere.radius < compact) mesh.castShadow = true;
    }
    for (const material of list) {
      if (material.emissiveMap || material.userData.smooth || material.defines?.CV_RELIEF !== undefined) continue;
      if(!mesh.groundTile)attachOcclusion(material);
      material.defines = { ...material.defines, CV_RELIEF: 1 };
      material.needsUpdate = true;
    }
  });
}

// Coches y peatones reciben la sombra de los edificios, pero no proyectan: ya llevan su mancha de contacto.
export function catchShade(root) {
  root.traverse((mesh) => {
    if (mesh.isMesh && (mesh.material.isMeshLambertMaterial || mesh.material.isMeshPhongMaterial)) mesh.receiveShadow = true;
  });
  return root;
}

// Desenfoque de caja por filas y columnas; tres pasadas se parecen a una gaussiana.
export function blur(source, n, radius, scratch = new Float32Array(source.length)) {
  const width = 2 * radius + 1;
  const pass = (from, to, along, across) => {
    for (let j = 0; j < n; j++) {
      const at = (i) => from[j * across + Math.max(0, Math.min(n - 1, i)) * along];
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += at(i);
      for (let i = 0; i < n; i++) {
        to[j * across + i * along] = sum / width;
        sum += at(i + radius + 1) - at(i - radius);
      }
    }
  };
  for (let k = 0; k < 2; k++) {
    pass(source, scratch, 1, n);
    pass(scratch, source, n, 1);
  }
  return source;
}

// Rellena por filas la huella de un edificio: roof manda donde sea más alto que lo que hubiera.
export function stampRing(heights, ring, holes, x0, z0, n, step, roof) {
  let top = Infinity, bottom = -Infinity;
  for (const p of ring) { top = Math.min(top, p[1]); bottom = Math.max(bottom, p[1]); }
  const j0 = Math.max(0, Math.ceil((top - z0) / step - 0.5)), j1 = Math.min(n - 1, Math.floor((bottom - z0) / step - 0.5));
  for (let j = j0; j <= j1; j++) {
    const z = z0 + (j + 0.5) * step, cuts = [];
    for (const loop of [ring, ...(holes ?? [])]) {
      for (let k = 0, m = loop.length - 1; k < loop.length; m = k++) {
        const [ax, az] = loop[m], [bx, bz] = loop[k];
        if ((az > z) !== (bz > z)) cuts.push(ax + ((bx - ax) * (z - az)) / (bz - az));
      }
    }
    cuts.sort((a, b) => a - b);
    for (let c = 0; c + 1 < cuts.length; c += 2) {
      const i0 = Math.max(0, Math.ceil((cuts[c] - x0) / step - 0.5)), i1 = Math.min(n - 1, Math.floor((cuts[c + 1] - x0) / step - 0.5));
      for (let i = i0; i <= i1; i++) if (heights[j * n + i] < roof) heights[j * n + i] = roof;
    }
  }
}

// Mapa de alturas y farolas alrededor de la cámara. Se rehace por tramos de pocos milisegundos al alejarse.
export function createSurroundings(world, lamps, buildingTop) {
  const grid = new Map();
  const cell = (x, z) => `${Math.floor(x / 64)},${Math.floor(z / 64)}`;
  const put = (kind, x, z, value) => {
    const key = cell(x, z);
    if (!grid.has(key)) grid.set(key, { buildings: [], lamps: [] });
    grid.get(key)[kind].push(value);
  };
  for (const b of world.data.buildings) if (!b.gone && b.p?.length > 2) put('buildings', b.p[0][0], b.p[0][1], b);
  for (const lamp of lamps) put('lamps', lamp.x, lamp.z, lamp);
  const nearby = (kind, x0, z0, margin) => {
    const out = [];
    for (let i = Math.floor((x0 - margin) / 64); i <= Math.floor((x0 + SIDE + margin) / 64); i++) {
      for (let j = Math.floor((z0 - margin) / 64); j <= Math.floor((z0 + SIDE + margin) / 64); j++) {
        const bucket = grid.get(`${i},${j}`);
        if (bucket) out.push(...bucket[kind]);
      }
    }
    return out;
  };
  let job = null, cx = Infinity, cz = Infinity;
  // El relieve no cambia al circular. Reutilizar la intersección exacta de ambas
  // rejillas y publicar únicamente filas de un trabajo completado.
  let previousGround,previousX,previousZ;
  const glow=new Float32Array(N*N),scratch=new Float32Array(N*N);
  const next=new Uint16Array(N*N*4);

  function* bake(x0, z0) {
    const ground = new Float32Array(N * N);
    glow.fill(0);
    const dx=(x0-previousX)/STEP,dz=(z0-previousZ)/STEP;
    const overlap=previousGround && Math.abs(dx)<N && Math.abs(dz)<N;
    for (let j = 0; j < N; j++) {
      const cached=overlap && j+dz>=0 && j+dz<N;
      const start=cached?Math.max(0,-dx):0,end=cached?Math.min(N,N-dx):0;
      if(cached){
        const src=(j+dz)*N+dx;
        ground.set(previousGround.subarray(src+start,src+end),j*N+start);
      }
      const z=z0+(j+.5)*STEP;
      for(let i=0;i<start;i++)ground[j*N+i]=world.heightAt(x0+(i+.5)*STEP,z);
      for(let i=end;i<N;i++)ground[j*N+i]=world.heightAt(x0+(i+.5)*STEP,z);
      if (j % 8 === 7) yield;
    }
    const near = ground.slice();
    let k = 0;
    for (const b of nearby('buildings', x0, z0, 128)) {
      stampRing(near, b.p, b.holes, x0, z0, N, STEP, buildingTop(b));
      if (++k % 12 === 0) yield;
    }
    for (const { x, z, angle = 0 } of nearby('lamps', x0, z0, 16)) {
      const lx = (x + Math.sin(angle) * 1.2 - x0) / STEP - 0.5, lz = (z + Math.cos(angle) * 1.2 - z0) / STEP - 0.5;
      const R = 7;
      for (let j = Math.max(0, Math.ceil(lz - R)); j <= Math.min(N - 1, lz + R); j++) {
        for (let i = Math.max(0, Math.ceil(lx - R)); i <= Math.min(N - 1, lx + R); i++) {
          const d = ((i - lx) ** 2 + (j - lz) ** 2) / (R * R);
          if (d < 1) glow[j * N + i] += (1 - d) ** 3;
        }
      }
    }
    yield;
    const far = near.slice();
    blur(near, N, 1, scratch);
    yield;
    blur(far, N, 5, scratch);
    yield;
    const half = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < N * N; i++) {
      next[i * 4] = half(near[i]);
      next[i * 4 + 1] = half(far[i]);
      next[i * 4 + 2] = half(ground[i]);
      next[i * 4 + 3] = half(Math.min(1.4, glow[i]));
      if (i % 8192 === 8191) yield;
    }
    previousGround=ground;previousX=x0;previousZ=z0;
    cells.set(next);
    texture.needsUpdate = true;
    Object.assign(finish.area, { x: x0, y: z0, z: 1 / SIDE });
  }

  return function update(position, whole = false) {
    const lost = Math.hypot(position.x - cx, position.z - cz);
    if (lost > 60 && (!job || lost > 200)) {
      cx = Math.round(position.x / STEP) * STEP;
      cz = Math.round(position.z / STEP) * STEP;
      job = bake(cx - SIDE / 2, cz - SIDE / 2);
    }
    if (!job) return false;
    const end = performance.now() + 1.5;
    do { if (job.next().done) { job = null; return true; } } while (whole || performance.now() < end);
    return false;
  };
}
