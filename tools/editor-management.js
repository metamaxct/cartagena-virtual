import { createRoadNet,tourStops } from '../src/tours.js';
import { airArchive } from '../src/air-archive.js';
import { NARRATIONS, GUIDE_APPROACHES, FORT_STOPS, EXTRA_GUIDE_STOPS } from '../src/guide-text.js';
import { chronicles } from '../src/chronicles-data.js';
import { specials } from '../src/beacon-stories.js';
import { storyFilms } from '../src/story-films.js';
import { walkups } from '../src/beacons.js';

const endpoint='/api/editor-management';
const storage='cartagena-gestion-v1';
const labels={name:'Nombre',x:'X',z:'Z',state:'Estado',note:'Notas',title:'Título',start:'Inicio',end:'Fin',description:'Descripción',file:'Archivo',author:'Autor',licence:'Licencia',url:'Fuente HTTPS',licenseUrl:'Enlace a la licencia',turn:'Giro en grados',order:'Orden de balizas, una clave por línea',es:'Español',en:'Inglés',fr:'Francés'};
function el(parent,tag,text){
  const n=document.createElement(tag);
  if(text!=null)n.textContent=text;
  parent.append(n);return n;
}
function button(parent,label,fn){
  const b=el(parent,'button',label);b.type='button';
  b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){document.getElementById('management-status').textContent=e.message;}finally{b.disabled=false;}};
  return b;
}
async function request(path,body){
  const r=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
  if(!r.headers.get('content-type')?.includes('json'))throw Error('Abre el editor desde editar-mapa.cmd para usar el servidor local.');
  const data=await r.json();if(!r.ok)throw Error(data.error||'Operación no disponible');return data;
}
function select(parent,items,fn){
  const picker=el(parent,'select');
  for(const [id,label] of items)el(picker,'option',label).value=id;
  picker.onchange=()=>fn(picker.value);return picker;
}
export function qualityGrid(buildings,step=200){
  const grid=new Map();
  for(const b of buildings){
    const x=Math.floor(b.x/step)*step,z=Math.floor(b.z/step)*step,key=x+','+z;
    if(!grid.has(key))grid.set(key,{cell:[x,z,step],total:0,detailed:0});
    const cell=grid.get(key);cell.total++;if(!b.generic)cell.detailed++;
  }
  return [...grid.values()].sort((a,b)=>(b.total-b.detailed)-(a.total-a.detailed));
}
export function createManagement({world,buildings,monuments,visit,localServer,showCell,showQuality,edits}){
  const dialog=document.getElementById('management'),nav=document.getElementById('management-nav'),body=document.getElementById('management-body'),status=document.getElementById('management-status');
  const {sights}=tourStops(createRoadNet(world),world);
  const sites=airArchive.map(v=>({...v,name:v.title,...[...sights,...walkups,...FORT_STOPS,...EXTRA_GUIDE_STOPS].find(p=>p.id===v.id),...GUIDE_APPROACHES[v.id]}));
  const chapters=[...chronicles,...specials,...storyFilms].flatMap(f=>f.stops);
  let draft,manifest,assets,bench;
  const panel=()=>{body.replaceChildren();body.scrollTop=0;return body;};
  const get=(section,id)=>draft.groups[section]?.[id];
  async function change(section,id,action,record){
    if(localServer)draft=await request(endpoint,{section,id,revision:draft.revision,action,record});
    else{
      const data=structuredClone(draft);data.groups[section]??={};
      if(record===null)delete data.groups[section][id];else data.groups[section][id]=record;
      localStorage.setItem(storage,JSON.stringify(data));draft=data;
    }
    status.textContent=action==='publish'?'Aplicado al proyecto local. Recarga el juego.':'Borrador guardado. El juego sigue sin cambios.';
  }
  function editor(box,section,id,defaults,publish=false){
    box.replaceChildren();
    const record=get(section,id)??defaults,inputs={};
    const form=el(box,'div');form.className='management-form';
    for(const [key,value] of Object.entries(record)){
      const label=el(form,'label',labels[key]??key);
      if(key==='state'){inputs[key]=select(label,['pendiente','en curso','revisado'].map(x=>[x,x]),()=>{});inputs[key].value=value;continue;}
      const field=inputs[key]=el(label,['note','description','es','en','fr','order'].includes(key)?'textarea':'input');
      field.value=Array.isArray(value)?value.join('\n'):value??'';
      if(key==='start'||key==='end')field.type='date';
      if(typeof value==='number'){field.type='number';field.step='any';}
      if(key==='file'&&assets){
        field.setAttribute('list','management-files');
        const choices=el(label,'datalist');choices.id='management-files';
        for(const [path] of assets){
          if(section==='media'&&!/\.(webp|jpg|jpeg|png|avif)$/i.test(path))continue;
          if(section==='models'&&!/^models\/[^/]+\.glb$/i.test(path))continue;
          el(choices,'option').value=section==='models'?path.slice(7):path;
        }
      }
    }
    const value=()=>Object.fromEntries(Object.entries(inputs).map(([k,f])=>{
      let v=f.value.trim();
      if(k==='order')v=v.split(/\s+/);
      if(f.type==='number'){if(!v||!Number.isFinite(+v))throw Error('Revisa las coordenadas y el giro.');v=+v;}
      return [k,v];
    }));
    button(box,'Guardar borrador',()=>change(section,id,'save',value()));
    if(publish&&localServer)button(box,'Aplicar al proyecto local',async()=>{
      if(JSON.stringify(get(section,id))!==JSON.stringify(value()))throw Error('Guarda primero el borrador con los cambios visibles.');
      if(confirm('¿Aplicar este borrador al proyecto local? Modificará los archivos del juego.'))await change(section,id,'publish');
    });
    if(get(section,id))button(box,'Descartar borrador',async()=>{await change(section,id,'save',null);box.replaceChildren();});
  }
  function browse(items,display){
    const picker=select(body,items.map(x=>[x.id,x.name+' ('+x.id+')']),id=>display(items.find(x=>x.id===id),box));
    const box=el(body,'div');picker.onchange();
  }
  function inventory(){
    const items=[...monuments,...buildings];
    el(body,'p',buildings.length+' edificios y '+monuments.length+' monumentos del mapa de edición.');
    const input=el(body,'input');input.placeholder='Nombre o identificador';
    const filter=select(body,['Todos','Genéricos','Monumentos','Pendientes','Revisados'].map(x=>[x,x]),()=>draw());
    const results=el(body,'div'),box=el(body,'div');
    let offset=0;
    function draw(start=0){
      offset=start;results.replaceChildren();box.replaceChildren();
      const search=input.value.toLowerCase();
      const matches=items.filter(x=>{
        if(!(x.name+' '+x.id).toLowerCase().includes(search))return false;
        const state=get('pending',x.id)?.state;
        return [true,x.generic,x.type==='monument',state==='pendiente'||state==='en curso',state==='revisado'][filter.selectedIndex];
      });
      el(results,'p',matches.length+' coincidencias');
      for(const x of matches.slice(offset,offset+25)){
        const row=el(results,'div');
        button(row,'Localizar',()=>{dialog.close();visit(x);});
        button(row,[x.name,x.id,get('pending',x.id)?.state].filter(Boolean).join(' / '),()=>{
          editor(box,'pending',x.id,{state:'pendiente',note:''});box.scrollIntoView({block:'nearest'});
        });
      }
      if(start)button(results,'Anterior',()=>draw(start-25));
      if(matches.length>start+25)button(results,'Siguiente',()=>draw(start+25));
    }
    input.oninput=()=>draw();draw();
  }
  function quality(){
    const cells=qualityGrid(buildings);
    el(body,'p','Cuadrículas de 200 m. Porcentaje de edificios identificados como detallados, según el catálogo del editor. Rojo bajo 25 %, ámbar hasta 60 %, verde desde 60 %.');
    button(body,'Mostrar en mapa',()=>{showQuality(cells.map(({cell,total,detailed})=>({cell,fill:detailed/total>=.6?'#10995750':detailed/total<.25?'#d947393d':'#f1af2850',stroke:'#273e5740'})));dialog.close();});
    button(body,'Quitar capas',()=>{showQuality([]);dialog.close();});
    for(const c of cells)button(body,c.cell.slice(0,2).join(', ')+' / '+c.detailed+' de '+c.total,()=>{showCell(c.cell);dialog.close();});
  }
  function media(){
    const items=[];
    for(const [key,films] of Object.entries({cronica:chronicles,especial:specials,historia:storyFilms}))
      for(const f of films)for(const s of f.stops)for(let i=0;i<3;i++)for(const type of ['foto','ilustracion']){
        const photo=s.photos[i],isPhoto=type==='foto';
        items.push({id:[key,s.id,type,i].join(':'),name:s.name+' / '+type+' '+(i+1),data:{
          file:isPhoto?photo.src:s.plates?.[i]??'cronicas/laminas/'+s.id+'-'+(i+1)+'.webp',
          author:isPhoto?photo.by:'Cartagena Virtual',licence:isPhoto?photo.lic:'Recreación artística',
          url:isPhoto?photo.url:'',licenseUrl:isPhoto?photo.licenseUrl??'':''}});
      }
    el(body,'p','Usa una ruta dentro de assets. Las rutas de patrimonio originales se mantienen en sus galerías.');
    browse(items,(item,box)=>{
      editor(box,'media',item.id,item.data,true);
      const img=el(box,'img');img.alt=item.name;img.src='../assets/'+item.data.file;
    });
  }
  async function performanceView(){
    el(body,'p','Referencia de laboratorio en Chrome con RTX 5070. Ocho escenas sin límite de refresco. El perfil móvil es emulado. Importa tu JSON de flight-benchmark.py para sustituir estos resultados durante la sesión.');
    const container=el(body,'section');
    bench??=await request('./rendimiento.json').catch(()=>({}));
    if(!container.isConnected)return;
    const input=el(container,'input');input.type='file';input.accept='.json';
    const list=el(container,'div');
    function show(){
      list.replaceChildren();
      for(const [profile,rows] of Object.entries(bench??{}))if(Array.isArray(rows))for(const r of rows){
        if(!Number.isFinite(r.fps))continue;
        el(list,'p',profile+' / '+r.name+' / '+r.fps.toFixed(1)+' FPS / '+r.calls+' llamadas / '+r.triangles+' triángulos');
        if(Number.isFinite(r.x)&&Number.isFinite(r.z))button(list,'Localizar '+r.name,()=>{dialog.close();visit({type:'place',x:r.x,z:r.z});});
      }
    }
    input.onchange=async()=>{try{bench=JSON.parse(await input.files[0].text());show();}catch{status.textContent='JSON inválido';}};show();
  }
  const tabs={
    Inventario:inventory,Cuadrículas:quality,
    Balizas:()=>browse(sites,(p,box)=>{
      editor(box,'beacons',p.id,{name:p.name,x:p.x,z:p.z},true);
      button(box,'Ver en mapa',()=>{dialog.close();visit({...p,type:'place'});});
    }),
    Rutas:()=>browse(storyFilms.map(f=>({id:f.key,name:f.title,order:f.stops.map(s=>s.site)})),(r,box)=>editor(box,'routes',r.id,{name:r.name,order:r.order},true)),
    Locuciones:()=>{
      el(body,'p','Edita los guiones en tres idiomas. Exporta el encargo para generar audio y sincronizar las marcas antes de publicarlo.');
      browse([...sites.filter(p=>NARRATIONS[p.id]),...chapters],(s,box)=>editor(box,'narrations',s.id,{...Object.fromEntries(['es','en','fr'].map(l=>[l,NARRATIONS[s.id]?.[l]??s.cues[l].map(c=>c[1]).join(' ').trim()])),note:''}));
    },
    Imágenes:media,
    Modelos:()=>{el(body,'p','Añade el GLB autocontenido en assets/models y selecciona su nombre de archivo.');browse(manifest.map(m=>({...m,name:m.title})),(m,box)=>editor(box,'models',m.id,{file:m.file,title:m.title,author:m.author,licence:m.licence,url:m.url,turn:m.turn??0},true));},
    Eventos:()=>{
      el(body,'p','Programa propuestas de eventos y expórtalas con el resto de los encargos.');
      const box=el(body,'div');
      const create=id=>editor(box,'events',id,{title:'',description:'',start:'',end:''});
      button(body,'Nuevo evento',()=>create('evento-'+Date.now()));
      for(const [id,e] of Object.entries(draft.groups.events??{}))button(body,e.title,()=>create(id));
    },
    Rendimiento:performanceView,
    Duplicados:async()=>{
      if(!localServer){el(body,'p','Abre editar-mapa.cmd para analizar los archivos locales.');return;}
      const output=el(body,'div','Comparando contenido…');
      const groups=await request(endpoint+'/duplicates');
      output.textContent=groups.length+' grupos de archivos idénticos';
      for(const g of groups)el(output,'p',g.bytes+' bytes / '+g.files.join(' = '));
    },
    Exportar:()=>{
      const text=el(body,'textarea');text.readOnly=true;
      text.value='Encargos de Cartagena Virtual. Revisa las fuentes y aplica los cambios indicados.\n'+JSON.stringify({gestion:draft.groups,ediciones:edits()},null,2);
      button(body,'Copiar para Codex',()=>navigator.clipboard.writeText(text.value));
      button(body,'Descargar encargos',()=>{const a=document.createElement('a');a.download='Encargos-Cartagena.txt';a.href=URL.createObjectURL(new Blob([text.value],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});
    },
  };
  for(const [title,fn] of Object.entries(tabs))button(nav,title,()=>{panel();return fn();});
  return {async open(){
    manifest=await request('../assets/models/manifest.json');
    draft=localServer?await request(endpoint):JSON.parse(localStorage.getItem(storage)??'null')??{revision:0,groups:{}};
    assets=draft.assets;
    status.textContent=localServer?'Borradores locales. Aplica al proyecto solo los cambios revisados.':'Modo web. Los borradores se conservan en este navegador.';
    dialog.showModal();panel();inventory();
  }};
}
