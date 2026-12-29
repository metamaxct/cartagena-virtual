// Mallas instanciadas de árboles, palmeras y farolas.
import * as THREE from '../vendor/three.module.js';
import { placeFurniture } from './furniture.js';
import { byTile } from './tiles.js';

const lambert = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });

// Una malla instanciada por cuadro del mapa.
// far es la versión sencilla de la geometría que visual.js pone a los cuadros lejanos.
function instances(geometry, material, list, ground, lift = 0, far = null) {
  if (material.flatShading || material.side === THREE.DoubleSide) {
    material.userData.crown = true;
    material.vertexColors = true;
    // Las hojas inferiores reciben menos luz del cielo. Se calcula una sola vez
    // en las dos geometrías, incluida la de distancia, sin otra textura.
    for(const shape of [geometry,far]){
      if(!shape || shape.attributes.color)continue;
      shape.computeBoundingBox();
      const p=shape.attributes.position, rgb=new Uint8Array(3*p.count);
      const {min,max}=shape.boundingBox;
      for(let i=0;i<p.count;i++){
        const h=(p.getY(i)-min.y)/Math.max(.01,max.y-min.y);
        const t=.72+.28*h;
        rgb.set([Math.round(255*t),Math.round(255*(.04+.96*t)),Math.round(253*t)],3*i);
      }
      shape.setAttribute('color',new THREE.BufferAttribute(rgb,3,true));
    }
  }
  const tiles = byTile(() => []);
  for (const item of list) tiles.at(item.x, item.z).push(item);
  return tiles.values().map((part) => {
    const mesh = tileMesh(geometry, material, part, ground, lift);
    if (far) mesh.userData.detail = { near: geometry, far };
    return mesh;
  });
}

function tileMesh(geometry, material, list, ground, lift) {
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  function fill(){
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    list.forEach((item, i) => {
      const s = item.scale ?? 1;
      turn.setFromAxisAngle(up, item.angle ?? (item.x + item.z) * 2.4);
      // Siluetas deterministas. Compartir la misma transformación en ambos LOD.
      const spread=material.userData.crown?Math.sin(item.x*1.83-item.z*5.19)*.105:0;
      matrix.compose(new THREE.Vector3(item.x, ground(item.x, item.z) + lift * s, item.z), turn, new THREE.Vector3(s*(1+spread),s,s*(1-spread)));
      mesh.setMatrixAt(i, matrix);
      if(material.userData.crown){
        const tint=Math.sin(item.x*7.31+item.z*3.13);
        mesh.setColorAt(i,new THREE.Color(1.06+.16*tint,1.08+.07*tint,1.04-.10*tint));
      }
    });
  }
  fill();
  // Conservar los emplazamientos para colisiones y regenerar las matrices
  // solamente al volver a la tesela. Las geometrías LOD son compartidas.
  mesh.userData.residency=resident=>{
    if(resident===Boolean(mesh.count))return;
    if(!resident){
      mesh.dispose();
      mesh.count=0;
      mesh.instanceMatrix=new THREE.InstancedBufferAttribute(new Float32Array(0),16);
      mesh.instanceColor=null;
    }else{
      mesh.count=list.length;
      mesh.instanceMatrix=new THREE.InstancedBufferAttribute(new Float32Array(16*list.length),16);
      fill();
    }
  };
  return mesh;
}

