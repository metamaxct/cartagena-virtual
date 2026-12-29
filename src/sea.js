import * as THREE from '../vendor/three.module.js';
import { dryDockGLSL, DRY_DOCK } from './dique-seco.js';

// Oleaje trocoidal (Gerstner) con reflejo de Fresnel, adaptado en versión ligera de las ideas de
// ocean-waves-cpp (MIT, github.com/nanameru-dev/ocean-waves-cpp): velocidad de cada ola por la
// relación de dispersión en aguas profundas, normales sacadas de las propias olas, Fresnel de Schlick
// con el cielo como reflejo y espuma donde las crestas se comprimen. Dentro de la dársena el mar
// queda casi en calma; fuera de la bocana las olas crecen.

// Olas largas: mueven los vértices (paso de 3 m cerca de la cámara) y dan la altura a los barcos.
// [dirección x, dirección z, longitud de onda m, amplitud m en mar abierto, desfase]
export const SWELL = [
  [0.33, 0.944, 78, 0.30, 0.0],
  [0.80, 0.60, 54, 0.16, 1.7],
  [-0.45, 0.893, 46, 0.11, 4.1],
];
// Olas cortas: solo en las normales del píxel, con menos peso al alejarse.
const CHOP = [
  [0.62, 0.785, 17, 0.11, 2.3],
  [-0.2, 0.98, 11.5, 0.07, 5.2],
  [0.93, 0.37, 7.3, 0.045, 0.9],
  [0.1, 0.995, 4.4, 0.026, 3.6],
  [0.71, -0.35, 2.7, 0.015, 1.2],
  [-0.6, 0.8, 1.7, 0.009, 4.4],
];
const CALM = 0.22; // fracción del oleaje que llega dentro del puerto
const STEEP = 0.55; // apuntamiento de las crestas (0 = senos, 1 = cúspide)
const G = 9.81;
// Temporal: cuánto crece el mar de fondo a cielo abierto, además del viento. Con 3,2 las crestas llegan a unos
// 3 m y los senos no destapan el fondo (4 m). Dentro de la bahía sólo queda el viento: alrededor de 0,3 m.
const STORM = 3.2;

const glslWaves = (name, list) => `const int ${name}_N = ${list.length};
vec4 ${name}_W[${list.length}];
void ${name}_init() {
${list.map(([dx, dz, L, A, ph], i) => {
    const n = Math.hypot(dx, dz);
    return `  ${name}_W[${i}] = vec4(${(dx / n).toFixed(4)}, ${(dz / n).toFixed(4)}, ${(2 * Math.PI / L).toFixed(5)}, ${A.toFixed(4)});`;
  }).join('\n')}
}
float ${name}_phase(int i) {
${list.map(([, , , , ph], i) => `  if (i == ${i}) return ${ph.toFixed(3)};`).join('\n')}
  return 0.0;
}`;

const HARBOUR = `
// Dentro de la dársena hay cantiles, sin una lengua de arena ni rompiente continua.
float harbourMask(vec2 p) {
  // Fuera de estos rectángulos todas las rampas de abrigo valen cero.
  if (p.y > 1850.0 || p.x > 1200.0) {
    if (p.y < 2700.0 || p.y > 3800.0 || p.x < 1600.0 || p.x > 3000.0) return 0.0;
    return smoothstep(1600.0, 1700.0, p.x) * (1.0 - smoothstep(2900.0, 3000.0, p.x))
      * smoothstep(2700.0, 2800.0, p.y) * (1.0 - smoothstep(3700.0, 3800.0, p.y));
  }
  if (p.x < -2200.0 || p.y < -160.0) return 0.0;
  float harbour = smoothstep(-420.0, -320.0, p.x) * (1.0 - smoothstep(1040.0, 1200.0, p.x))
    * smoothstep(150.0, 190.0, p.y) * (1.0 - smoothstep(1190.0, 1260.0, p.y));
  float fishingBasin = smoothstep(700.0, 788.0, p.x) * (1.0 - smoothstep(1056.0, 1140.0, p.x))
    * smoothstep(96.0, 119.0, p.y) * (1.0 - smoothstep(434.0, 499.0, p.y));
  if (p.x >= 95.0) return max(harbour, fishingBasin);
  // Algameca Grande, tras el espigón de la estación naval, y el caño de la Algameca Chica.
  float algameca = smoothstep(-2200.0, -2150.0, p.x) * (1.0 - smoothstep(-1760.0, -1690.0, p.x))
    * smoothstep(1540.0, 1580.0, p.y) * (1.0 - smoothstep(1800.0, 1850.0, p.y));
  float algamecaChica = smoothstep(-1490.0, -1460.0, p.x) * (1.0 - smoothstep(-1250.0, -1210.0, p.x))
    * smoothstep(1100.0, 1130.0, p.y) * (1.0 - smoothstep(1500.0, 1540.0, p.y));
  // Dársena del Arsenal, Navantia y el muelle del Espalmador, y el antepuerto al abrigo del dique de Navidad.
  float arsenal = smoothstep(-1340.0, -1300.0, p.x) * (1.0 - smoothstep(-330.0, -300.0, p.x))
    * smoothstep(-160.0, -120.0, p.y) * (1.0 - smoothstep(1180.0, 1230.0, p.y));
  float navidad = smoothstep(-500.0, -460.0, p.x) * (1.0 - smoothstep(95.0, 135.0, p.x))
    * smoothstep(1150.0, 1190.0, p.y) * (1.0 - smoothstep(1700.0, 1740.0, p.y));
  return max(max(harbour, arsenal), max(max(algameca, algamecaChica), navidad));
}
// Junto a tierra el oleaje se amortigua para no pasar por encima de playas y escolleras.
float shoreCalm(float shore) { return mix(0.3, 1.0, smoothstep(0.03, 0.35, shore)); }
// El temporal entra por la bocana: en la bahía, entre los diques y la punta de la Podadera, va creciendo hacia
// fuera; pegado a tierra se queda en marejada para no pasar por encima de muelles y paseos.
float stormState(vec2 p, float shore) {
  float bay = smoothstep(-1200.0, -900.0, p.x) * (1.0 - smoothstep(1100.0, 1400.0, p.x)) * (1.0 - smoothstep(1600.0, 2300.0, p.y));
  return (1.0 - harbourMask(p)) * (1.0 - bay) * smoothstep(0.12, 1.0, shore);
}
float seaState(vec2 p) { return mix(1.0, ${CALM.toFixed(3)}, harbourMask(p)); }
`;

