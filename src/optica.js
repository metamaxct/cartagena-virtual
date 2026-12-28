import * as THREE from '../vendor/three.module.js';

// Integración local dentro del cono de las farolas. Un lote para las luces
// cercanas, sin ocupar pantalla ni reservar texturas durante el día.
export function lightVolumes(){
  const geometry=new THREE.ConeGeometry(2.35,3.8,12).translate(0,-1.9,0);
  const material=new THREE.ShaderMaterial({
    uniforms:{power:{value:0}},transparent:true,side:THREE.BackSide,
    depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      varying vec3 localPos;
      varying vec3 eye;
      void main(){
        localPos=position;
        eye=cameraPosition-instanceMatrix[3].xyz;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 localPos;
      varying vec3 eye;
      uniform float power;
      void main(){
        vec3 ray=eye-localPos;
        float dist=length(ray);
        float stepSize=min(dist,6.1)/8.;
        vec3 stride=ray*(stepSize/max(.001,dist));
        vec3 p=localPos+stride*.5;
        float sum=0.;
        for(int i=0;i<8;i++){
          float h=-p.y;
          float width=max(.015,h*.62);
          float core=max(0.,1.-dot(p.xz,p.xz)/(width*width));
          sum+=core*core*(1.-smoothstep(2.6,3.8,h))*smoothstep(0.,.16,h)/(1.+h*h);
          p+=stride;
        }
        float fade=smoothstep(.35,2.,dist)*(1.-smoothstep(35.,60.,dist));
        gl_FragColor=vec4(1.,.72,.38,power*fade*sum*stepSize);
      }`
  });
  const mesh=new THREE.InstancedMesh(geometry,material,80);
  mesh.name='Dispersión bajo las farolas';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled=false;
  mesh.visible=false;
  return mesh;
}

// Umbral de altas luces sobre la imagen ya resuelta. Solo se desenfoca a
// un cuarto de ancho y alto. La interfaz HTML queda fuera de las tres pasadas.
export function createBloom(renderer){
  let copy,small,blur,quad,mat;
  const size=new THREE.Vector2(),camera=new THREE.Camera();
  function release(){
    copy?.dispose();small?.dispose();blur?.dispose();
    copy=small=blur=null;
  }
  function draw(strength){
    if(strength<.001||renderer.getRenderTarget())return;
    renderer.getDrawingBufferSize(size);
    const w=Math.ceil(size.x/4),h=Math.ceil(size.y/4);
    if(!size.x||!size.y)return;
    if(!copy||copy.image.width!==size.x||copy.image.height!==size.y){
      release();
      copy=new THREE.FramebufferTexture(size.x,size.y);
      copy.minFilter=copy.magFilter=THREE.LinearFilter;
      small=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false});
      blur=small.clone();
    }
    if(!mat){
      mat=new THREE.ShaderMaterial({
        uniforms:{src:{value:null},stepUV:{value:new THREE.Vector2()},passId:{value:0},gain:{value:0}},
        depthWrite:false,depthTest:false,transparent:true,toneMapped:false,
        vertexShader:'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:`
          varying vec2 v;
          uniform sampler2D src;
          uniform vec2 stepUV;
          uniform float gain;
          uniform int passId;
          vec3 bright(vec2 st){
            vec3 c=texture2D(src,st).rgb;
            return c*smoothstep(.66,.93,max(c.r,max(c.g,c.b)));
          }
          void main(){
            vec2 d=stepUV;
            vec3 c;
            if(passId==0){
              c=.25*(bright(v+d)+bright(v-d)+bright(v+vec2(-d.x,d.y))+bright(v+vec2(d.x,-d.y)));
            }else{
              c=.227027*texture2D(src,v).rgb
                +.316216*(texture2D(src,v+d*1.384615).rgb+texture2D(src,v-d*1.384615).rgb)
                +.070270*(texture2D(src,v+d*3.230769).rgb+texture2D(src,v-d*3.230769).rgb);
            }
            gl_FragColor=vec4(c*(passId==2?gain:1.),1.);
          }`
      });
      quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);
      quad.frustumCulled=false;
    }
    const clear=renderer.autoClear,reset=renderer.info.autoReset;
    try{
      renderer.copyFramebufferToTexture(copy);
      renderer.autoClear=false;
      renderer.info.autoReset=false;
      const u=mat.uniforms;
      u.gain.value=strength;
      for(let i=0;i<3;i++){
        mat.blending=i===2?THREE.AdditiveBlending:THREE.NoBlending;
        u.src.value=i===0?copy:i===1?small.texture:blur.texture;
        u.passId.value=i;
        u.stepUV.value.set(i===0?1/size.x:i===1?1/w:0,i===0?1/size.y:i===1?0:1/h);
        renderer.setRenderTarget(i===0?small:i===1?blur:null);
        renderer.render(quad,camera);
      }
    }finally{
      renderer.setRenderTarget(null);
      renderer.autoClear=clear;
      renderer.info.autoReset=reset;
    }
  }
  return {draw,release};
}