function merge(parts) {
  const position = [];
  const normal = [];
  const index = [];
  for (const part of parts) {
    const points = part.attributes.position.array;
    const normals = part.attributes.normal.array;
    if (part.index) {
      const base = position.length / 3;
      position.push(...points);
      normal.push(...normals);
      for (const i of part.index.array) index.push(base + i);
      continue;
    }

    // Los icosaedros vienen sin índices. Comparar los bits conserva también el signo del cero.
    const pointBits = new Uint32Array(points.buffer, points.byteOffset, points.length);
    const normalBits = new Uint32Array(normals.buffer, normals.byteOffset, normals.length);
    const corners = new Map();
    for (let i = 0; i < points.length; i += 3) {
      const j = i + 1;
      const k = i + 2;
      const key = `${pointBits[i]},${pointBits[j]},${pointBits[k]},${normalBits[i]},${normalBits[j]},${normalBits[k]}`;
      let vertex = corners.get(key);
      if (vertex === undefined) {
        vertex = position.length / 3;
        corners.set(key, vertex);
        position.push(points[i], points[j], points[k]);
        normal.push(normals[i], normals[j], normals[k]);
      }
      index.push(vertex);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  return geometry;
}

// Corona de palmera: hojas arqueadas alrededor del extremo del tronco.
function palmCrown(kind, folds = 4) {
  const leaves = [];
  const tiers = kind === 'date' ? [[11, 3.75, 0.95, 1.58], [7, 2.5, 0.7, 0.25]]
    : kind === 'fan' ? [[9, 2.4, 1.55, 0.8], [5, 1.78, 1.2, 0.26]] : [[9, 3, 0.75, 1.1]];
  tiers.forEach(([count, length, width, droop], tier) => {
    for (let i = 0; i < count; i++) {
      const leaf = new THREE.PlaneGeometry(width, length, 1, folds).rotateX(-Math.PI / 2).translate(0, 0, length / 2);
      const p = leaf.attributes.position;
      for (let v = 0; v < p.count; v++) {
        const t = p.getZ(v) / length;
        const roll=Math.sin(i*3.1+t*4.2);
        const arch=.94+.15*Math.sin(i*2.39);
        const fold=roll*p.getX(v)*.28*Math.sin(t*Math.PI);
        p.setY(v,Math.sin(t*Math.PI*.75)*arch-t*t*droop+tier*.19+fold);
        p.setZ(v,t*length*(1+.07*Math.cos(i*3.71+tier)));
        const taper = kind === 'fan' ? Math.sin(Math.PI * (t * 0.88 + 0.04)) : 1 - t * 0.85;
        p.setX(v,p.getX(v)*taper+.11*t*t*Math.sin(i*2.4));
      }
      leaf.computeVertexNormals();
      leaves.push(leaf.rotateY((i / count) * Math.PI * 2 + tier * 0.47));
    }
  });
  return merge(leaves);
}

function laurelCrown(detail = 1) {
  return merge([[0, 1.35, 0, 2.65], [-2.05, 0.35, -0.5, 2.1], [1.9, 0.4, -0.78, 2],
    [0.2, 0.35, 1.95, 2.04], [-0.1, 0.3, -1.7, 1.8]].map(([x, y, z, r], i) =>
    new THREE.IcosahedronGeometry(r, i < 3 ? detail : 0).scale(1, 0.76, 1).translate(x, y, z)));
}

// Pequeños círculos de luz que siguen el relieve de la calle. Una sola malla para toda la ciudad.
function lampPools(world, lamps) {
  const positions = [];
  const brightness = [];
  const indices = [];
  for (const { x, z, angle } of lamps) {
    const cx = x + Math.sin(angle) * 2.2;
    const cz = z + Math.cos(angle) * 2.2;
    const start = brightness.length;
    const vertex = (px, pz, light) => {
      positions.push(px, world.groundAt(px, pz) + 0.25, pz);
      brightness.push(light);
    };
    vertex(cx, cz, 1);
    for (const [radius, light] of [[2.3, 0.52], [6.8, 0]]) {
      for (let i = 0; i < 10; i++) {
        const turn = i * Math.PI / 5;
        vertex(cx + Math.cos(turn) * radius, cz + Math.sin(turn) * radius, light);
      }
    }
    for (let i = 0; i < 10; i++) {
      const a = start + 1 + i;
      const b = start + 1 + (i + 1) % 10;
      indices.push(start, b, a, a, b, b + 10, a, b + 10, a + 10);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('brightness', new THREE.Float32BufferAttribute(brightness, 1));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms: { night: { value: 0 } },
    vertexShader: `
      attribute float brightness;
      varying float strength;
      void main() {
        float distanceToEye = length(cameraPosition - position);
        strength = brightness * (1.0 - smoothstep(85.0, 220.0, distanceToEye));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float night;
      varying float strength;
      void main() {
        gl_FragColor = vec4(1.0, 0.66, 0.29, night * strength * strength * 0.25);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  mesh.name = 'Luz de las farolas sobre la calzada';
  return mesh;
}

function lampHalos(lamps, ground) {
  const material = new THREE.ShaderMaterial({
    uniforms: { night: { value: 0 } },
    vertexShader: `
      varying vec2 disc;
      varying float fade;
      void main() {
        disc = uv * 2.0 - 1.0;
        vec4 centre = modelViewMatrix * instanceMatrix * vec4(0.0, 3.98, 0.62, 1.0);
        fade = 1.0 - smoothstep(105.0, 250.0, -centre.z);
        centre.xy += position.xy;
        gl_Position = projectionMatrix * centre;
      }`,
    fragmentShader: `
      uniform float night;
      varying vec2 disc;
      varying float fade;
      void main() {
        float glow = 1.0 - smoothstep(0.04, 1.0, length(disc));
        gl_FragColor = vec4(1.0, 0.62, 0.21, night * fade * glow * glow * 0.58);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const mesh = tileMesh(new THREE.PlaneGeometry(1.45, 1.45), material, lamps, ground, 0);
  mesh.name = 'Halos de las farolas';
  // La geometría se coloca a la altura de la luminaria en el sombreador.
  mesh.frustumCulled = false;
  return mesh;
}

// Variantes para las ubicaciones sin especie inventariada. Mantenemos un
// modelo compartido por variante y una geometría sencilla en la distancia.
function broadTreeLayers(trees,ground){
  const pine=[],olive=[];
  for(const tree of trees){
    const high=ground(tree.x,tree.z)>32;
    (high||tree.kind==='pine'?pine:olive).push(tree);
  }
  return [pine,olive].flatMap((list,i)=>{
    if(!list.length)return [];
    const h=i?1.74:2.83;
    const wood=merge([
      new THREE.CylinderGeometry(.143,i ? .285 : .219,h,7).translate(0,h/2,0),
      ...[-1,1].map(s=>new THREE.CylinderGeometry(.074,.141,1.58,5)
        .rotateZ(-s*(i ? .69 : .79)).translate(s*.46,h+.31,0))
    ]);
    const crown=merge([[-.77,-.12,.14],[.72,.1,.32],[.03,.47,-.51]].map(([x,y,z])=>
      new THREE.IcosahedronGeometry(1,0).scale(i?1.32:1.55,i?1.49:1.18,1.56).translate(x,y,z)));
    const leaves=lambert(i?'#748353':'#3e693c',{flatShading:true});
    leaves.userData.sway=i ? .77 : 1.12;
    return [
      ...instances(wood,lambert(i?'#70563b':'#785036'),list,ground,0,
        new THREE.CylinderGeometry(.15,.23,h+.6,5).translate(0,(h+.6)/2,0)),
      ...instances(crown,leaves,list,ground,h+1.24,new THREE.IcosahedronGeometry(1,0).scale(2.1,1.56,2))
    ];
  });
}

// Copa extendida sobre un fuste bifurcado. Silueta de sombra sin atribuir
// una especie concreta a partir del color de una ortofoto.
function shadeLayers(trees,ground){
  if(!trees.length)return [];
  const trunk=merge([
    new THREE.CylinderGeometry(.17,.28,2.95,7).translate(0,1.475,0),
    ...[-1,1].map(side=>new THREE.CylinderGeometry(.09,.17,1.9,5)
      .rotateZ(-side*.65).translate(side*.57,3.35,0))
  ]);
  const crown=merge([[-1.05,4.35,.2],[1,4.55,.35],[0,4.98,-.84]].map(([x,y,z])=>
    new THREE.IcosahedronGeometry(1,1).scale(1.86,1.42,1.88).translate(x,y,z)));
  const far=new THREE.IcosahedronGeometry(1,1).scale(2.94,1.8,2.55).translate(0,4.64,0);
  return [
    ...instances(trunk,lambert('#786049'),trees,ground,0),
    ...instances(crown,lambert('#487338',{flatShading:true}),trees,ground,0,far),
  ];
}

// Plátano de sombra: tronco alto de corteza clara y copa ancha y tupida de dos masas (Paseo de Alfonso XIII).
function platanoLayers(trees, ground) {
  if (!trees.length) return [];
  const crown = (detail, grow = 1) => merge([
    new THREE.IcosahedronGeometry(3.7 * grow, detail).scale(1, 0.72, 1),
    new THREE.IcosahedronGeometry(2.7 * grow, detail).scale(1, 0.8, 1).translate(1.5, 1.3, -0.8),
    new THREE.IcosahedronGeometry(2.4 * grow, detail).scale(1, 0.8, 1).translate(-1.6, 1.0, 1.0),
  ]);
  return [
    ...instances(new THREE.CylinderGeometry(0.26, 0.42, 7.6, 7), lambert('#b2a68b'), trees, ground, 3.8),
    ...instances(crown(1), lambert('#58833a', { flatShading: true }), trees, ground, 8.9, crown(0, 1.08)),
  ];
}

function addLamps(group, world, lamps, ground) {
  const lampGlass = lambert('#d8caa2', { emissive: '#ffcb72', emissiveIntensity: 0 });
  const poles = instances(merge([
    new THREE.CylinderGeometry(0.06, 0.11, 4.2, 6).translate(0, 2.1, 0),
    new THREE.BoxGeometry(0.08, 0.08, 0.7).translate(0, 4.15, 0.3),
  ]), lambert('#20272b'), lamps, ground);
  const bulbs = instances(new THREE.BoxGeometry(0.28, 0.34, 0.28).translate(0, 3.98, 0.62), lampGlass, lamps, ground);
  group.userData.lamps = lamps;
  const illumination = [lampPools(world, lamps), lampHalos(lamps, ground)];
  group.add(...poles, ...bulbs, ...illumination);
  group.userData.setNight = (level) => {
    lampGlass.emissiveIntensity = level * 1.65;
    for (const mesh of illumination) {
      mesh.visible = level > 0;
      mesh.material.uniforms.night.value = level;
    }
  };
  group.userData.setNight(0);
}

export function addEditedTreesAndLamps(group, world, trees, lamps) {
  const ground = (x, z) => world.groundAt(x, z) + 0.18;
  if (trees.length) group.add(...broadTreeLayers(trees, ground));
  if (lamps.length) addLamps(group, world, lamps, ground);
}

export function buildProps(world, vegetation) {
  const { trees, lamps } = placeFurniture(world, vegetation);
  const ground = (x, z) => world.heightAt(x, z);
  const shade = trees.filter(t=>t.kind==='shade');
  const broad = trees.filter((t) => t.kind!=='shade' && !t.palm && t.kind !== 'laurel' && t.kind !== 'platano');
  const platanos = trees.filter((t) => t.kind === 'platano');
  const laurels = trees.filter((t) => t.kind === 'laurel');
  const palms = trees.filter((t) => t.palm && !t.kind);
  const date = trees.filter((t) => t.kind === 'date');
  const fan = trees.filter((t) => t.kind === 'fan');
  const group = new THREE.Group();
  const layers = [
    instances(new THREE.CylinderGeometry(0.38, 0.56, 4.65, 8), lambert('#74644c'), laurels, ground, 2.325),
    instances(laurelCrown(), lambert('#455b3b', { flatShading: true }), laurels, ground, 4.6, laurelCrown(0)),
    instances(new THREE.CylinderGeometry(0.17, 0.27, 6.4, 7), lambert('#8a6b4a'), palms, ground, 3.2),
    instances(palmCrown(), lambert('#3f7d3a', { side: THREE.DoubleSide }), palms, ground, 6.4, palmCrown(undefined, 2)),
    instances(new THREE.CylinderGeometry(0.24, 0.34, 6.4, 8), lambert('#8d7756'), date, ground, 3.2),
    instances(palmCrown('date'), lambert('#547841', { side: THREE.DoubleSide }), date, ground, 6.35, palmCrown('date', 2)),
    instances(new THREE.CylinderGeometry(0.15, 0.29, 7.6, 8), lambert('#86745d'), fan, ground, 3.8),
    instances(palmCrown('fan'), lambert('#657e47', { side: THREE.DoubleSide }), fan, ground, 7.54, palmCrown('fan', 2)),
  ];
  group.add(...shadeLayers(shade,ground), ...broadTreeLayers(broad, ground), ...platanoLayers(platanos, ground), ...layers.flat());
  group.userData.trees=trees;
  addLamps(group, world, lamps, ground);
  return group;
}
