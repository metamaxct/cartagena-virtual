// Cobertura ordenada en pantalla. El patrón permanece fijo entre fotogramas,
// mantiene la escritura de profundidad y evita otra pasada transparente.
export function distanceCoverage(material,range,tag){
  const previous=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|coverage-'+tag;
  material.onBeforeCompile=(shader,renderer)=>{
    previous.call(material,shader,renderer);
    shader.uniforms.cvReach=range;
    shader.vertexShader='uniform vec2 cvReach; varying float cvCover;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`#include <project_vertex>
      cvCover=1.0-smoothstep(cvReach.x,cvReach.y,length(mvPosition.xyz));`);
    shader.fragmentShader='varying float cvCover;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(cvCover<1.0){
        vec2 p=floor(mod(gl_FragCoord.xy,4.0));
        vec2 b=mod(p,2.0),a=floor(p*.5);
        float index=4.0*(2.0*abs(b.x-b.y)+b.y)+2.0*abs(a.x-a.y)+a.y;
        if(cvCover*16.0<index+.5)discard;
      }`);
  };
}

// No alternar dos siluetas cuando el vehículo queda en el umbral.
export function nearDetail(d2,reach,wasNear){
  const limit=reach+(wasNear?Math.min(32,reach*.085):0);
  return d2<limit*limit;
}
