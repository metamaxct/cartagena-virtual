import * as THREE from '../vendor/three.module.js';

// Solo en el visor fotográfico. La copia conserva el antialiasing del lienzo.
// La profundidad a media resolución se vuelve a calcular al cambiar el encuadre.
export function portraitLens(renderer,scene,camera){
  let depth,copy,quad;
  const size=new THREE.Vector2(),screen=new THREE.Camera();
  const matte=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});
  const hidden=[];
  function release(){
    depth?.dispose();copy?.dispose();
    if(quad){quad.geometry.dispose();quad.material.dispose();}
    depth=copy=quad=null;
  }
  function draw(focus){
    renderer.getDrawingBufferSize(size);
    if(!size.x||!size.y)return;
    if(!copy||copy.image.width!==size.x||copy.image.height!==size.y){
      release();
      copy=new THREE.FramebufferTexture(size.x,size.y);
      copy.minFilter=copy.magFilter=THREE.LinearFilter;
      const w=Math.ceil(size.x/2),h=Math.ceil(size.y/2);
      depth=new THREE.WebGLRenderTarget(w,h,{depthTexture:new THREE.DepthTexture(w,h)});
      const mat=new THREE.ShaderMaterial({
        uniforms:{frame:{value:copy},distanceMap:{value:depth.depthTexture},lens:{value:new THREE.Vector4()}},
        depthWrite:false,depthTest:false,
        vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:`
          uniform sampler2D frame,distanceMap;
          uniform vec4 lens;
          varying vec2 v;
          float metres(vec2 p){
            float z=texture2D(distanceMap,p).r;
            return lens.x*lens.y/(lens.y-z*(lens.y-lens.x));
          }
          void main(){
            float d=metres(v);
            float blur=smoothstep(.06,.92,abs(1.-lens.z/max(.1,d)));
            vec3 c=texture2D(frame,v).rgb;
            float w=1.;
            if(blur>.025){
              vec2 a=vec2(1.,0.);
              for(int i=0;i<16;i++){
                a=mat2(-.73737,.67549,-.67549,-.73737)*a;
                vec2 p=v+a*vec2(lens.w,1.)*.007*blur*sqrt((float(i)+.5)/16.);
                float keep=smoothstep(.45,.95,metres(p)/d);
                c+=texture2D(frame,p).rgb*keep;w+=keep;
              }
            }
            gl_FragColor=vec4(c/w,1.);
          }`
      });
      quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);
      quad.frustumCulled=false;
    }
    const original=scene.overrideMaterial,clear=renderer.autoClear,shadow=renderer.shadowMap.needsUpdate;
    try{
      renderer.copyFramebufferToTexture(copy);
      scene.traverseVisible(o=>{
        if(o.isSprite||o.isPoints||o.isLine||o.material?.depthWrite===false)hidden.push(o);
      });
      for(const o of hidden)o.visible=false;
      scene.overrideMaterial=matte;
      renderer.shadowMap.needsUpdate=false;
      renderer.setRenderTarget(depth);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.autoClear=false;
      quad.material.uniforms.lens.value.set(camera.near,camera.far,focus,size.y/size.x);
      renderer.render(quad,screen);
    }finally{
      for(const o of hidden)o.visible=true;
      hidden.length=0;
      renderer.setRenderTarget(null);
      renderer.autoClear=clear;
      renderer.shadowMap.needsUpdate=shadow;
      scene.overrideMaterial=original;
    }
  }
  return {draw,release};
}
