import * as THREE from '../vendor/three.module.js';

const ROOMS = {
  fortuna: { title: 'Casa de la Fortuna', size: [10, 12], height: 4.2, floor: '#c9b99b', wall: '#d8c8aa', trim: '#a77b51', accent: '#a84d3f', kind: 'domus' },
  refugio: { title: 'Galerías del Refugio', size: [12, 14], height: 4.5, floor: '#555b5e', wall: '#b8b2a7', trim: '#6f777a', accent: '#bd9a57', kind: 'gallery' },
  augusteum: { title: 'Augusteum', size: [14, 16], height: 7.5, floor: '#9b8b72', wall: '#c9b99c', trim: '#8b653e', accent: '#bd9d66', kind: 'temple' },
};

const mat = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });

function instances(scene, name, geometry, material, transforms, colors) {
  const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
  mesh.name = name;
  const dummy = new THREE.Object3D();
  transforms.forEach(({ position, scale = [1, 1, 1], rotation }, i) => {
    dummy.position.set(...position);
    dummy.scale.set(...scale);
    dummy.rotation.set(...(rotation ?? [0, 0, 0]));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (colors) mesh.setColorAt(i, new THREE.Color(colors[i]));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);
  return mesh;
}

export function createInterior(id) {
  const room = ROOMS[id];
  if (!room) throw new RangeError(`Interior desconocido: ${id}`);
  const [width, depth] = room.size;
  const scene = new THREE.Scene();
  scene.name = room.title;
  scene.background = new THREE.Color(id === 'refugio' ? '#343b40' : '#cbbda4');
  scene.add(new THREE.HemisphereLight('#fff1d2', '#4b4033', 2.2));
  const keyLight = new THREE.PointLight('#ffe3b0', id === 'augusteum' ? 38 : 17, 34);
  keyLight.decay = 1.35;
  keyLight.position.set(-2, room.height - 0.8, 1);
  scene.add(keyLight);
  const fill = new THREE.PointLight('#b7c9dc', 18, 30);
  fill.decay = 1.4;
  fill.position.set(3, room.height - 1, -3);
  scene.add(fill);
  const meshes = [];
  const box = (name, x, y, z, sx, sy, sz, color, collision = false) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(color));
    mesh.name = name;
    mesh.position.set(x, y, z);
    scene.add(mesh);
    meshes.push(mesh);
    if (collision) solids.push({ x, z, sx, sz });
    return mesh;
  };
  const solids = [];
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat(room.floor));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.name = 'pavimento';
  scene.add(floor);
  meshes.push(floor);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), new THREE.MeshLambertMaterial({ color: id === 'refugio' ? '#555b5e' : '#b4a388', side: THREE.DoubleSide }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = room.height;
  ceiling.name = 'techo';
  scene.add(ceiling);
  meshes.push(ceiling);
  // En Fortuna, teselas cálidas y un emblema geométrico al centro del atrio.
  if (id === 'fortuna') {
    const tileColors = ['#d7c7a8', '#b08b61', '#f0dfb8', '#994d40'];
    const tileTransforms = [], tileTones = [];
    for (let z = -4; z <= 4; z++) for (let x = -4; x <= 4; x++) {
      tileTransforms.push({ position: [x, 0.014, z] });
      tileTones.push((x + z) % 4 === 0 ? tileColors[1] : tileColors[0]);
    }
    const tiles = instances(scene, 'teselas del mosaico', new THREE.BoxGeometry(0.82, 0.025, 0.82), mat('#ffffff'), tileTransforms, tileTones);
    meshes.push(tiles);
    const emblems = instances(scene, 'roseta del mosaico', new THREE.BoxGeometry(1.15, 0.035, 0.22), mat(tileColors[2]),
      Array.from({ length: 4 }, (_, i) => ({ position: [0, 0.035, 0], rotation: [0, Math.PI * i / 4, 0] })));
    meshes.push(emblems);
    // Impluvium bajo y banco perimetral.
    box('impluvium · borde norte', 0, 0.18, -1.75, 2.8, 0.32, 0.18, '#b49a73');
    box('impluvium · borde sur', 0, 0.18, -3.25, 2.8, 0.32, 0.18, '#b49a73');
    box('impluvium · borde este', 1.3, 0.18, -2.5, 0.18, 0.32, 1.5, '#b49a73');
    box('impluvium · borde oeste', -1.3, 0.18, -2.5, 0.18, 0.32, 1.5, '#b49a73');
  } else {
    // Pavimento en losas espaciadas, con menos malla que una decoración por tesela.
    const joints = [];
    for (let x = -width / 2 + 1; x < width / 2; x += 2) joints.push({ position: [x, 0.012, 0] });
    const grid = instances(scene, 'juntas del pavimento', new THREE.BoxGeometry(0.025, 0.012, depth - 0.4), mat(id === 'refugio' ? '#6d6a64' : '#b1a184'), joints);
    meshes.push(grid);
  }
  // Caja arquitectónica. Los muros se dividen en paños para dejar una entrada al sur.
  const t = 0.35, h = room.height;
  box('muro oeste', -width / 2, h / 2, 0, t, h, depth, room.wall, true);
  box('muro este', width / 2, h / 2, 0, t, h, depth, room.wall, true);
  box('muro norte', 0, h / 2, -depth / 2, width, h, t, room.wall, true);
  box('muro sur · izquierda', -width * 0.29, h / 2, depth / 2, width * 0.42, h, t, room.wall, true);
  box('muro sur · derecha', width * 0.29, h / 2, depth / 2, width * 0.42, h, t, room.wall, true);
  box('dintel de entrada', 0, h - 0.4, depth / 2, width * 0.16, 0.8, t, room.trim, true);
  // Moldura superior y bandas de color que dan escala y relieve a los paños.
  box('cornisa norte', 0, h - 0.22, -depth / 2 + 0.22, width - 0.4, 0.25, 0.28, room.trim);
  box('cornisa sur izquierda', -width * 0.29, h - 0.22, depth / 2 - 0.22, width * 0.42, 0.25, 0.28, room.trim);
  box('cornisa sur derecha', width * 0.29, h - 0.22, depth / 2 - 0.22, width * 0.42, 0.25, 0.28, room.trim);
  for (const x of [-width / 2 + 0.22, width / 2 - 0.22]) box('cornisa lateral', x, h - 0.22, 0, 0.28, 0.25, depth - 0.4, room.trim);
  for (const z of [-depth / 2 + 0.18, depth / 2 - 0.18]) box('friso pintado', 0, h * 0.67, z, width - 0.55, 0.12, 0.07, room.accent);
  for (const x of [-width / 2 + 0.18, width / 2 - 0.18]) box('friso lateral', x, h * 0.67, 0, 0.07, 0.12, depth - 0.55, room.accent);
  // Zócalo continuo en paños rectos.
  for (const z of [-depth / 2 + 0.3, depth / 2 - 0.3]) box('zócalo', 0, 0.18, z, width - 0.5, 0.36, 0.18, room.trim);
  for (const x of [-width / 2 + 0.3, width / 2 - 0.3]) box('zócalo', x, 0.18, 0, 0.18, 0.36, depth - 0.5, room.trim);

  if (id === 'augusteum') {
    for (const z of [-4.7, -1.8, 1.1]) for (const x of [-4.8, 4.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 5.4, 10), mat('#dfd1b4'));
      col.position.set(x, 2.7, z);
      scene.add(col);
      meshes.push(col);
      solids.push({ x, z, sx: 1, sz: 1 });
      box('capitel', x, 5.45, z, 0.95, 0.26, 0.95, room.trim);
    }
    box('podio', 0, 0.45, -6.1, 4.8, 0.9, 1.1, '#8e7655', true);
    // Altar expositivo de escala contenida.
    box('pedestal', 0, 1.15, -6.1, 0.8, 0.5, 0.8, '#d3c4a6', true);
    const marble = mat('#e6d9ba');
    const bust = new THREE.Group();
    bust.name = 'busto romano';
    scene.add(bust);
    const stoneShape = new THREE.IcosahedronGeometry(1,1);
    function stone(x,y,z,w,h,d) {
      const piece = new THREE.Mesh(stoneShape,marble);
      piece.position.set(x,y,z);
      piece.scale.set(w,h,d);
      bust.add(piece);
    }
    stone(0,1.66,-6.1,0.64,0.34,0.35);
    stone(0,2,-6.1,0.18,0.29,0.19);
    stone(0,2.38,-6.1,0.32,0.44,0.33);
    stone(0,2.36,-5.78,0.055,0.11,0.075);
    for (let i=-3;i<=3;i++) stone(i*0.085,2.69-i*i*0.015,-5.95,0.115,0.14,0.16);
    for (const x of [-2.7,2.7]) {
      box('paño de fondo',x,3.8,-7.77,1.48,5.1,0.05,'#883932');
      for (const y of [1.5,6.1]) box('cenefa',x,y,-7.73,1.48,0.11,0.04,'#d7ad5a');
    }
  } else if (id === 'refugio') {
    // Paneles de galería y vitrinas bajas, dejando un recorrido claro por el centro.
    for (const z of [-3.6, 0.6, 4.4]) {
      box('panel museográfico', -4.7, 1.55, z, 0.16, 3.1, 2.5, '#777d7d', true);
      box('panel museográfico', 4.7, 1.55, z, 0.16, 3.1, 2.5, '#777d7d', true);
    }
    for (const z of [-2.7, 2.1]) {
      box('vitrina', 0, 0.65, z, 2.5, 1.3, 0.85, '#747d7d', true);
      box('vidrio de vitrina', 0, 1.34, z, 2.35, 0.05, 0.72, '#b8c5c6');
    }
    for (const x of [-3.2, 3.2]) {
      const lamp = new THREE.PointLight('#f0d7a4', 22, 12);
      lamp.decay = 1.5;
      lamp.position.set(x, 3.7, -1.5);
      scene.add(lamp);
    }
  } else {
    // Columnas domésticas y bancos bajos delimitan el atrio sin cerrar el paso.
    for (const [x, z] of [[-3.8, -4.2], [3.8, -4.2], [-3.8, 3.9], [3.8, 3.9]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 3, 8), mat(room.trim));
      col.position.set(x, 1.5, z);
      scene.add(col);
      meshes.push(col);
      solids.push({ x, z, sx: 0.55, sz: 0.55 });
    }
    box('banco', -3.7, 0.28, 0.4, 1.5, 0.56, 0.55, '#9d7958', true);
    box('banco', 3.7, 0.28, 0.4, 1.5, 0.56, 0.55, '#9d7958', true);
  }

  if (id === 'refugio') {
    for (const z of [-5.7,-1.7,2.5,5.9]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.98,0.16,6,24,Math.PI),mat('#6a6862'));
      arch.position.set(0,1.3,z);
      scene.add(arch);
      for (const x of [-2.98,2.98]) box('pilar',x,0.65,z,0.32,1.3,0.32,'#6a6862',true);
    }
    const lines = [];
    for (const z of [2.1,-2.7]) {
      for (const x of [-0.74,0,0.74]) {
        box('documento',x,1.38,z,0.53,0.02,0.61,'#eeddb7');
        for(let i=0;i<5;i++) lines.push({position:[x,1.395,z-0.18+i*0.08]});
      }
    }
    instances(scene,'texto',new THREE.BoxGeometry(0.37,0.01,0.016),mat('#726351'),lines);
  }
  if (id === 'fortuna') {
    for (const x of [-3.1,-1.55,0,1.55,3.1]) {
      box('pintura mural',x,1.78,-5.76,1.38,1.96,0.04,'#983c29');
      box('filete dorado',x,1.78,-5.73,1.12,1.72,0.03,'#e1ac59');
      box('panel',x,1.78,-5.70,1.07,1.67,0.03,'#913724');
      box('rombo',x,1.78,-5.67,0.32,0.32,0.03,'#edc576').rotation.z = Math.PI/4;
    }
    box('agua',0,0.19,-2.5,2.4,0.02,1.3,'#548d96',true);
  }
  const camera = new THREE.PerspectiveCamera(68, 1, 0.08, 80);
  let x = 0, z = depth / 2 - 1.45, yaw = 0;
  camera.position.set(x, 1.65, z);
  camera.rotation.order = 'YXZ';
  const collides = (nx, nz) => {
    const radius = 0.28;
    if (nx < -width / 2 + radius || nx > width / 2 - radius || nz < -depth / 2 + radius || nz > depth / 2 - radius) return true;
    return solids.some((o) => Math.abs(nx - o.x) < o.sx / 2 + radius && Math.abs(nz - o.z) < o.sz / 2 + radius);
  };
  function move(forward, turn, dt) {
    const step = Math.min(Math.max(dt, 0), 0.1);
    yaw += turn * step * 1.8;
    const distance = forward * step * 2.6;
    camera.rotation.set(0, yaw, 0);
    const direction = camera.getWorldDirection(new THREE.Vector3());
    const nx = x + direction.x * distance;
    const nz = z + direction.z * distance;
    // Deslizamiento por paredes al permitir un eje si el otro está libre.
    if (!collides(nx, z)) x = nx;
    if (!collides(x, nz)) z = nz;
    camera.position.set(x, 1.65, z);
    camera.rotation.set(0, yaw, 0);
  }
  function dispose() {
    const resources = new Set();
    scene.traverse((node) => {
      if (!node.isMesh) return;
      if (node.isInstancedMesh) node.dispose();
      resources.add(node.geometry);
      for (const material of [].concat(node.material)) resources.add(material);
    });
    for (const resource of resources) resource.dispose();
  }
  return { scene, camera, move, dispose };
}