const SHORE = `
uniform sampler2D outerShore;
uniform vec2 outerOrigin;
uniform vec2 outerSize;
float distanceFromLand(vec2 p) {
  vec2 uv = (p - shoreOrigin) / shoreSize;
  if (all(greaterThanEqual(uv,vec2(0.0))) && all(lessThanEqual(uv,vec2(1.0)))) return texture2D(shoreTexture,uv).r;
  uv = (p - outerOrigin) / outerSize;
  if (all(greaterThanEqual(uv,vec2(0.0))) && all(lessThanEqual(uv,vec2(1.0)))) return texture2D(outerShore,uv).r;
  return 1.0;
}`;

const VERTEX = `
uniform vec2 origin;
uniform float elapsed;
uniform float wind;
uniform float storm;
uniform vec2 swellReach;
uniform sampler2D shoreTexture;
uniform vec2 shoreOrigin;
uniform vec2 shoreSize;
${SHORE}
varying vec3 vWater;
varying vec3 vMirror;
uniform mat4 reflectionMatrix;
varying vec2 vRest;
${HARBOUR}
${glslWaves('SW', SWELL)}
void main() {
  SW_init();
  vec2 p = position.xz + origin;
  float shore = distanceFromLand(p);
  float state = wind * seaState(p) * shoreCalm(shore);
  // Lejos, la malla es más ancha que las olas: allí sólo las dibuja la luz.
  if (storm > 0.0) state += storm * stormState(p, shore) * (1.0 - smoothstep(swellReach.x, swellReach.y, length(position.xz)));
  vec3 moved = vec3(p.x,0.0,p.y);
  for (int i = 0; i < SW_N; i++) {
    vec4 w = SW_W[i];
    float a = w.w * state;
    float f = w.z * dot(w.xy, p) - sqrt(${G} * w.z) * elapsed + SW_phase(i);
    moved.y += a * sin(f);
    moved.xz -= w.xy * (${STEEP} * a * cos(f));
  }
  vWater = moved;
  vMirror = (reflectionMatrix * vec4(moved,1.0)).xyw;
  vRest = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(moved, 1.0);
}`;

