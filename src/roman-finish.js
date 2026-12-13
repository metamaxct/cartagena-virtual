import * as T from '../vendor/three.module.js';

// Piedra granulada, mortero y vetas a escala de la escena, incluso al instanciar piezas.
function stone(){
  const n=256, pixels=new Uint8Array(n*n*4);
  let seed=3391;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const layers=[4,8,16,32,64,128,256].map(size=>{
    const f=Float32Array.from({length:size*size},rand);
    return (x,y)=>{
      const u=x*size/n,v=y*size/n,i=Math.floor(u),j=Math.floor(v);
      const at=(a,b)=>f[(b%size)*size+a%size];
      const blend=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
      return blend(blend(at(i,j),at(i+1,j),u-i),blend(at(i,j+1),at(i+1,j+1),u-i),v-j);
    };
  });
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x), f=layers.reduce((v,l,k)=>v+(l(x,y)-.5)/(k+1),0);
    const vein=Math.pow(Math.abs(Math.cos((x+2*y)*Math.PI*2/n+f*7)),24);
    pixels[i]=Math.max(0,Math.min(255,136+f*82-42*vein+85*(rand()-.5)));
    pixels[i+1]=pixels[i+2]=pixels[i];pixels[i+3]=255;
  }
  const map=new T.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

export function finishRomanScene(scene,id){
  const indoor=id==='augusteum'||id==='fortuna', large=id==='teatro'||id==='anfiteatro';
  const grain=stone(), light=scene.children.find(o=>o.isDirectionalLight);
  const fill=scene.children.find(o=>o.isHemisphereLight);
  fill.intensity=indoor?1.05:1.26;
  fill.groundColor.set(indoor?'#e4a77b':'#d7ad87');
  light.position.set(-32,49,26);
  light.intensity=indoor?1.12:2.26;
  const range=large?47:id==='ciega'?13:id.startsWith('decumano')?26:19;
  light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.5,far:145});
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.mapSize.set(2048,2048);
  light.shadow.normalBias=.018;light.shadow.bias=-.00015;light.shadow.radius=2;
  scene.add(light.target);
  const materials=new Set();
  scene.traverse(o=>{
    if(!o.isInstancedMesh)return;
    o.receiveShadow=true;
    o.castShadow=!indoor;
    if(materials.has(o.material))return;
    materials.add(o.material);
    o.material.onBeforeCompile=shader=>{
      shader.uniforms.surfaceGrain={value:grain};
      shader.vertexShader='varying vec3 stonePos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        stonePos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      `);
      shader.fragmentShader='uniform sampler2D surfaceGrain; varying vec3 stonePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 st=vec2(stonePos.x+stonePos.z*.43,stonePos.y+stonePos.z*.83);
        float fine=texture2D(surfaceGrain,st*.83).r;
        float broad=texture2D(surfaceGrain,st*.18).r;
        diffuseColor.rgb*=.63+.42*fine+.27*broad;
        diffuseColor.rgb*=.80+.20*smoothstep(-.01,.44,stonePos.y);
      `);
    };
  });
  // Un único mapa solar estático. El actor móvil tiene su propia sombra de contacto.
  let saved=null;
  const sky=indoor?null:new T.Mesh(new T.SphereGeometry(130,40,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir; void main(){
      dir=position;
      gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    }`,
    fragmentShader:`varying vec3 dir;
      void main(){
        vec3 n=normalize(dir);
        float sun=max(0.,dot(n,normalize(vec3(-32.,49.,26.))));
        vec3 c=mix(vec3(1.,.817,.59),vec3(.09,.40,.77),smoothstep(-.025,.46,n.y));
        c+=vec3(.65,.44,.28)*pow(sun,18.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  if(sky){sky.renderOrder=-2;sky.frustumCulled=false;scene.add(sky);}
  scene.onBeforeRender=(renderer,s,camera)=>{
    const sm=renderer.shadowMap;
    saved=[sm.enabled,sm.autoUpdate,sm.needsUpdate];
    sm.enabled=!indoor;sm.autoUpdate=false;
    if(!light.shadow.map && renderer.domElement.width<960)light.shadow.mapSize.set(1024,1024);
    sm.needsUpdate=!indoor&&!light.shadow.map;
  };
  scene.onAfterRender=renderer=>{
    const sm=renderer.shadowMap;
    [sm.enabled,sm.autoUpdate,sm.needsUpdate]=saved;
  };
  return ()=>{
    grain.dispose();light.shadow.dispose();
    sky?.geometry.dispose();sky?.material.dispose();
  };
}
