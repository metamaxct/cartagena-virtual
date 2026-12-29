// Escena acústica a 5 Hz. Sólo se decodifica un mensaje cerca del oyente.
const sources = [
  ['anden',847,-557,94], ['mercado',-263,-642,78], ['mercado',334,-126,60],
  ['terraza',41,-157,30], ['terraza',51,-171,36], ['terraza',51,-191,54], ['terraza',-90,-96,42], ['terraza',-51,136,54],
  ['musica',-142,-212,38], ['musica',-92,5,45],
  ['campanas',117,-340,180], ['campanas',-91,-98,158],
  ['sirena',432,420,420], ['sirena',615,1030,390],
];
const forts=[[261,-16],[-814,1148],[-2065,-274],[1032,-146],[1579,1949]];
export function soundField(x,z,heading,hour,tunnel) {
  let nearest, wind=0;
  if(!tunnel){
    for(const [a,b] of forts) wind=Math.max(wind,1-Math.hypot(x-a,z-b)/170);
    for(const [kind,a,b,radius] of sources){
      if(kind==='mercado' && (hour<7||hour>=15)) continue;
      if((kind==='musica'||kind==='terraza') && (hour<9||hour>=23)) continue;
      if(kind==='campanas' && (hour<8||hour>=22||hour%1>.065)) continue;
      const dx=a-x,dz=b-z,d=Math.hypot(dx,dz),gain=1-d/radius;
      if(gain<=0 || (nearest && kind!=='campanas' && gain<=nearest.gain)) continue;
      nearest={kind,gain,dx,dz,pan:(dx*Math.cos(heading)-dz*Math.sin(heading))/Math.max(4,d)};
    }
  }
  return {nearest,wind};
}
// Ejes del oyente de Web Audio. La cámara mira hacia -Z y su derecha
// es el eje X local. No se modifica el listener global de otras escenas.
export function listenerSpace(dx,dz,heading,dy=0){
  const c=Math.cos(heading),s=Math.sin(heading);
  const scale=1/Math.max(1,Math.hypot(dx,dz,dy));
  return [(dz*s-dx*c)*scale,dy*scale,-(dx*s+dz*c)*scale];
}

export function spatialBus(ctx,out,precise=false){
  const node=ctx.createPanner?.()??ctx.createStereoPanner?.();
  if(!node)return {input:out,point(){}};
  if(node.positionX){
    node.panningModel=precise?'HRTF':'equalpower';
    node.rolloffFactor=0; // la mezcla calcula ya el alcance de cada foco
  }
  node.connect(out);
  return {input:node,point(dx,dz,heading,dy=0){
    const p=listenerSpace(dx,dz,heading,dy);
    if(node.positionX){
      for(const [i,key] of ['positionX','positionY','positionZ'].entries())
        node[key].setTargetAtTime(p[i],ctx.currentTime,.09);
    }else node.pan?.setTargetAtTime(p[0],ctx.currentTime,.09);
  }};
}

export function localSound(ctx,out,engine,water){
  if(!ctx.createStereoPanner || !ctx.createDelay) return;
  const gain=()=>{const g=ctx.createGain();g.gain.value=0;g.connect(out);return g;};
  const bus=gain(), echo=gain(), delay=ctx.createDelay(.3);
  const field=spatialBus(ctx,bus,true),pan=field.input;
  // Reflexión temprana del motor, sin realimentación.
  engine.level?.connect(delay);engine.hiss?.connect(delay);
  delay.connect(echo);
  const wind=gain(),filter=ctx.createBiquadFilter();
  filter.type='bandpass';filter.frequency.value=540;filter.Q.value=1.6;
  water.connect(filter);filter.connect(wind);
  const playing=new Set();
  let sample, next=0,lastHour=-1, salt=0,active,request;
  function play(kind,time,hour) {
    if(kind==='campanas' && lastHour===Math.floor(hour))return;
    if(kind==='campanas')lastHour=Math.floor(hour);
    next=time+(kind==='musica'?12:27);
    if(['mercado','terraza','anden'].includes(kind)){
      const key=kind==='mercado'?['fruta','pescado'][salt++%2]:kind==='terraza'?'cafe':'anden';
      const token=request={};
      const start=buffer=>{
        if(token!==request||active!==kind||ctx.state!=='running')return;
        sample={key,buffer};
        const source=ctx.createBufferSource();
        source.buffer=buffer;source.connect(pan);
        playing.add(source);
        source.onended=()=>{playing.delete(source);source.disconnect();};source.start();
      };
      if(sample?.key===key)start(sample.buffer);
      else fetch(new URL('../assets/ambient/'+key+'.mp3',import.meta.url))
        .then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ctx.decodeAudioData(b)).then(start).catch(()=>{});
      return;
    }
    const bell=kind==='campanas', ship=kind==='sirena';
    const notes=bell?[392,784,932,1174]:ship?[98,147,196]:[330,392,494,440,392,330,294,247];
    notes.forEach((hz,i)=>{
      const osc=ctx.createOscillator(),vol=ctx.createGain(),t=time+(bell||ship?0:i*.41);
      osc.frequency.value=hz;
      const peak=(ship ? .22:bell ? .15:.07)/(bell||ship?i+1:1);
      vol.gain.setValueAtTime(0,t);
      vol.gain.linearRampToValueAtTime(peak,t+(ship ? .35:.018));
      vol.gain.exponentialRampToValueAtTime(.0001,t+(bell?3.6:ship?2.8:.72));
      osc.connect(vol);vol.connect(pan);
      playing.add(osc);
      osc.onended=()=>{playing.delete(osc);vol.disconnect();};osc.start(t);osc.stop(t+4);
    });
  }
  return (car,hour,street,quiet,heading=car.heading||0)=>{
    const {nearest,wind:w}=soundField(car.x,car.z,car.heading||0,hour,car.tunnel);
    const t=ctx.currentTime,kind=nearest?.kind;
    delay.delayTime.setTargetAtTime(car.tunnel ? .125:.056,t,.1);
    echo.gain.setTargetAtTime(car.tunnel ? .19:street ? .052:0,t,.22);
    wind.gain.setTargetAtTime(quiet?0:w*.022,t,.4);
    if(active!==kind || quiet){
      request=null;
      for(const node of playing)node.stop();
      playing.clear();
      active=kind;
      next=t+1;
    }
    if(nearest)field.point(nearest.dx,nearest.dz,heading,(kind==='campanas'?22:1.6)-(car.altitude??0));
    bus.gain.setTargetAtTime(quiet||!kind?0:nearest.gain*.085,t,.16);
    if(kind&&!quiet&&t>=next)play(kind,t,hour);
  };
}