const FRAGMENT = `
uniform float elapsed;
uniform float wind;
uniform float storm;
uniform sampler2D shoreTexture;
uniform vec2 shoreOrigin;
uniform vec2 shoreSize;
${SHORE}
uniform vec2 visibility;
uniform int chopCount;
uniform sampler2D reflectionMap;
uniform bool reflectScene;
uniform float optics;
uniform float mirrorRange;
uniform vec3 horizon;
uniform vec3 zenith;
uniform vec3 sunDirection;
uniform vec3 moonDirection;
uniform float day;
uniform float twilight;
uniform float moonlight;
varying vec3 vWater;
varying vec3 vMirror;
varying vec2 vRest;
${HARBOUR}
${dryDockGLSL}
${glslWaves('SW', SWELL)}
${glslWaves('CH', CHOP)}

// Suma las olas en el punto de reposo: pendiente (x, z) y compresión de la cresta.
void addWave(vec4 w, float ph, float a, vec2 p, inout vec3 slope) {
  float f = w.z * dot(w.xy, p) - sqrt(${G} * w.z) * elapsed + ph;
  float c = cos(f), s = sin(f);
  slope.xy += w.xy * (w.z * a * c);
  slope.z += ${STEEP} * w.z * a * s;
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float lumps(vec2 p) {
  vec2 c = floor(p), t = fract(p);
  t = t * t * (3.0 - 2.0 * t);
  return mix(mix(hash(c), hash(c + vec2(1, 0)), t.x), mix(hash(c + vec2(0, 1)), hash(c + vec2(1, 1)), t.x), t.y);
}

vec3 skyColor(vec3 dir) {
  return mix(horizon, zenith, smoothstep(-0.02, 0.78, dir.y));
}

vec3 waterColor(vec3 ray, float distanceToEye) {
  // A esta distancia el aire ya cubre por completo el agua.
  if (distanceToEye >= visibility.y) return horizon;
  SW_init();
  CH_init();
  vec2 p = vRest;
  vec3 view = ray / max(distanceToEye, 0.001);
  float shore = distanceFromLand(p);
  float harbour = harbourMask(p);
  float state = wind * mix(1.0, ${CALM.toFixed(3)}, harbour) * shoreCalm(shore);
  float gale = storm / ${STORM.toFixed(1)};
  if (storm > 0.0) state += storm * stormState(p, shore);
  // Las olas cortas se apagan antes de quedar por debajo del píxel.
  float detail = 1.0 - smoothstep(60.0, 420.0, distanceToEye);
  float fine = 1.0 - smoothstep(20.0, 140.0, distanceToEye);

  vec3 slope = vec3(0.0);
  for (int i = 0; i < SW_N; i++) addWave(SW_W[i], SW_phase(i), SW_W[i].w * state, p, slope);
  for (int i = 0; i < CH_N; i++) {
    float fade = i < 2 ? detail : fine;
    if (i >= chopCount || fade <= 0.0) break;
    // El viento riza también el agua del puerto, aunque no llegue el mar de fondo.
    addWave(CH_W[i], CH_phase(i), CH_W[i].w * mix(1.0, 0.8, harbour) * wind * fade, p, slope);
  }
  vec3 normal = normalize(vec3(-slope.x, 1.0 - slope.z, -slope.y));
  float compression = slope.z;

  // Cuerpo del agua: más claro y verdoso en poca profundidad, azul oscuro mar adentro.
  vec3 deep = mix(vec3(0.006, 0.020, 0.040), vec3(0.012, 0.115, 0.190), day);
  vec3 shallow = mix(vec3(0.014, 0.052, 0.068), vec3(0.040, 0.300, 0.330), day);
  vec3 body = mix(shallow, deep, max(harbour * 0.88, smoothstep(0.08, 0.66, shore)));
  // Rayo aire-agua (Snell). Lecho de arena y roca proyectado en la cala.
  // El fondo real sigue viéndose por transparencia en la orilla.
  if(optics>.0 && distanceToEye<115. && abs(p.x-845.)<80. && abs(p.y-2080.)<80.){
    vec3 bent=refract(-view,normal,1./1.333);
    float depth=.76+min(1.6,abs(p.y-2040.)*.021);
    vec2 bed=p+bent.xz*depth/max(.3,-bent.y);
    float rock=sin(bed.x*.17)+cos(bed.y*.13)+lumps(bed*.25)*.45;
    vec3 bottom=mix(vec3(.33,.37,.22),vec3(.055,.105,.087),smoothstep(1.22,1.58,rock));
    float clarity=(1.-smoothstep(35.,68.,length(p-vec2(845.,2080.))))*(1.-smoothstep(60.,115.,distanceToEye));
    body=mix(body,bottom,clarity*day*max(0.,view.y)*.45*(1.-gale));
  }
  // Con temporal el agua se vuelve gris verdosa y se enturbia.
  body = mix(body, mix(vec3(0.007, 0.013, 0.018), vec3(0.030, 0.062, 0.066), day), 0.88 * gale);
  // Senos oscuros y crestas donde pasa algo de luz: es lo que da altura a las olas.
  body *= 1.0 + gale * clamp(vWater.y * .42, -.62, .9);
  // Las caras de las olas que miran al sol dejan pasar algo de luz verdosa.
  body += vec3(0.01, 0.07, 0.06) * day * clamp(compression * 2.5 + 0.2, 0.0, 1.0);

  // Fresnel de Schlick (agua, n = 1,33): de frente se ve el fondo; de canto, el cielo.
  float nv = clamp(dot(normal, view), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
  vec3 reflected = reflect(-view, normal);
  reflected.y = abs(reflected.y);
  // El agua del puerto conserva su color incluso a ras de las olas.
  vec3 water = mix(body, skyColor(reflected) * 0.85, fresnel * 0.68);

  if (reflectScene && distanceToEye < mirrorRange) {
    // Suavizar las siluetas y amortiguar el desplazamiento del reflejo lejano.
    vec2 ripple = normal.xz * vec2(.048,.115) * mix(.42,1.0,detail);
    vec2 st = vMirror.xy / max(.001,vMirror.z) * .5 + .5 + ripple;
    vec2 edge = min(st,1.0-st);
    float weight = smoothstep(0.0,.055,min(edge.x,edge.y)) * (1.0-smoothstep(.52*mirrorRange,mirrorRange,distanceToEye));
    vec3 mirror = textureLod(reflectionMap, st, 1.65 - .65*detail).rgb;
    if(optics>1.5 && day<.8 && detail>.15){
      // Estelas luminosas verticales en torno a las luces del puerto.
      vec2 spread=vec2(0.,.005+.012*abs(normal.x));
      vec3 streak=textureLod(reflectionMap,st+spread,2.).rgb+textureLod(reflectionMap,st-spread,2.).rgb;
      mirror+=max(vec3(0.),streak-.22)*(.32*(1.-day)*detail);
    }
    // Evitar que las superficies blancas y luces del muelle deslumbren.
    mirror = mirror / (1.0 + mirror * .85);
    water = mix(water, mirror, weight * (.045+.23*fresnel) * (1.0-.8*gale));
  }
  float sunUp = smoothstep(0.005, 0.13, sunDirection.y);
  float glint = pow(max(0.0, dot(reflected, sunDirection)), 220.0) * 6.0
    + pow(max(0.0, dot(reflected, sunDirection)), 28.0) * 0.32;
  float moonGlint = pow(max(0.0, dot(reflected, moonDirection)), 60.0) * moonlight;
  vec3 sunTint = mix(vec3(1.0, 0.9, 0.7), vec3(1.0, 0.45, 0.18), twilight);
  water += sunTint * (glint / (1.0 + glint)) * sunUp * (0.24 + 0.44 * fresnel);
  water += vec3(0.34, 0.50, 0.84) * moonGlint * 0.22;

  // Espuma: donde la cresta se comprime (solo mar abierto) y en la orilla de las playas.
  // Los restos de dos crestas anteriores se desplazan a sotavento y se disipan.
  float trail = 0.0;
  if (detail > 0.0 && harbour < .98 && chopCount > 2) {
    vec2 drift = p - vec2(.42,.85) * elapsed * .65;
    float flecks = sin(drift.x*1.6+sin(drift.y*2.7))*sin(drift.y*1.9);
    for (int i=0; i<2; i++) {
      vec4 w=CH_W[i];
      float phase=w.z*dot(w.xy,p)-sqrt(${G}*w.z)*elapsed+CH_phase(i);
      trail += smoothstep(.72,1.0,sin(phase+1.6))*.30 + smoothstep(.76,1.0,sin(phase+2.9))*.13;
    }
    trail *= smoothstep(.09,.85,flecks)*detail*wind*(1.0-.92*gale);
  }
  float crestFoam = (trail + smoothstep(.063 + .012*gale, .113 + .06*gale, compression)) * (1.0 - harbour) * (0.4 + 0.6 * detail);
  // El oleaje fuerte rompe antes de llegar a la orilla.
  float beachFoam = 1.0 - smoothstep(0.08, 0.32 + 0.34 * gale * (1.0 - harbour), shore);
  if (beachFoam > 0.0) {
    float drift = sin(p.x * 0.081 - p.y * 0.043 + elapsed * 0.73);
    float wash = sin(shore * 41.0 + elapsed * 2.1 + 1.8 * drift + compression * 3.0);
    beachFoam *= smoothstep(0.40, 0.94, wash) * (0.48 + 0.52 * detail) * (1.0 - harbour * 0.98);
    // Remanso roto detrás del frente de espuma. La fase avanza hacia
    // tierra y la resaca se deshace antes de la siguiente rompiente.
    if(harbour<.96 && detail>.0){
      float phase=fract(shore*5.7+elapsed*.235+drift*.12);
      float rim=smoothstep(.02,.12,phase)*(1.-smoothstep(.12,.22,phase));
      float washBack=smoothstep(.14,.29,phase)*(1.-smoothstep(.3,.84,phase));
      float holes=lumps(p*.76+vec2(elapsed*.12,drift));
      float breakZone=(1.-harbour)*(1.-smoothstep(.06,.27+.19*gale,shore))*detail;
      beachFoam+=breakZone*(rim*.63+washBack*.36*smoothstep(.26,.69,holes));
      water*=1.-.06*washBack*breakZone;
    }
    // La ola rebota en el cantil sin cubrir de espuma toda la dársena.
    beachFoam += harbour * (1.0 - smoothstep(.015,.095,shore)) *
      smoothstep(.15,.9, wash) * (.25 + .22 * wind) * detail;
  }
  // Caras exteriores de La Curra y Navidad según la línea de costa del mapa.
  // El frente de rompiente recorre el dique y deja una segunda banda de retorno.
  if(optics>.0 && detail>.0 && p.y>1239. && p.y<1758. && p.x<836. && p.x>-29.){
    bool curra=p.y<1400.;
    vec2 start=curra?vec2(158.7,1240.2):vec2(-7.8,1663.);
    vec2 axis=curra?vec2(676.,20.3):vec2(44.8,63.);
    float t=clamp(dot(p-start,axis)/dot(axis,axis),0.,1.);
    vec2 delta=p-start-t*axis;
    float reach=5.+wind*2.+7.*gale;
    if(dot(delta,delta)<reach*reach && delta.y*axis.x>delta.x*axis.y){
      float d=length(delta);
      float pulse=sin(t*length(axis)*.097-elapsed*1.65+sin(p.x*.31));
      float ripple=sin(d*2.3-elapsed*2.85+pulse*2.);
      float flakes=sin(p.x*3.+elapsed)*sin(p.y*4.-elapsed*.7);
      float surge=(1.-smoothstep(.2,reach,d))*(.5+.25*wind);
      beachFoam+=detail*surge*smoothstep(-.4,.74,.72*pulse+.46*ripple+.38*flakes);
      water+=vec3(.014,.033,.039)*surge*day;
    }
  }
  float speckle = 0.0;
  if (crestFoam > 0.0) {
    speckle = 0.6 + 0.4 * sin(p.x * 1.7 + sin(p.y * 1.3 + elapsed) * 2.0) * sin(p.y * 1.9 - elapsed * 0.6);
  }
  // Con temporal la espuma va en jirones tendidos a favor del viento, más densa en las crestas.
  float gust = 0.0;
  if (gale > 0.0 && harbour < .98) {
    vec2 w = vec2(dot(p, vec2(.33,.944)), dot(p, vec2(.944,-.33))) + vec2(-elapsed * 1.6, 0.0);
    float streak = lumps(w * vec2(.07, .42) + 3.0) * .55 + lumps(w * vec2(.24, 1.15)) * .3 + lumps(w * vec2(.9, 2.6)) * .15 * fine + .075 * (1.0 - fine);
    float crest = smoothstep(-.4, 2.0, vWater.y) * .55 + smoothstep(.02, .15, compression) * .45;
    gust = smoothstep(.74 - .36 * crest, .92 - .26 * crest, streak) * (.4 + .6 * crest) * (1.0 - harbour) * mix(.45, 1.0, detail) * gale;
  }
  vec3 foam = mix(vec3(0.13, 0.25, 0.37), vec3(0.78, 0.88, 0.90), day);
  foam *= 1.0 - .3 * gale;
  water = mix(water, foam, min(0.8, crestFoam * speckle * 0.7 * (1.0 - .85 * gale) + gust + beachFoam * 0.48));

  float air = smoothstep(visibility.x, visibility.y, distanceToEye);
  return mix(water, horizon, air);
}

void main() {
  // El dique seco de Navantia está vacío: ahí no hay agua aunque el fondo quede bajo el mar.
  if (vRest.y >= ${Math.floor(Math.min(...DRY_DOCK.map(p=>p[1])))}.0 &&
      vRest.y <= ${Math.ceil(Math.max(...DRY_DOCK.map(p=>p[1])))}.0 && dryDock(vRest)) discard;
  vec3 ray = cameraPosition - vWater;
  float cove = 1.0-smoothstep(35.0,68.0,length(vRest-vec2(845.0,2080.0)));
  float clearWater = 0.0;
  if(cove>0.0){
    float facing=smoothstep(.14,.8,normalize(ray).y);
    float depth=distanceFromLand(vRest);
    float turbidity=clamp(storm/3.2,0.,1.);
    clearWater=cove*day*facing*(1.-smoothstep(.04,.64,depth))*(1.-.86*turbidity);
  }
  gl_FragColor = vec4(waterColor(ray, length(ray)), 1.0-.52*clearWater);
  #include <colorspace_fragment>
}`;

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function harbourMask(x, z) {
  if (z > 1850 || x > 1200) {
    if (z < 2700 || z > 3800 || x < 1600 || x > 3000) return 0;
    return smooth(1600, 1700, x) * (1 - smooth(2900, 3000, x)) * smooth(2700, 2800, z) * (1 - smooth(3700, 3800, z));
  }
  if (x < -2200 || z < -160) return 0;
  const harbour = smooth(-420, -320, x) * (1 - smooth(1040, 1200, x)) * smooth(150, 190, z) * (1 - smooth(1190, 1260, z));
  const fishing = smooth(700, 788, x) * (1 - smooth(1056, 1140, x)) * smooth(96, 119, z) * (1 - smooth(434, 499, z));
  if (x >= 95) return Math.max(harbour, fishing);
  const algameca = smooth(-2200, -2150, x) * (1 - smooth(-1760, -1690, x)) * smooth(1540, 1580, z) * (1 - smooth(1800, 1850, z));
  const algamecaChica = smooth(-1490, -1460, x) * (1 - smooth(-1250, -1210, x)) * smooth(1100, 1130, z) * (1 - smooth(1500, 1540, z));
  const arsenal = smooth(-1340, -1300, x) * (1 - smooth(-330, -300, x)) * smooth(-160, -120, z) * (1 - smooth(1180, 1230, z));
  const navidad = smooth(-500, -460, x) * (1 - smooth(95, 135, x)) * smooth(1150, 1190, z) * (1 - smooth(1700, 1740, z));
  return Math.max(harbour, algameca, algamecaChica, arsenal, navidad);
}
// La misma cuenta que stormState en el sombreador: 0 en la bahía, 1 en mar abierto.
export function stormExposure(x, z, shore = 1) {
  const bay = smooth(-1200, -900, x) * (1 - smooth(1100, 1400, x)) * (1 - smooth(1600, 2300, z));
  return (1 - harbourMask(x, z)) * (1 - bay) * smooth(0.12, 1, shore);
}
const SWELL_W = SWELL.map(([dx, dz, L, A, ph]) => {
  const n = Math.hypot(dx, dz);
  const k = Number((2 * Math.PI / L).toFixed(5));
  return { dx: Number((dx / n).toFixed(4)), dz: Number((dz / n).toFixed(4)), k, w: Math.sqrt(G * k), A, ph };
});

