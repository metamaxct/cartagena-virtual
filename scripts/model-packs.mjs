// Generar desde la raíz tras cambiar los recursos o las importaciones de las maquetas.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {posix as path} from 'node:path';
import {dioramas} from '../src/diorama/visor.js';
const sizes={},packs={};
function dependencies(start){
  const files=new Set();
  function add(f){
    f=path.normalize(f);
    if(files.has(f))return;
    files.add(f);sizes[f]=statSync(f).size;
    if(!f.endsWith('.js')||f.startsWith('vendor/'))return;
    const source=readFileSync(f,'utf8');
    for(const [,child] of source.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+\.js)['"]/g))
      add(path.join(path.dirname(f),child));
    if(f.endsWith('-escena.js')&&source.includes("import('./aire.js')"))add('src/diorama/aire.js');
  }
  start.forEach(add);
  return [...files];
}
const common=dependencies(['miniatura.html','diorama.html','src/miniatura.js','src/miniatura.css','src/diorama/tarjetas.css',
  'src/diorama/diorama.css','src/diorama/pagina.js','src/diorama/pantalla.js','src/diorama/geometry-worker.js','assets/icon.svg']);
for(const {id,cargar} of Object.values(dioramas)){
  const {recursos}=await cargar();
  const assets=['src/diorama/'+id+'.js','src/diorama/recorridos/'+id+'.js','assets/dioramas/mini/'+id+'.jpg',...[recursos].flat()];
  for(const name of readdirSync('assets/dioramas')){
    if(name.endsWith('-fino.bin.gz')&&assets.some(f=>f.endsWith('/'+name.replace('-fino',''))))assets.push('assets/dioramas/'+name);
    const nueva=/^tripo-(piedad|ramos)/.exec(name)?.[1]; // las láminas de estos dos tronos son sólo de su maqueta
    if(name.endsWith('.webp')&&(nueva?nueva===id:['encuentro','sanpedro','socorro','resucitado'].includes(id)))assets.push('assets/dioramas/'+name);
  }
  packs[id]=dependencies(assets).filter(f=>!common.includes(f));
  for(const lang of ['es','en','fr'])dependencies(['mp3','json'].map(ext=>'assets/dioramas/voz/'+id+'-'+lang+'.'+ext));
}
writeFileSync('src/diorama/packs.json',JSON.stringify({common,packs,sizes}));
