import * as THREE from '../vendor/three.module.js';

// Las cinco magnitudes evolucionan por separado. Tras la lluvia la calle tarda en secarse.
// El ciclo es optativo. Los modos fijos de las pruebas lo suspenden.
export function forecast(seconds) {
  const phase=seconds%480;
  if(phase<90)return 'clear';
  if(phase<150)return 'cloud';
  if(phase<210)return 'rain';
  if(phase<265)return 'storm';
  if(phase<305)return 'rain';
  if(phase<360)return 'cloud';
  if(phase<420)return 'fog';
  return 'clear';
}

export function createClimate() {
  const state = { cloud:0, fog:0, rain:0, wet:0, storm:0 };
  function update(dt, weather) {
    const raining = weather === 'rain' || weather === 'storm';
    for (const key in state) {
      const target = key === 'cloud' ? weather !== 'clear' : key === 'rain' || key === 'wet' ? raining : weather === key;
      const seconds = key === 'wet' && !target ? 12 : key === 'rain' ? 1.2 : 2.4;
      state[key] += (Number(target) - state[key]) * -Math.expm1(-dt / seconds);
      if (Math.abs(state[key]-target)<.001) state[key] = Number(target);
    }
    return state;
  }
  return {state,update};
}

export function animateCrowns(meshes) {
  const breeze = {value:0}, strength = {value:0};
  const materials = new Set(meshes.map(m=>m.material).filter(m=>m.userData.crown));
  for (const material of materials) {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,{breeze,strength,sway:{value:material.userData.sway??1}});
      shader.vertexShader = 'uniform float breeze, strength, sway;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 offset = instanceMatrix[3].xz;
          float phase = breeze + dot(offset,vec2(.09,.044));
          float edge = min(1., dot(position.xz,position.xz)*.12);
          float curl = sin(2.6*phase+position.z);
          // Ráfagas coherentes entre árboles cercanos, con flexión en los extremos.
          float gust = sin(phase) + .32*curl;
          float pulse = .5+.5*sin(.43*breeze+dot(offset,vec2(.014,.025)));
          float flex = edge*edge*strength*sway;
          transformed.xz += vec2(.64,.37)*flex*(pulse*(1.+gust)-.36);
          transformed.y += flex*.24*sin(4.3*phase+position.x*2.7+position.z);
          transformed.y += edge * gust * strength;
          transformed.x += edge * strength * sin(phase+.82);
          transformed.z += edge * strength * (.41*gust-.25*curl);
        #endif`);
    };
  }
  return (dt,cloud,rain,storm=0)=>{
    breeze.value += dt*(1.55+cloud+1.9*storm);
    strength.value = .065+.055*cloud+.11*rain+.17*storm;
  };
}

// Misma pasada de fachada. La máscara roja delimita vidrio y la verde, habitaciones iluminadas.
export function glaze(windows) {
  const hour={value:20};
  const previous = windows.onBeforeCompile;
  windows.onBeforeCompile = (shader, renderer) => {
    previous?.call(windows, shader, renderer);
    shader.uniforms.roomHour=hour;
    shader.fragmentShader='uniform float roomHour;\n'+shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      vec2 glassMask = texture2D(emissiveMap, vEmissiveMapUv).rg;
      vec3 viewRay = normalize(vViewPosition);
      vec3 mirrorRay = inverseTransformDirection(reflect(-viewRay,normal), viewMatrix);
      float rim = 1.0 - abs(dot(viewRay,normal));
      vec3 skyTint = mix(vec3(.12,.15,.17),vec3(.39,.61,.8),smoothstep(-.05,.46,mirrorRay.y));
      float nightShade = smoothstep(.0,.45,emissive.r);
      if(nightShade>.001 && glassMask.r>.001 && cvGrade.w>0.){
        vec2 room=floor(vEmissiveMapUv*vec2(4.,1.));
        float seed=cvHash(room);
        float clock=roomHour<12.?roomHour+24.:roomHour;
        float start=16.+4.*cvHash(room+13.);
        float stop=21.+5.5*seed;
        float on=smoothstep(start,start+.28,clock)*(1.-smoothstep(stop,stop+.34,clock));
        on+=smoothstep(29.+seed*2.,29.4+seed*2.,clock);
        float reading=.44*step(.94,cvHash(room+27.));
        float lit=max(reading,on*step(.23,cvHash(room+19.)));
        vec3 lamp=mix(vec3(1.,.73,.54),vec3(.76,1.08,1.65),cvHash(room+8.));
        totalEmissiveRadiance*=lamp*max(glassMask.g,.52*glassMask.r)*lit;
      }else totalEmissiveRadiance *= glassMask.g;
      // Destello del sol en los cristales.
      totalEmissiveRadiance += vec3(1.,.84,.6)*glassMask.r*cvSun.w*pow(max(dot(mirrorRay,cvSun.xyz),0.),90.)*.8;
      diffuseColor.rgb = mix(diffuseColor.rgb,skyTint,glassMask.r*(.24+.52*rim)*(1.-nightShade));
    `);
  };
  return hour;
}

export function roadSurface(roads,mirror) {
  const wetness={value:0}, sky={value:new THREE.Color()};
  const previous = roads.onBeforeCompile;
  roads.onBeforeCompile = (shader, renderer) => {
    previous?.call(roads, shader, renderer);
    Object.assign(shader.uniforms,{wetness,wetSky:sky});
    if(mirror){
      Object.assign(shader.uniforms,mirror);
      shader.fragmentShader='uniform sampler2D wetMap;uniform mat4 wetMatrix;uniform vec2 wetPlane;\n'+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          if(wetPlane.y>.001){
            vec4 r=wetMatrix*vec4(vDetailPos,1.);
            vec2 uv=r.xy/max(.01,r.w)*.5+.5+normal.xy*.008;
            float border=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
            float fade=(1.-smoothstep(.15,.85,abs(vDetailPos.y-wetPlane.x)))*(1.-smoothstep(15.,58.,length(vViewPosition)));
            float rim=1.-abs(dot(normalize(vViewPosition),normal));
            float amount=wetPlane.y*fade*smoothstep(.01,.12,border)*(.04+.17*rim*rim);
            if(amount>.001)outgoingLight=mix(outgoingLight,textureLod(wetMap,uv,1.3).rgb,amount);
          }
          #include <opaque_fragment>`);
    }
    shader.fragmentShader = 'uniform float wetness; uniform vec3 wetSky;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        if(wetness > .001) {
          vec3 ray = normalize(vViewPosition);
          float gloss = 1. - abs(dot(ray, normal));
          outgoingLight = mix(outgoingLight,wetSky,wetness * (.035 + .23*gloss*gloss));
        }
        #include <opaque_fragment>`);
  };
  const white=new THREE.Color(), slate=new THREE.Color('#73889a'), silver=new THREE.Color('#8492a1');
  return (wet,horizon)=>{
    sky.value.copy(horizon);
    wetness.value=wet;
    roads.color.copy(white).lerp(slate,wet);
    roads.shininess=5+40*wet;
    roads.specular.copy(silver).multiplyScalar(wet);
  };
}