// Altura del agua en (x, z) a la vez t; la misma suma que mueve los vértices. El corrimiento
// horizontal de Gerstner se corrige con dos pasos de punto fijo para encontrar el punto de reposo.
export function swellHeight(x, z, t, shore = 1, wind = 1, storm = 0) {
  let state = wind * (1 + (CALM - 1) * harbourMask(x, z)) * (0.3 + 0.7 * smooth(0.03, 0.35, shore));
  if (storm > 0) state += storm * stormExposure(x, z, shore);
  let px = x, pz = z;
  for (let pass = 0; pass < 2; pass++) {
    let ox = 0, oz = 0;
    for (const { dx, dz, k, w, A, ph } of SWELL_W) {
      const c = Math.cos(k * (dx * px + dz * pz) - w * t + ph) * STEEP * A * state;
      ox -= dx * c; oz -= dz * c;
    }
    px = x - ox; pz = z - oz;
  }
  let y = 0;
  for (const { dx, dz, k, w, A, ph } of SWELL_W) y += A * state * Math.sin(k * (dx * px + dz * pz) - w * t + ph);
  return y;
}

// Distancia aproximada a tierra en la rejilla del relieve, con dos pasadas lineales.
export function shoreDistances(terrain) {
  const { h, nx, nz } = terrain;
  const cells = new Uint8Array(nx*nz);
  for (let i=0; i<cells.length; i++) if (h[i]<0 || (terrain.fine && h[i]===0)) cells[i]=255;
  const step = Math.max(1, Math.round(terrain.step * 3));
  for (let z = 0; z < nz; z++) {
    for (let x = 0; x < nx; x++) {
      const i = z * nx + x;
      if (x > 0) cells[i] = Math.min(cells[i], cells[i - 1] + step);
      if (z > 0) cells[i] = Math.min(cells[i], cells[i - nx] + step);
    }
  }
  for (let z = nz - 1; z >= 0; z--) {
    for (let x = nx - 1; x >= 0; x--) {
      const i = z * nx + x;
      if (x + 1 < nx) cells[i] = Math.min(cells[i], cells[i + 1] + step);
      if (z + 1 < nz) cells[i] = Math.min(cells[i], cells[i + nx] + step);
    }
  }
  return cells;
}

