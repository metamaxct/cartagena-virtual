"""Genera un visor local desde dos ejecuciones de audit-city.py, antes y despues."""
import json
from pathlib import Path
base=Path('raw/audit-city')
def read(label):
    report=json.loads((base/label/'report.json').read_text('utf8'))
    if report['errors']: raise ValueError(report['errors'][:3])
    return {(tuple(r['location']),r['hour']):r for r in report['views']}
before,after=read('antes'),read('despues')
items=[]
for key,v in after.items():
    if key not in before: continue
    a=before[key]
    x,z,_,_,street=key[0]
    flag=v['review'] or abs(v['brightness']-a['brightness'])>35 or v['triangles']<a['triangles']*.4
    items.append([street,round(x),round(z),key[1],a['file'],v['file'],flag])
if not items:raise ValueError('Sin posiciones comunes')
html="""<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cartagena Virtual · Inspección urbana</title>
<style>
body{background:#091a29;color:#f1f8ff;font:16px system-ui;margin:4vw auto;max-width:1320px;padding:0 3vw}
h1{font-size:clamp(23px,3vw,42px);letter-spacing:-.04em;margin:.4em 0}
p,small,figcaption{color:#8edfcf}
input,select,button{background:#16334b;border:1px solid #385671;color:white;padding:.7em;border-radius:.5em;font:inherit;max-width:100%}
button{cursor:pointer}button:hover{background:#225273}
section,nav{display:flex;gap:.7em;flex-wrap:wrap;align-items:center}
figure{margin:0;flex:1 1 415px}img{width:100%;border-radius:8px;display:block}
figcaption{margin-bottom:8px}section{margin:20px 0}
</style>
<small>CARTAGENA VIRTUAL / AUDITORÍA VISUAL</small>
<h1 id="title"></h1>
<nav><input id="q" type="search" placeholder="Buscar calle o plaza" aria-label="Buscar calle">
<select id="hour" aria-label="Hora"><option value="13">Día · 13 h</option><option value="22">Noche · 22 h</option></select>
<label><input id="flag" type="checkbox"> Solo avisos</label>
<button id="back">← Anterior</button><button id="next">Siguiente →</button></nav>
<p id="info"></p>
<section><figure><figcaption>Antes</figcaption><img id="old" alt="Vista anterior"></figure>
<figure><figcaption>Después</figcaption><img id="current" alt="Vista actual"></figure></section>
<small>Las flechas del teclado recorren las posiciones. Los avisos detectan imágenes casi uniformes, grandes cambios de luminosidad o caídas en la geometría dibujada.</small>
<script>
const data=DATA, el=id=>document.getElementById(id);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let i=0;
function show(move=0){
 const rows=data.filter(r=>r[3]==el('hour').value&&norm(r[0]).includes(norm(el('q').value))&&(!el('flag').checked||r[6]));
 i=rows.length?(i+move+rows.length)%rows.length:0;
 const r=rows[i];
 el('title').textContent=r?r[0]:'Sin resultados';
 document.querySelector('section').style.display=r?'flex':'none';
 el('info').textContent=r?(i+1)+' de '+rows.length+' · X '+r[1]+' · Z '+r[2]+(r[6]?' · Revisar':''):'';
 if(r){el('old').src='antes/'+r[4];el('current').src='despues/'+r[5]}
}
for(const id of ['q','flag'])el(id).oninput=()=>{i=0;show()};
el('hour').onchange=()=>show();
el('next').onclick=()=>show(1);el('back').onclick=()=>show(-1);
document.onkeydown=e=>{if(e.target===document.body&&['ArrowLeft','ArrowRight'].includes(e.key))show(e.key==='ArrowLeft'?-1:1)};
i=Math.max(0,data.filter(r=>r[3]===13).findIndex(r=>r[0]==='Calle del Aire'));show();
</script></html>"""
(base/'comparar.html').write_text(html.replace('DATA',json.dumps(items).replace('<',r'\u003c')),'utf8')
print('Pares',len(items),'Avisos',sum(row[-1] for row in items),'Sin pareja',len(set(before)^set(after)))
