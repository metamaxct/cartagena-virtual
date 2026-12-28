import * as THREE from '../vendor/three.module.js';
import {lightVariant,lightTexture} from './baked-light.js';

// Dieléctricos. RG codifica pendiente, B rugosidad y A oclusión.
// El vidrio y la chapa pulida mantienen el tratamiento propio de sus materiales.
const maps=new Map();
export function surfaceUniforms(kind){
  if(!maps.has(kind))maps.set(kind,{cvMaterial:{value:null},cvLoaded:{value:0}});
  return maps.get(kind);
}
export function loadSurfaces(renderer,level){
  if(!renderer.getContext||typeof DecompressionStream==='undefined')return;
  const native=lightVariant(renderer.getContext());
  for(const kind of level?['calzada','losa','revoco']:['calzada']){
    const slot=surfaceUniforms(kind);
    if(slot.task)continue;
    slot.task=(async()=>{
      for(const variant of new Set([native,'rgba'])){
        try{
          const path=new URL('../assets/lighting/'+kind+'-'+variant+'.ktx2',import.meta.url);
          const response=await fetch(path,{priority:'low'});
          if(!response.ok)continue;
          const texture=await lightTexture(await response.arrayBuffer(),variant,512);
          texture.name='Superficie '+kind+' · '+variant;
          texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
          slot.cvMaterial.value=texture;
          slot.cvLoaded.value=1;
          return;
        }catch{/* La variante sin compresión de GPU sigue disponible. */}
      }
      console.warn('Se conserva el relieve procedural de '+kind);
    })();
  }
}

export function physicalSurface(shader,kind){
  const {cvLoaded,cvMaterial}=surfaceUniforms(kind);
  Object.assign(shader.uniforms,{cvLoaded,cvMaterial});
  shader.fragmentShader='#define CV_PACKED\nuniform sampler2D cvMaterial; uniform float cvLoaded;\n'+shader.fragmentShader
    .replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float cvMix=cvLoaded*cvMood.z*(1.-smoothstep(196.,3600.,dot(vViewPosition,vViewPosition)));
      float cvRough=.8;
      if(cvMix>.001){
        vec3 n=abs(vDetailN);
        vec3 du=n.z>=n.x||n.y>.7?vec3(1.,0.,0.):vec3(0.,0.,1.);
        vec3 dv=n.y>.7?vec3(0.,0.,1.):vec3(0.,1.,0.);
        vec2 uv=vec2(dot(vDetailPos,du),dot(vDetailPos,dv))*${kind==='calzada'?'.41':'.31'};
        vec4 mat=texture2D(cvMaterial,uv);
        float wet=cvMood.w*step(.7,n.y);
        cvRough=mix(mat.b,max(.19,mat.b*.38),wet);
        vec3 bump=du*(mat.r-.5)+dv*(mat.g-.5);
        normal=normalize(normal+(viewMatrix*vec4(bump,0.)).xyz*cvMix*(.48-.2*wet));
        diffuseColor.rgb*=mix(1.,mat.a,cvMix*.8);
      }`)
    .replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      if(cvMix>.001){
        vec3 v=normalize(vViewPosition);
        vec3 l=mat3(viewMatrix)*cvSun.xyz;
        vec3 h=normalize(v+l);
        float nl=saturate(dot(normal,l)), nv=max(.02,dot(normal,v));
        float nh=saturate(dot(normal,h)),vh=saturate(dot(v,h));
        // Microfacetas GGX, Fresnel de Schlick y enmascaramiento de Smith.
        float a2=pow(max(.2,cvRough),4.);
        float d=nh*nh*(a2-1.)+1.;
        float distribution=a2/(3.141593*d*d);
        float k=pow(cvRough+1.,2.)*.125;
        float visibility=.25/(mix(nv,1.,k)*mix(nl,1.,k));
        float fresnel=.04+.96*pow(1.-vh,5.);
        float spec=min(.28,distribution*visibility*fresnel*nl);
        float lit=saturate(dot(reflectedLight.directDiffuse,vec3(6.)));
        reflectedLight.indirectDiffuse+=vec3(1.,.91,.8)*spec*cvMix*lit*cvSun.w;
      }`);
}