// Los últimos 32 pasos crecen hasta el horizonte; los demás son de 3 m.
function waterGeometry(half = 64) {
  const xs = Array.from({length:half*2+1}, (_,i) => {
    const n = Math.abs(i-half);
    return Math.sign(i-half) * (3*n + 12*(1.21**Math.max(0,n-(half-32))-1));
  });
  const zs = xs;
  const geometry = new THREE.PlaneGeometry(1, 1, xs.length - 1, zs.length - 1);
  const p = geometry.attributes.position;
  for (let j = 0; j < zs.length; j++) {
    for (let i = 0; i < xs.length; i++) p.setXYZ(j * xs.length + i, xs[i], 0, zs[j]);
  }
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal');
  return geometry;
}

export function createSea(world, daylight) {
  const terrain = world.data.terrain;
  const cells = shoreDistances(terrain);
  const depth = new THREE.DataTexture(cells, terrain.nx, terrain.nz, THREE.RedFormat);
  depth.magFilter = THREE.LinearFilter;
  depth.minFilter = THREE.LinearFilter;
  depth.needsUpdate = true;
  let far = world.data.far ?? terrain;
  if (far.nx>3000) {
    // Mapa de distancia a 20 m en la periferia. El relieve de navegación conserva los 10 m.
    const nx=Math.ceil(far.nx/2), nz=Math.ceil(far.nz/2), h=new Int8Array(nx*nz);
    for(let z=0;z<nz;z++) for(let x=0;x<nx;x++) h[z*nx+x]=far.h[2*z*far.nx+2*x]>0 ? 1 : -1;
    far={...far,nx,nz,h,step:far.step*2};
  }
  const outerCells = far === terrain ? cells : shoreDistances(far);
  const outer = new THREE.DataTexture(outerCells,far.nx,far.nz,THREE.RedFormat);
  outer.magFilter = outer.minFilter = THREE.LinearFilter;
  outer.needsUpdate = true;
  const uniforms = {
    outerShore: {value:outer},
    outerOrigin: {value:new THREE.Vector2(far.x0-far.step*.5,far.z0-far.step*.5)},
    outerSize: {value:new THREE.Vector2(far.step*far.nx,far.step*far.nz)},
    origin: {value:new THREE.Vector2()}, wind:{value:1}, storm:{value:0}, swellReach:{value:new THREE.Vector2(200,420)}, chopCount:{value:6},
    visibility:{value:new THREE.Vector2(330,1500)},
    optics:{value:0}, reflectionMap:{value:null}, reflectionMatrix:{value:new THREE.Matrix4()}, reflectScene:{value:false}, mirrorRange:{value:0},
    shoreTexture: { value: depth },
    shoreOrigin: { value: new THREE.Vector2(terrain.x0 - terrain.step * 0.5, terrain.z0 - terrain.step * 0.5) },
    shoreSize: { value: new THREE.Vector2(terrain.step * terrain.nx, terrain.step * terrain.nz) },
    horizon: { value: daylight.horizon }, zenith: { value: daylight.zenith },
    sunDirection: { value: daylight.sunDirection },
    moonDirection: { value: daylight.moonDirection },
    elapsed: { value: 0 }, day: { value: daylight.day },
    twilight: { value: daylight.twilight }, moonlight: { value: daylight.moonlight },
  };
  const mesh = new THREE.Mesh(waterGeometry(), new THREE.ShaderMaterial({ transparent:true, uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT }));
  mesh.name = 'Mar con oleaje';
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  const full = mesh.geometry;
  let compact, dense, wind = 1, storm = 0, quality = 2;
  let coast, cloudCover;
  const reflect = makeReflection(mesh, uniforms);
  // La malla sólo se afina mientras hay temporal: con el mar normal no se distingue.
  function chooseGeometry() {
    const rough = storm > 0 || uniforms.storm.value > 0.01;
    mesh.geometry = quality === 0 ? (compact ??= waterGeometry(48)) : rough ? (dense ??= waterGeometry(104)) : full;
    uniforms.swellReach.value.set(...(quality === 0 ? [90, 230] : [230, 480]));
  }
  mesh.onBeforeRender = (renderer, scene, camera) => {
    uniforms.origin.value.set(Math.round(camera.position.x/3)*3,Math.round(camera.position.z/3)*3);
    if (scene.fog) uniforms.visibility.value.set(scene.fog.near, scene.fog.far);
    reflect(renderer,scene,camera,quality,coast,cloudCover);
  };
  const centre = terrain;
  const centralCells = cells;
  return {
    mesh,
    setCoast(city,port,boats,sky) {
      coast = reflectionCoast(city,port,boats,sky);
      cloudCover = sky?.material?.uniforms?.cloudCover;
    },
    setOptics(level){uniforms.optics.value=level;},
    setQuality(level) {
      quality = level;
      chooseGeometry();
      uniforms.chopCount.value = [2,4,6,6][level];
    },
    setWeather(weather) { wind = ({fog:.55, clear:1, cloud:1.32, rain:1.75, storm:2.2})[weather] ?? 1;
      storm = weather === 'storm' ? STORM : 0;
      chooseGeometry();
    },
    heightAt(x, z) {
      const outside = (g) => x < g.x0 || z < g.z0 || x > g.x0+(g.nx-1)*g.step || z > g.z0+(g.nz-1)*g.step;
      const terrain = outside(centre) ? far : centre;
      // El temporal se apaga a la misma distancia que en la malla, o los barcos lejanos flotarían en el aire.
      const { origin, swellReach } = uniforms;
      const rough = uniforms.storm.value > 0
        ? uniforms.storm.value * (1 - smooth(swellReach.value.x, swellReach.value.y, Math.hypot(x - origin.value.x, z - origin.value.y))) : 0;
      if (outside(terrain)) return swellHeight(x,z,uniforms.elapsed.value,1,uniforms.wind.value,rough);
      const cells = terrain===centre ? centralCells : outerCells;
      // Distancia a tierra con interpolación bilineal, como la textura del sombreador.
      const fx = (x - terrain.x0) / terrain.step, fz = (z - terrain.z0) / terrain.step;
      const ix = Math.min(terrain.nx - 2, Math.max(0, Math.floor(fx))), iz = Math.min(terrain.nz - 2, Math.max(0, Math.floor(fz)));
      const u = Math.min(1, Math.max(0, fx - ix)), v = Math.min(1, Math.max(0, fz - iz));
      const at = (i, j) => cells[(iz + j) * terrain.nx + ix + i] / 255;
      const shore = (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
      return swellHeight(x, z, uniforms.elapsed.value, shore, uniforms.wind.value, rough);
    },
    update(dt) {
      uniforms.wind.value += (wind-uniforms.wind.value)*(1-Math.exp(-dt*.75));
      // El mar tarda más que el cielo en levantarse y en calmarse.
      if (uniforms.storm.value !== storm) {
        uniforms.storm.value += (storm-uniforms.storm.value)*(1-Math.exp(-dt*.45));
        if (Math.abs(uniforms.storm.value-storm) < .01) { uniforms.storm.value = storm; chooseGeometry(); }
      }
      uniforms.elapsed.value += dt;
      uniforms.day.value = daylight.day;
      uniforms.twilight.value = daylight.twilight;
      uniforms.moonlight.value = daylight.moonlight;
    },
  };
}

// En baja y media el espejo sólo necesita las siluetas de la costa y los
// barcos. Las mallas comparten geometría y transformaciones con la escena principal.
function reflectionCoast(city,port,boats,sky) {
  const view = new THREE.Scene();
  const tiles = new Map();
  const changed = new Set();
  const light = new THREE.AmbientLight();
  view.add(light);
  function share(source) {
    if (!source.isMesh || source.material.transparent || source.isInstancedMesh) return;
    const copy = new THREE.Mesh(source.geometry, source.material);
    copy.matrixWorldAutoUpdate = copy.matrixAutoUpdate = false;
    copy.matrixWorld = source.matrixWorld;
    copy.frustumCulled = source.frustumCulled;
    copy.cityBounds = source.cityBounds;
    view.add(copy);
    return copy;
  }
  function add(child) {
    if (child.material?.userData?.terrain && !(child.geometry.boundingBox?.max.y < 0)) changed.add(child);
  }
  city.children.forEach(add);
  city.addEventListener('childadded',e=>add(e.child));
  city.addEventListener('childremoved',({child})=>{
    if (tiles.has(child)) changed.add(child);
    else changed.delete(child);
  });
  port.traverse(share);
  boats.traverse(share);
  if (sky) share(sky);
  return (fog,day)=>{
    // Three reutiliza los eventos de hijos. Modificar otra escena dentro del
    // evento borraría e.child para los siguientes oyentes de la ciudad.
    for (const tile of changed) {
      if (tile.parent === city) {
        if (!tiles.has(tile)) tiles.set(tile,share(tile));
      } else if (tiles.has(tile)) {
        view.remove(tiles.get(tile));
        tiles.delete(tile);
      }
    }
    changed.clear();
    view.fog = fog;
    light.intensity = .32 + 2.82 * day;
    return view;
  };
}

// Rayo más bajo de las cuatro esquinas, con profundidad de cámara unitaria.
// Sin normalizar sobreestima el descenso, también en cámaras inclinadas.
// El oleaje máximo de 0,57 m con viento de lluvia (1,75) no alcanza 1 m; el temporal añade lo suyo.
function reachesWater(camera, range, crest = 1) {
  const m = camera.matrixWorld.elements, p = camera.projectionMatrix.elements;
  const dx = m[1] / p[0], dy = m[5] / p[5];
  const descent = m[9] - dx*p[8] - dy*p[9] + Math.abs(dx) + Math.abs(dy);
  return camera.position.y <= crest + range * Math.min(1, Math.max(0, descent));
}

// Plano de reflexión en y=0. Recorte oblicuo para no reflejar el fondo marino.
export function makeReflection(mesh, uniforms) {
  const eye = new THREE.PerspectiveCamera(), direction = new THREE.Vector3();
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4();
  let target, last = -Infinity, lastQuality = -1;
  const orientation = new THREE.Quaternion();
  const periods = [.28, .22, .14, .09];
  const sizes = [192,288,448,448];
  return (renderer, scene, camera, quality, coast, cloudCover, pavement=null) => {
    const pos = camera.position;
    uniforms.reflectScene.value = false;
    if (!camera.isPerspectiveCamera || pos.y < .1 || renderer.getRenderTarget()) return;
    const floor=pavement??0;
    if (pavement===null && pos.z < -160 && pos.x < 14800) return;
    const reduced = quality < 2;
    if (reduced && !coast) return;
    const time = uniforms.elapsed.value;
    const altitude = THREE.MathUtils.smoothstep(pos.y, 30, 240);
    const visibility = uniforms.visibility.value.y;
    uniforms.mirrorRange.value = Math.min(visibility, 650 + 1000*altitude);
    if (pavement===null && !reachesWater(camera, uniforms.mirrorRange.value, 1 + 0.57 * uniforms.storm.value)) return;
    // El mapa se reproyecta en cada fotograma. A gran altura se puede reutilizar
    // durante más tiempo. Un giro o un salto de cámara lo invalida de inmediato.
    if (target && quality === lastQuality && time-last < (pavement===null?periods[quality]*(1+2*altitude):.23) &&
        Math.abs(orientation.dot(camera.quaternion)) > .9986 &&
        eye.aspect === camera.aspect && eye.fov === camera.fov &&
        (pos.x-eye.position.x)**2+(pos.z-eye.position.z)**2+(pos.y+eye.position.y-2*floor)**2 < ((reduced ? 12 : 7)+24*altitude)**2) {
      uniforms.reflectScene.value = true;
      return;
    }
    const width = pavement===null?sizes[quality]:288, height = width * 9 / 16;
    target ??= new THREE.WebGLRenderTarget(width,height,{
      generateMipmaps:true, minFilter:THREE.LinearMipmapLinearFilter
    });
    if (target.width !== width) target.setSize(width,height);
    // Copiar sólo los parámetros ópticos, nunca los hijos de la cámara.
    eye.copy(camera, false);
    if(pavement!==null)eye.far=95;
    eye.zoom *= .78;
    eye.updateProjectionMatrix();
    eye.position.y = 2*floor-eye.position.y;
    camera.getWorldDirection(direction);
    direction.y *= -1;
    eye.up.set(0,-1,0).applyQuaternion(camera.quaternion);
    eye.up.y *= -1;
    eye.lookAt(direction.add(eye.position));
    eye.updateMatrixWorld();
    plane.normal.set(0,1,0);
    plane.constant = -floor-.02;
    plane.applyMatrix4(eye.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const m = eye.projectionMatrix.elements;
    corner.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    if (clip.dot(corner) < .001) return;
    clip.multiplyScalar(2/clip.dot(corner));
    m[2]=clip.x; m[6]=clip.y; m[10]=clip.z+1; m[14]=clip.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    uniforms.reflectionMatrix.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    const shadows = renderer.shadowMap.autoUpdate;
    const view = reduced ? coast(scene.fog,uniforms.day.value) : scene;
    const autoUpdate = view.matrixWorldAutoUpdate;
    // Ambas vistas comparten el cielo. Ocultar las nubes solo al dibujar el reflejo.
    const clouds = cloudCover?.value;
    const visible=mesh.visible;
    mesh.visible = false;
    try {
      if (cloudCover) cloudCover.value = 0;
      renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(target);
      // La pasada principal ya ha actualizado las matrices del mundo.
      view.matrixWorldAutoUpdate = false;
      renderer.render(view,eye);
      orientation.copy(camera.quaternion);
      lastQuality = quality;
      uniforms.reflectionMap.value = target.texture;
      uniforms.reflectScene.value = true;
      last = time;
    } finally {
      if (cloudCover) cloudCover.value = clouds;
      view.matrixWorldAutoUpdate = autoUpdate;
      renderer.setRenderTarget(null);
      renderer.shadowMap.autoUpdate = shadows;
      mesh.visible = visible;
    }
  };
}
