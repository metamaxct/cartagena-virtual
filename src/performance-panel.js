// Consulta de tiempo GPU sin bloquear el hilo de dibujo ni forzar una lectura de píxeles.
export function createPerformancePanel(renderer,stats) {
  const panel=document.createElement('pre');
  panel.id='performance-panel';
  panel.hidden=true;
  panel.style.cssText='position:fixed;top:8px;left:8px;z-index:99999;background:#051a2eed;color:#effaff;border-radius:8px;padding:12px;margin:0;font:12px/1.45 monospace;pointer-events:none;white-space:pre-wrap;max-width:92vw';
  document.body.append(panel);
  const gl=renderer.getContext();
  let ext,query,waiting,gpu=null,previous=0,count=0,total=0,worst=0,t0=0,traffic=0,vehicles=0,shadow=0;
  let cpuSum=0,trafficSum=0,shadowSum=0;
  function reset(){
    previous=count=total=worst=cpuSum=trafficSum=shadowSum=0;
  }
  function toggle(){
    panel.hidden=!panel.hidden;
    reset();
    if(!panel.hidden){
      panel.textContent='Midiendo la partida…';
      ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    }else{
      if(waiting)gl.deleteQuery(waiting);
      waiting=null;
      gpu=null;
    }
  }
  function key(e){
    if(e.code!=='F3')return;
    e.preventDefault();
    if(!e.repeat)toggle();
  }
  window.addEventListener('keydown',key,true);
  if(new URLSearchParams(location.search).get('fps')==='1')toggle();
  const original=renderer.shadowMap.render;
  renderer.shadowMap.render=function(...args){
    if(panel.hidden || !this.enabled || (!this.autoUpdate && !this.needsUpdate))return original.apply(this,args);
    const t=performance.now();
    const result=original.apply(this,args);
    shadow+=performance.now()-t;
    return result;
  };
  function begin(){
    if(panel.hidden)return;
    const t=performance.now();
    if(previous && t-previous<1000){
      const dt=t-previous;
      total+=dt;worst=Math.max(worst,dt);count++;
    }else reset();
    t0=previous=t;traffic=shadow=0;
  }
  function beforeDraw(){
    if(panel.hidden || !ext || gl.isContextLost())return;
    const target=ext.TIME_ELAPSED_EXT;
    if(waiting){
      const invalid=gl.getParameter(ext.GPU_DISJOINT_EXT);
      if(!invalid && !gl.getQueryParameter(waiting,gl.QUERY_RESULT_AVAILABLE))return;
      gpu=invalid?null:gl.getQueryParameter(waiting,gl.QUERY_RESULT)/1e6;
      gl.deleteQuery(waiting);waiting=null;
    }
    if(!gl.getQuery(target,gl.CURRENT_QUERY)){
      query=gl.createQuery();
      if(query)gl.beginQuery(target,query);
    }
  }
  function end(){
    if(panel.hidden)return;
    if(query){gl.endQuery(ext.TIME_ELAPSED_EXT);waiting=query;query=null;}
    cpuSum+=performance.now()-t0;trafficSum+=traffic;shadowSum+=shadow;
    if(total<650 || !count)return;
    const ms=n=>n==null?'n/d':n.toFixed(2)+' ms';
    const avg=n=>ms(n/count);
    const {triangles,calls}=renderer.info.render;
    const mem=performance.memory?.usedJSHeapSize;
    const fps=1000*count/total;
    const note=gpu!=null && gpu>Math.max(16.7,cpuSum/count)?'Mayor coste en GPU':
      cpuSum/count>16.7?'Trabajo de CPU elevado':fps<50?'Revisar el ritmo de fotogramas':'Ritmo estable';
    panel.textContent=[
      'Cartagena Virtual · F3',
      'WebGL 2 · '+(renderer.userData?.lighting??'Luz dinámica'),
      'FPS '+fps.toFixed(1)+' · mín. '+(1000/worst).toFixed(1),
      'CPU '+avg(cpuSum)+' · GPU '+ms(gpu),
      'Tráfico '+avg(trafficSum)+' · sombras CPU '+avg(shadowSum),
      'Memoria JS '+(mem?Math.round(mem/1048576)+' MiB':'n/d'),
      triangles.toLocaleString('es-ES')+' triángulos · '+calls+' llamadas',
      'Bloques visibles '+stats.visible+' · omitidos '+stats.hidden,
      'Edificios en vista '+stats.buildings+' · tapados '+stats.occluded,
      note
    ].join('\n');
    total=worst=count=cpuSum=trafficSum=shadowSum=0;
  }
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    waiting=query=gpu=null;
    if(!panel.hidden)ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  });
  return {begin,beforeDraw,end,toggle,
    trafficStart(){if(!panel.hidden)vehicles=performance.now();},
    trafficEnd(){if(!panel.hidden)traffic+=performance.now()-vehicles;}
  };
}
