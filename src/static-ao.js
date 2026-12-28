import * as THREE from '../vendor/three.module.js';
import {baked} from './baked-light.js';

// Extiende el atlas de horizontes a monumentos sin UV. Se evalúa en los vértices,
// sin alterar la posición, la profundidad ni los intervalos de dibujo estáticos.
export function staticOcclusion(shader){
  Object.assign(shader.uniforms,baked);
  shader.vertexShader='uniform sampler2D uBaked; uniform float uBakedStrength; varying float cvOcclusion;\n'+
    shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 site=(modelMatrix*vec4(transformed,1.)).xyz;
      vec2 uvAO=(site.xz+vec2(1536.,2400.))/3072.;
      cvOcclusion=0.;
      if(uBakedStrength>0. && all(greaterThan(uvAO,vec2(0.))) && all(lessThan(uvAO,vec2(1.)))){
        vec4 field=texture2D(uBaked,uvAO);
        float above=site.y-(128.*field.a-8.);
        cvOcclusion=(.36*field.r+.18*field.g)*smoothstep(-5.,0.,above)*(1.-smoothstep(.2,14.,above));
      }`);
  shader.fragmentShader='varying float cvOcclusion;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',
    '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= 1.-cvOcclusion*step(.5,cvGrade.w);');
}
export function attachOcclusion(material){
  if(material.onBeforeCompile===THREE.Material.prototype.onBeforeCompile)material.onBeforeCompile=staticOcclusion;
}
