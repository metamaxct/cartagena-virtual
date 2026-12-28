// Ejecutar al cambiar data/barrios.json. El índice original enlaza edificios y ediciones.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const {buildings,...base}=JSON.parse(readFileSync('data/barrios.json'));
const groups=Array.from({length:6},()=>[]);
buildings.map((b,i)=>[i,b,Math.hypot(...b.p[0])]).sort((a,b)=>a[2]-b[2]).forEach(([i,b],rank)=>{
  const zone=Math.floor(rank*groups.length/buildings.length);
  groups[zone].push([i,b]);
});
mkdirSync('data/sectores',{recursive:true});
for(const [i,obj] of [{...base,count:buildings.length},...groups].entries()){
  const data=gzipSync(JSON.stringify(obj),{level:9});
  console.log(i,data.length);
  writeFileSync('data/sectores/b1-'+i+'.bin',data);
}
