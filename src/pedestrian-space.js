// Trayectoria del jugador en el plano del suelo. Proyectar también el largo
// si derrapa, y conservar el lado elegido hasta que pase la parte trasera.
export function playerPath(car){
  if(!car.spec?.half||car.air||car.spec.water||car.tunnel||car.level>9000)return null;
  const [w,l]=car.spec.half,fx=Math.sin(car.heading),fz=Math.cos(car.heading);
  const speed=Math.hypot(car.vx??0,car.vz??0);
  const ux=speed>.12?car.vx/speed:fx,uz=speed>.12?car.vz/speed:fz;
  const c=Math.abs(ux*fx+uz*fz),s=Math.abs(ux*fz-uz*fx);
  return {x:car.x,z:car.z,y:car.level,ux,uz,speed,width:c*w+s*l+.68,length:c*l+s*w+.65};
}

// Cada actor conserva su propio desplazamiento, incluso al cambiar el orden de
// las instancias visibles. Al pasar el coche, vuelve andando a su recorrido.
export function makeRoom(actor,x,z,path,dt,world){
  const prev=actor.aside;
  let sx=prev?.x??0,sz=prev?.z??0;
  let dx=0,dz=0,danger=false;
  if(path){
    const {ux,uz,width,length,speed}=path;
    const a=x-path.x,b=z-path.z;
    const along=a*ux+b*uz,lat=a*uz-b*ux;
    const horizon=Math.min(48,speed*1.35);
    if(along>=-length-.5 && along<=length+horizon && Math.abs(lat)<width+.28 &&
       (!Number.isFinite(path.y)||Math.abs(world.groundAt(x,z)-path.y)<2.4)){
      const sign=Math.sign(lat+sx*uz-sz*ux)||1;
      for(const side of [sign,-sign]){
        const shift=side*(width+.35)-lat;
        const u=x+uz*shift,v=z-ux*shift;
        if(world.buildingAt?.(u,v)||world.obstacleAt?.(u,v)||world.heightAt?.(u,v)<.3)continue;
        dx=uz*shift;dz=-ux*shift;danger=true;break;
      }
      if(!danger&&along>length+.6)return prev??null;
      if(!danger){
        // Una pared en cada lado: salir por el extremo más cercano.
        const retreat=(along<0?-1:1)*(length+.3)-along;
        dx=ux*retreat;dz=uz*retreat;
        danger=true;
      }
    }
  }
  if(!danger&&!prev)return null;
  const distance=Math.hypot(dx-sx,dz-sz);
  let step=Math.min(distance,dt*(danger?4.1:1.55));
  if(danger){
    const a=x+sx-path.x,b=z+sz-path.z;
    if(Math.abs(a*path.ux+b*path.uz)<path.length &&
       Math.abs(a*path.uz-b*path.ux)<path.width-.2)step=distance;
  }
  const heading=Math.atan2(dx-sx,dz-sz);
  if(distance>0){sx+=(dx-sx)*step/distance;sz+=(dz-sz)*step/distance;}
  if(!danger&&distance===step){actor.aside=null;return null;}
  const state=actor.aside??={phase:0};
  state.x=sx;state.z=sz;state.phase+=step*4.6;
  state.moving=step>1e-4;
  if(state.moving)state.heading=heading;
  return state;
}
