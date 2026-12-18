import * as THREE from '../vendor/three.module.js';

// Dos lotes compartidos, sin texturas externas ni una segunda cámara de reflejos.
function pool(count, glow) {
  const geo=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  const mat=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    blending:glow ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms:{intensity:{value:1}},
    vertexShader:`
      varying vec2 offset;
      void main(){
        offset=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 offset;
      uniform float intensity;
      void main(){
        float fade=1.-smoothstep(.15,1.,dot(offset,offset));
        ${glow ? 'gl_FragColor=vec4(1.,.51,.19,fade*fade*intensity*(.75+.25*sin(49.*offset.y)));'
               : 'gl_FragColor=vec4(.025,.018,.028,fade*.37);'}
        #include <colorspace_fragment>
      }`
  });
  const mesh=new THREE.InstancedMesh(geo,mat,count);
  mesh.name=glow?'Reflejos de farolas':'Sombras de contacto';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.count=0;
  mesh.frustumCulled=false;
  return mesh;
}
export function contactLight(scene,world,vehicles,benches,lamps) {
  const shade=pool(vehicles.length+101,false), shine=pool(80,true);
  scene.add(shade,shine);
  const obj=new THREE.Object3D();
  function add(mesh,x,y,z,yaw,rx,rz,pitch=0,roll=0) {
    if(mesh.count>=mesh.instanceMatrix.count)return;
    obj.position.set(x,y,z);
    obj.rotation.set(pitch,yaw,roll,'YXZ');
    obj.scale.set(rx,1,rz);
    obj.updateMatrix();
    mesh.setMatrixAt(mesh.count++,obj.matrix);
  }
  let cx=Infinity,cz=Infinity;
  const seats=[], lights=[];
  return function update(pos,car,model,wet,day) {
    shade.count=shine.count=0;
    const dx=pos.x-cx,dz=pos.z-cz;
    if(dx*dx+dz*dz>18*18) {
      cx=pos.x;cz=pos.z;
      seats.length=lights.length=0;
      for(const [,x,z,,style] of benches) {
        if((x-cx)**2+(z-cz)**2>85**2)continue;
        const w=style.seats?THREE.MathUtils.clamp(style.seats*.24,.7,6):1.04;
        seats.push([x,world.groundAt(x,z)+.206,z,-style.direction*Math.PI/180,w+.28,.62]);
      }
      for(const {x,z,angle} of lamps) {
        if((x-cx)**2+(z-cz)**2>80**2)continue;
        const a=x+.62*Math.sin(angle), b=z+.62*Math.cos(angle);
        lights.push([a,world.groundAt(a,b)+.245,b]);
      }
    }
    if(!car.air&&!car.spec.water&&model.visible) {
      const [rx,rz]=car.spec.half;
      add(shade,car.x,model.position.y+.025,car.z,car.heading,rx*1.35,rz*1.28,model.rotation.x,model.rotation.z);
    }
    for(const v of vehicles) {
      if(!v.active || (v.x-pos.x)**2+(v.z-pos.z)**2>105**2)continue;
      add(shade,v.x,v.y+.245,v.z,v.heading,v.hw*1.35,v.hl*1.24,-v.pitch);
    }
    for(const seat of seats)add(shade,...seat);
    shine.material.uniforms.intensity.value=wet*(1-day)*.46;
    if(shine.material.uniforms.intensity.value>.005) {
      for(const [x,y,z] of lights) {
        const a=pos.x-x,b=pos.z-z,d=Math.hypot(a,b);
        if(d<1||d>68)continue;
        const reach=Math.min(2.4,d*.24);
        add(shine,x+a*reach/d,y,z+b*reach/d,Math.atan2(a,b),.56,reach*1.25);
      }
    }
    shade.visible=shade.count>0;
    shine.visible=shine.count>0;
    if(shade.visible)shade.instanceMatrix.needsUpdate=true;
    if(shine.visible)shine.instanceMatrix.needsUpdate=true;
  };
}
