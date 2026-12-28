"""Ejecutar desde la raíz con Chrome, Playwright y Pillow. No altera el mapa."""
from pathlib import Path
import base64, csv, html, runpy, threading
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat

SCAN="""async()=>{
 const {referenceFront}=await import("./src/frentes-revisados.js");
 const {cascoFront}=await import("./src/casco-balcones.js");
 const {world:w}=__debug, result=[];
 const modelled=new Set(JSON.parse(localStorage.getItem('cartagena-modelados')||'[]'));
 const rank={primary:4,secondary:3,tertiary:2,pedestrian:4,living_street:2};
 for(const [i,b] of w.data.buildings.entries()){
   if(b.gone||b.h<3||w.industrial?.has(i)||w.axisShells?.has(i)||modelled.has(b.id))continue;
   let best=null;
   for(let j=0;j<b.p.length;j++){
     if((!b.editorColor && (cascoFront(b.id,j)||referenceFront(b.id,j)))||w.modelledEdges?.has(i+':'+j)||w.photoEdges?.has(i+':'+j))continue;
     const [a,c]=b.p[j],[u,v]=b.p[(j+1)%b.p.length],len=Math.hypot(u-a,v-c);
     if(len<5)continue;
     const x=(a+u)/2,z=(c+v)/2;
     const road=w.nearestRoad(x,z,1);
     if(!road || !road.road.n || road.d<2.6 || road.d>28 || road.road.k==='service')continue;
     const dx=(road.x-x)/road.d,dz=(road.z-z)/road.d;
     if(Math.abs(dx*(u-a)+dz*(v-c))>len*.48)continue;
     let blocked=false;
     for(let t=.65;t<=road.d;t+=1)if(w.buildingAt(x+t*dx,z+t*dz)){blocked=true;break;}
     if(blocked||w.buildingAt(road.x,road.z))continue;
     const weight=(rank[road.road.k]??1)*Math.min(len,36)*Math.sqrt(Math.min(25,b.h||6))/
       (1+Math.hypot(x,z+280)/1600);
     if(!best||weight>best.score)best={id:b.id??i,street:road.road.n,edge:j,x,z,width:len,height:b.h||6,
       eye:[road.x,road.z],score:weight};
   }
   if(best)result.push(best);
 }
 return result.sort((a,b)=>b.score-a.score);
}"""
SHOT="""({x,z,eye:[a,b],height,width})=>{
 const d=__debug,c=d.camera,dist=Math.hypot(x-a,z-b);
 // Si la calle es estrecha, buscar una vista oblicua sin atravesar otra casa.
 if(width>dist*1.65){
   const ux=(b-z)/dist,uz=(x-a)/dist;
   for(const side of [1,-1,.55,-.55]){
     const shift=Math.min(width*.46,15)*side;
     const u=a+shift*ux,v=b+shift*uz;
     if(!d.world.onRoad(u,v))continue;
     let ok=true;
     for(let i=1;i<=16;i++)if(d.world.buildingAt(x+(u-x)*i/16,z+(v-z)*i/16)){ok=false;break}
     if(ok){a=u;b=v;break}
   }
 }
 const y=d.world.heightAt(a,b),range=Math.hypot(x-a,z-b);
 const h=Math.min(height*.45,range*.58);
 c.position.set(a,y+3.1,b);c.lookAt(x,y+Math.max(3.1,h),z);
 c.fov=Math.min(88,Math.max(62,2*Math.atan(height*.47/range)*180/Math.PI));
 c.updateProjectionMatrix();
 for(const k of ['blocks','ground'])d.city.userData[k].update(c.position,c.far,Infinity);
 d.daylight.setHour(13);d.updateNight(.1);d.visual.update(.1,d.car);
 d.renderer.render(d.scene,c);
 return d.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
}"""
def main():
    out=Path('raw/tec7/fachadas')
    out.mkdir(parents=True,exist_ok=True)
    ThreadingHTTPServer.request_queue_size=128
    server=ThreadingHTTPServer(('127.0.0.1',0),runpy.run_path('scripts/audit-city.py')['Quiet'])
    threading.Thread(target=server.serve_forever,daemon=True).start()
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--mute-audio'])
        page=browser.new_page(viewport={'width':640,'height':420},service_workers='block')
        page.on('pageerror',lambda e:print(e.stack,flush=True) or errors.append(str(e)))
        page.add_init_script("localStorage.setItem('silencio','si')")
        page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='commit')
        page.wait_for_function('!!window.__debug',timeout=120000)
        page.evaluate("__debug.visual.setQuality('medium')")
        rows=page.evaluate(SCAN)
        print(len(rows),'candidatas',flush=True)
        seen={}; cards=[]
        for r in rows:
            street=r['street']
            if seen.get(street,0)>=2 or len(cards)>=96:continue
            seen[street]=seen.get(street,0)+1
            r['image']=f"vista-{len(cards):03}.jpg"
            file=out/r['image']
            file.write_bytes(base64.b64decode(page.evaluate(SHOT,r)))
            with Image.open(file) as im:
                if ImageStat.Stat(im.convert('L')).stddev[0]<5:errors.append(file.name)
            cards.append(f"""<article><img loading="lazy" src="{file.name}" alt="Vista desde la calle"><h2>{html.escape(street)}</h2>
            <p>{html.escape(str(r['id']))} · X {r['x']:.1f} · Z {r['z']:.1f}</p>
            Frente de {r['width']:.1f} m · Altura del modelo {r['height']:.1f} m</article>""")
        browser.close()
    server.shutdown()
    with (out/'inventario.csv').open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f,delimiter=';')
        writer.writerow(['Edificio','Calle','X','Z','Lado','Ancho m','Altura m','Prioridad','Vista'])
        for r in rows:
            writer.writerow([r['id'],r['street'],round(r['x'],1),round(r['z'],1),r['edge'],round(r['width'],1),
                             r['height'],round(r['score'],2),r.get('image','')])
    (out/'index.html').write_text("""<!doctype html><html lang="es"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>Cartagena Virtual · Fachadas</title>
    <style>body{margin:4vw;background:#091b2b;color:#eff8ff;font:16px system-ui}
    h1{font-size:clamp(24px,4vw,48px);letter-spacing:-.04em}h2{font-size:19px;margin:12px 0}
    p,a{color:#99e6d3}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:22px}
    article{background:#102e41;padding:14px;border-radius:12px}img{width:100%;border-radius:8px}
    input{padding:10px 14px;margin:12px 0 24px;font:inherit;border-radius:9px}</style>
    <h1>Cartagena Virtual · Fachadas por revisar</h1>"""+
    f"""<p>{len(rows):,} candidatas · {len(cards)} vistas en {len(seen)} calles · <a href="inventario.csv">Inventario completo</a></p>
    Se muestra el frente más visible de cada edificio sin modelado específico identificado. La prioridad estima la exposición desde
    la calle según su tipo, la superficie del frente y la distancia al centro. La galería limita cada calle a dos vistas.
    <br><input type="search" placeholder="Filtrar vistas por calle o ID" aria-label="Buscar"><main>"""+''.join(cards)+
    """</main><script>document.querySelector('input').oninput=e=>{for(const a of document.querySelectorAll('article'))
    a.hidden=!a.textContent.toLowerCase().includes(e.target.value.toLowerCase())}</script></html>""",'utf8')
    print(len(cards),'fotos',len(seen),'calles',errors[:4])
    if not cards or errors:raise SystemExit(1)
if __name__=='__main__':main()
