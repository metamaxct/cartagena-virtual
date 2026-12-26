import {shot,template,track,validate} from './film-track.js';
import {Euler} from '../vendor/three.module.js';

const key='cv-film-1';
function download(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
export function record(canvas,done){
  if(!canvas.captureStream||!window.MediaRecorder)throw Error('Grabación no disponible en este navegador');
  const mimeType=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!mimeType)throw Error('Formato de vídeo no disponible');
  const stream=canvas.captureStream(30),chunks=[];
  const release=()=>stream.getTracks().forEach(t=>t.stop());
  try{
    const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:14000000});
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    recorder.onstop=()=>{
      release();
      if(chunks.length)download(new Blob(chunks,{type:mimeType}),'Cartagena-Virtual.'+(mimeType.includes('mp4')?'mp4':'webm'));
      done();
    };
    recorder.start(1000);
    return ()=>{if(recorder.state!=='inactive')recorder.stop();};
  }catch(e){release();throw e;}
}
export function capture(camera,first){
  const data=first?null:localStorage.getItem(key);
  const movie=data?validate(JSON.parse(data)):template();
  if(!data)movie.frames=[];
  if(movie.frames.length>=120)throw Error('Máximo de 120 puntos');
  movie.frames.push(shot(camera));
  localStorage.setItem(key,JSON.stringify(movie));
  return movie.frames.length;
}
export function studio({camera,renderer,daylight,visual,weather,exit},project){
  const old={hour:daylight.hour,fov:camera.fov};
  let movie=project?validate(project):template(),line,index=0,time=0,playing=false,stop;
  if(!project)try{const stored=localStorage.getItem(key);if(stored)movie=validate(JSON.parse(stored));}catch{}
  const dialog=document.createElement('dialog');
  dialog.className='flight-controls director';
  dialog.innerHTML=`
    <header><strong>Estudio de cine</strong><output></output><button id="leave">Salir</button></header>
    <input id="seek" type="range" min="0" step="0.01" aria-label="Posición en la película">
    <section><button id="film-play">▶ Ver</button><button id="rec">● Grabar</button>
    <button id="edit">Editar</button><button id="save">Guardar JSON</button>
    <button id="load">Abrir</button><input id="file" type="file" accept=".json" hidden></section>
    <fieldset hidden>
    <label>Plantilla<select id="template"><option value="">Personalizada</option><option value="d">Documental · Puerto</option><option value="s">Short · Palacio</option></select></label>
    <label>Encuadre<select id="aspect"><option>16:9</option><option>9:16</option></select></label>
    <label>Hora<input id="hour" type="time"></label><label>Tiempo<select id="sky"></select></label>
    <label>Ritmo<select id="film-speed"><option>0.5</option><option>1</option><option>1.5</option><option>2</option></select></label>
    <label>Punto<select id="point"></select></label><button id="add">+ Duplicar</button><button id="remove">Eliminar</button>
    ${['Este (X)','Altura','Sur (Z)','Giro °','Inclinación °','Campo °','Tramo (s)'].map((l,i)=>'<label>'+l+'<input id="v'+i+'" type="number" step="any"></label>').join('')}
    <small>F8 añade la vista de juego. Mayús + F8 inicia una ruta nueva. F9 graba la partida. Los vídeos salen sin sonido.</small>
    </fieldset><small id="notice" role="status"></small>`;
  const $=s=>dialog.querySelector(s), canvas=renderer.domElement;
  $('#sky').innerHTML=document.getElementById('weather').innerHTML;
  function fit(){
    const a=movie.vertical?9/16:16/9,w=Math.min(innerWidth,innerHeight*a);
    camera.aspect=a;camera.updateProjectionMatrix();
    renderer.setSize(Math.round(w),Math.round(w/a));
  }
  function position(t){
    time=t;line.pose(camera,time);
    $('#seek').value=t;
    $('output').textContent=t.toFixed(1)+' / '+line.duration.toFixed(1)+' s';
  }
  function point(){
    position(line.marks[index]);
    const k=movie.frames[index],e=new Euler().setFromQuaternion(camera.quaternion,'YXZ');
    [...k.p,e.y*180/Math.PI,e.x*180/Math.PI,k.fov,k.seconds].forEach((v,i)=>$('#v'+i).value=+v.toFixed(3));
    $('#v6').disabled=index===movie.frames.length-1;
    $('#remove').disabled=movie.frames.length===1;
    $('#add').disabled=movie.frames.length>=120;
  }
  function rebuild(save=true){
    line=track(movie);
    $('#seek').max=line.duration;
    $('#aspect').selectedIndex=Number(movie.vertical);
    $('#film-speed').value=movie.speed;
    $('#sky').value=movie.weather;
    const min=Math.floor(movie.hour*60+.0001);
    $('#hour').value=[Math.floor(min/60),min%60].map(n=>String(n).padStart(2,'0')).join(':');
    $('#point').replaceChildren(...movie.frames.map((_,i)=>new Option((i+1)+' · '+line.marks[i].toFixed(1)+' s',i)));
    $('#point').selectedIndex=index;
    $('#film-play').disabled=$('#rec').disabled=!line.duration;
    if(camera.aspect!==(movie.vertical?9/16:16/9)||!save)fit();
    point();
    visual.setWeather(movie.weather);
    if(save&&!project)try{localStorage.setItem(key,JSON.stringify(movie));}catch{$('#notice').textContent='Sin almacenamiento. Guarda el JSON.';}
  }
  function run(v){
    playing=v;
    if(v&&time>=line.duration)position(0);
    if(!v&&stop){stop();stop=null;}
    $('#film-play').textContent=v?'Ⅱ Pausa':'▶ Ver';
    $('#rec').textContent=stop?'■ Terminar':'● Grabar';
    if(v)$('fieldset').hidden=true;
    for(const id of ['edit','load','seek','film-play'])$('#'+id).disabled=!!stop||(!line.duration&&id==='film-play');
  }
  $('#film-play').onclick=()=>run(!playing);
  $('#rec').onclick=()=>{
    if(stop)return run(false);
    try{position(0);stop=record(canvas,()=>{});run(true);}
    catch(e){$('#notice').textContent=e.message;}
  };
  $('#edit').onclick=()=>{run(false);$('fieldset').hidden=!$('fieldset').hidden;if(!$('fieldset').hidden)point();};
  $('#seek').oninput=e=>{run(false);position(+e.target.value);};
  $('#point').onchange=e=>{index=+e.target.value;point();};
  $('#template').onchange=e=>{
    if(!e.target.value)return;
    const vertical=e.target.value==='s';e.target.value='';
    if(!confirm('¿Sustituir la ruta actual por la plantilla?'))return;
    movie=template(vertical);index=0;rebuild();
  };
  $('#add').onclick=()=>{movie.frames.splice(index,0,structuredClone(movie.frames[index]));index++;rebuild();};
  $('#remove').onclick=()=>{movie.frames.splice(index,1);index=Math.max(0,index-1);rebuild();};
  $('fieldset').onchange=e=>{
    const field=e.target.id;
    if(['point','template'].includes(field))return;
    const copy=structuredClone(movie),k=copy.frames[index];
    const [h,m]=$('#hour').value.split(':').map(Number);
    Object.assign(copy,{hour:h+m/60,vertical:!!$('#aspect').selectedIndex,speed:+$('#film-speed').value,weather:$('#sky').value});
    if(field.startsWith('v')){
      const i=+field[1],v=e.target.valueAsNumber;
      if(i<3)k.p[i]=v;
      else if(i<5){
        const a=new Euler().setFromQuaternion(camera.quaternion,'YXZ');
        a[i===3?'y':'x']=v*Math.PI/180;
        k.q=camera.quaternion.clone().setFromEuler(a).toArray();
      }else k[i===5?'fov':'seconds']=v;
    }
    try{movie=validate(copy);$('#notice').textContent='';}
    catch{$('#notice').textContent='Revisa el punto. Campo de 10 a 120°, duración de 1 a 60 s.';}
    rebuild();
  };
  $('#save').onclick=()=>download(new Blob([JSON.stringify(movie)],{type:'application/json'}),'Cartagena-cine.json');
  $('#load').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{if(file.size>250000)throw Error();movie=validate(JSON.parse(await file.text()));index=0;rebuild();$('#notice').textContent='';}
    catch{$('#notice').textContent='No se pudo abrir el proyecto.';}
    e.target.value='';
  };
  $('#leave').onclick=exit;
  dialog.oncancel=e=>{e.preventDefault();exit();};
  document.body.append(dialog);dialog.showModal();rebuild(false);
  addEventListener('resize',fit);
  return {
    get duration(){return line.duration;},
    update(dt){
      daylight.setHour(movie.hour);
      if(playing||project){
        position(Math.min(line.duration,time+dt));
        if(time>=line.duration&&playing)run(false);
      }
    },
    close(){
      stop?.();removeEventListener('resize',fit);dialog.close();dialog.remove();
      daylight.setHour(old.hour);visual.setWeather(weather.value);
      camera.fov=old.fov;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
      renderer.setSize(innerWidth,innerHeight);
    }
  };
}
