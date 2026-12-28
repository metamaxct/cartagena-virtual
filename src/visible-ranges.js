import {staticOcclusion} from './static-ao.js';
import * as THREE from '../vendor/three.module.js';
import { indexFaces } from './index-faces.js';

// Las mallas fusionadas del mapa pueden abarcar varios barrios. Conservamos el
// orden original de sus triángulos y acotamos el dibujo a un único intervalo.
const stride = 256 * 3;
function boundsOf(geometry) {
  const pos = geometry.attributes.position, index = geometry.index;
  const count = index?.count ?? pos.count;
  const boxes = [];
  const point = new THREE.Vector3();
  for (let start=0; start<count; start+=stride) {
    const box = new THREE.Box3();
    const end = Math.min(start+stride,count);
    for (let i=start; i<end; i++) {
      point.fromBufferAttribute(pos,index ? index.getX(i) : i);
      box.expandByPoint(point);
    }
    // Margen para el redondeo de coordenadas en GPU junto al borde de pantalla.
    boxes.push(box.expandByScalar(0.05));
  }
  return {boxes,count,pos,index,pv:pos.version,iv:index?.version,previous:new THREE.Matrix4(),start:0,length:null};
}

export function clipStaticMeshes(root) {
  const meshes=[];
  const frustum = new THREE.Frustum(), matrix = new THREE.Matrix4();
  const bounds = new WeakMap();
  const projection=new THREE.Matrix4(),view=new THREE.Matrix4(),model=new THREE.Matrix4();
  let ready=false;
  function before(renderer,scene,camera,geometry) {
    if (geometry.drawRange.count !== Infinity || geometry.drawRange.start !== 0) return;
    let data = bounds.get(geometry);
    if (!data) {
      data = boundsOf(geometry);
      bounds.set(geometry,data);
    }
    const {pos,index,pv,iv,boxes,count} = data;
    if (pos !== geometry.attributes.position || index !== geometry.index ||
        pos.version !== pv || index?.version !== iv) return;
    // La mayoría de las mallas estáticas comparte origen y cámara.
    if(!ready||!view.equals(camera.matrixWorldInverse)||!projection.equals(camera.projectionMatrix)||!model.equals(this.matrixWorld)){
      projection.copy(camera.projectionMatrix);
      view.copy(camera.matrixWorldInverse);
      model.copy(this.matrixWorld);
      matrix.multiplyMatrices(projection,view).multiply(model);
      frustum.setFromProjectionMatrix(matrix);
      ready=true;
    }
    if (data.length !== null && data.previous.equals(matrix)) {
      geometry.setDrawRange(data.start,data.length);
      data.clipped = true;
      return;
    }
    data.previous.copy(matrix);
    let first=0, last=boxes.length-1;
    while (first<=last && !frustum.intersectsBox(boxes[first])) first++;
    while (last>first && !frustum.intersectsBox(boxes[last])) last--;
    data.start = Math.min(count,first*stride);
    data.length = Math.min(count,(last+1)*stride)-data.start;
    geometry.setDrawRange(data.start,data.length);
    data.clipped = true;
  }
  function after(renderer,scene,camera,geometry) {
    const data = bounds.get(geometry);
    if (data?.clipped) {
      geometry.setDrawRange(0,Infinity);
      data.clipped = false;
    }
  }
  root.traverse(mesh=>{
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || !mesh.frustumCulled ||
        mesh.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender ||
        mesh.onAfterRender !== THREE.Object3D.prototype.onAfterRender) return;
    const g=mesh.geometry, m=mesh.material;
    if (!(m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshBasicMaterial) ||
        m.displacementMap || m.wireframe || (m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile && m.onBeforeCompile !== staticOcclusion) ||
        g.morphAttributes.position || g.attributes.position?.usage !== THREE.StaticDrawUsage ||
        (g.index?.count ?? g.attributes.position.count)<stride*4) return;
    indexFaces(g);
    // Se ejecuta después del pase de sombras. Al terminar restauramos la malla
    // completa para las demás cámaras, las capturas y las pruebas de colisión.
    mesh.onBeforeRender = before;
    mesh.onAfterRender = after;
    meshes.push(mesh);
  });
  return meshes;
}
