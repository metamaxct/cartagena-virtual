import * as THREE from '../vendor/three.module.js';

// Pequeños volúmenes de condensación. Los centros siguen la geometría
// de las chimeneas del crucero, sin coordenadas duplicadas.
export function shipSteam(plan={}){
  const origins=[];
  for(const ship of Object.values(plan).flat()){
    for(const f of ship.funnels??[])origins.push(ship.pose.at(0,f.height,f.z));
  }
  if(!origins.length)return null;
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.BackSide,
    uniforms:{time:{value:0},wind:{value:0},day:{value:1}},
    vertexShader:`
      uniform float time,wind;
      varying vec3 localPos,eye;
      varying float density;
      void main(){
        float id=float(gl_InstanceID);
        float age=fract(time*.145+id*.125);
        vec3 centre=instanceMatrix[3].xyz+vec3((4.+wind*13.)*age*age,age*14.,sin(age*4.+time*.8)*age);
        float r=.95+age*3.1;
        localPos=position;
        eye=(cameraPosition-centre)/r;
        density=smoothstep(.0,.13,age)*(1.-smoothstep(.2,1.,age));
        gl_Position=projectionMatrix*viewMatrix*vec4(centre+position*r,1.);
      }`,
    fragmentShader:`
      varying vec3 localPos,eye;
      varying float density;
      uniform float day,time;
      void main(){
        vec3 ray=normalize(eye-localPos);
        vec3 mid=localPos-ray*dot(localPos,ray);
        float thickness=max(0.,1.-dot(mid,mid));
        float n=.75+.25*sin(mid.x*6.+time)*sin(mid.y*7.-time);
        gl_FragColor=vec4(mix(vec3(.35,.41,.5),vec3(.97,.98,1.),day),.115*thickness*thickness*density*n);
      }`
  });
  const mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),mat,origins.length*8);
  mesh.name='Vapor de las chimeneas';
  const matrix=new THREE.Matrix4();
  origins.forEach((p,i)=>{
    for(let k=0;k<8;k++)mesh.setMatrixAt(i*8+k,matrix.makeTranslation(...p));
  });
  mesh.visible=false;
  mesh.computeBoundingSphere();
  mesh.boundingSphere.radius+=30;
  return {mesh,update(dt,eye,level,wind,day){
    mesh.visible=level>0&&mesh.boundingSphere.distanceToPoint(eye)<(level>1?650:340);
    mat.uniforms.time.value+=dt;
    mat.uniforms.wind.value=wind;
    mat.uniforms.day.value=day;
  }};
}
