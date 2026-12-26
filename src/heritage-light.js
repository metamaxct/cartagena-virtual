import * as THREE from '../vendor/three.module.js';

// Pie del proyector, punto de la fachada, altura, alcance y tono de la piedra.
const sites = [
  ['Consistorial',-41,103,-65,119,10,55,0xffd797],
  ['Consistorial · Muelle',-83,157,-79,132,11,48,0xffd797],
  ['Cavite',-66,207,-71,199,7,23,0xffcc88],
  ['El Zulo',-101,268,-106,272,2,13,0xffdec0],
  ['Museo del Teatro',-43,100,-16,82,8,47,0xffddb4],
  ['Santa María de Gracia',-101,-73,-93,-94,8,38,0xffdeac],
  ['Plaza de San Francisco',47,-177,52,-203,8,42,0xffcf93],
  ['Arsenal',-278,-19,-299,-32,9,47,0xffdaa4],
  ['Teatro Romano',72,48,90,74,7,56,0xffc98d],
  ['Muralla del Mar',39,196,38,172,7,46,0xffdaae],
  ['Castillo de la Concepción',244,9,261,-16,10,60,0xffcb83],
  ['Palacio de Aguirre',358,-309,375,-325,10,40,0xffd9a8],
  ['Gran Hotel',-119,-144,-120,-159,11,36,0xffdba8],
  ['La Caridad',92,-332,109,-345,11,42,0xffd198],
  ['Estación',844,-552,874,-565,8,56,0xffe2b7],
  ['Museo Naval',-200,258,-202,242,7,38,0xc0e1ff],
  ['ARQVA',345,267,343,245,6,43,0x93dfff],
  ['Fuerte de Navidad',-48,1571,-68,1590,6,48,0xffd197],
  ['Peral',622,-767,630,-776,4,26,0xaedfff],
];

// Un pequeño conjunto fijo evita recompilar todos los materiales al anochecer.
export function heritageLights(scene, world, count = 3) {
  const lamps = Array.from({length:count}, () => {
    const lamp = new THREE.SpotLight(0xffffff,0,45,1.05,0.72,1.4);
    scene.add(lamp,lamp.target);
    return lamp;
  });
  const targets = sites.map(([name,x,z,tx,tz,h,range,color]) => {
    const at = new THREE.Vector3(x, world.heightAt(x,z)+1.2, z);
    const aim = new THREE.Vector3(tx, world.heightAt(tx,tz)+h, tz);
    return { name, range, color, at, aim, falloff: at.distanceTo(aim)**1.4 };
  });
  let lastX = Infinity, lastZ = Infinity, lastLevel;
  function update(pos, level) {
    const moved = (pos.x-lastX)**2+(pos.z-lastZ)**2 > 6**2;
    if (moved) {
      lastX = pos.x; lastZ = pos.z;
      for (const t of targets) t.distanceSq = (pos.x-t.aim.x)**2 + (pos.z-t.aim.z)**2;
      targets.sort((a,b)=>a.distanceSq-b.distanceSq);
      lamps.forEach((lamp,i) => {
        const t = targets[i];
        t.fade = 1 - THREE.MathUtils.smoothstep(Math.sqrt(t.distanceSq), 135, 280);
        if (lamp.name === t.name) return;
        lamp.name = t.name;
        lamp.position.copy(t.at);
        lamp.target.position.copy(t.aim);
        lamp.distance = t.range;
        lamp.color.setHex(t.color);
      });
    }
    if (!moved && level === lastLevel) return;
    lastLevel = level;
    lamps.forEach((lamp,i) => {
      const t = targets[i];
      lamp.intensity = level * t.fade * 1.65 * t.falloff;
    });
  }
  return {lamps, update};
}
