"""Desde la raíz: python scripts/audit-city.py antes [--quick]. Requiere Playwright, Chrome y Pillow."""
import base64, json, math, sys, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat, ImageDraw

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def points(roads):
    # Una vista por celda con calzada, incluida la periferia ampliada.
    cells={}
    for road in roads:
        if road.get('t') or road['k'] not in ('motorway','trunk','service','primary','secondary','tertiary','residential','unclassified','living_street','pedestrian'): continue
        for a,b in zip(road['p'],road['p'][1:]):
            dx,dz=b[0]-a[0],b[1]-a[1]
            length=math.hypot(dx,dz)
            if length<8: continue
            n=math.ceil(length/110)
            for i in range(n):
                x,z=a[0]+dx*i/n,a[1]+dz*i/n
                # En una plaza el anillo puede ser la propia fachada.
                # Situar el ojo dentro del recinto, apartado del vértice.
                ring=road['p']
                if road['k']=='pedestrian' and ring[0]==ring[-1]:
                    cx,cz=(sum(t[j] for t in ring[:-1])/(len(ring)-1) for j in (0,1))
                    scale=min(.5,5/max(.01,math.hypot(cx-x,cz-z)))
                    x+=(cx-x)*scale
                    z+=(cz-z)*scale
                k=math.floor(x/240), math.floor(z/240)
                score=math.hypot(x-(k[0]+.5)*240,z-(k[1]+.5)*240)-min(length,40)
                if k not in cells or score<cells[k][0]:
                    cells[k]=(score,[x,z,dx/length,dz/length,road.get('n') or road['k']])
    return [cells[k][1] for k in sorted(cells)]

capture="""async ([x,z,dx,dz,name,hour])=>{
 const d=__debug,c=d.camera,y=d.world.groundAt(x,z),eye={x,y,z};
 d.daylight.setHour(hour);d.updateNight(.2);
 c.position.set(x,y+3.4,z); c.lookAt(x+dx*18,y+1.5,z+dz*18);
 if(d.geo){
   for(let i=0;i<60;i++){
     const next=d.geo.update(c.position,c.far);
     if(!next && !d.geo.pending.size)break;
     await (next||new Promise(resolve=>setTimeout(resolve,10)));
   }
 }
 d.updateDistricts?.();
 d.detailStream?.update(Infinity);
 for(const k of ['blocks','ground']) d.city.userData[k].update(c.position,c.far,Infinity);
 d.visual.update(.2,eye); d.renderer.render(d.scene,c);
 const image=d.renderer.domElement.toDataURL('image/jpeg',.87).split(',')[1];
 // Dos proyecciones casi idénticas con las animaciones congeladas.
 // Buscar cambios fuertes de color con un desplazamiento de solo 0,2 mm.
 let unstable=0;
 if(hour===13){
   const gl=d.renderer.getContext(), w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   const pixels=()=>{const v=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,v);return v;};
   const a=pixels();
   c.position.x+=.0002; d.renderer.render(d.scene,c); c.position.x-=.0002;
   const b=pixels();
   for(let j=0;j<a.length;j+=16)if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])>100)unstable++;
   unstable=unstable*4/(w*h);
 }
 return [d.renderer.info.render.triangles,image,unstable];
}"""
def main():
    label=next((v for v in sys.argv[1:] if v.isalnum()),'actual')
    folder=Path('raw/audit-city')/label
    folder.mkdir(exist_ok=True,parents=True)
    ThreadingHTTPServer.request_queue_size=128
    server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    errors=[]; rows=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--mute-audio'])
        page=browser.new_page(viewport={'width':640,'height':360},service_workers='block')
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' else None)
        page.add_init_script("localStorage.setItem('silencio','si')")
        page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='commit')
        page.wait_for_function('!!window.__debug',timeout=120000)
        roads=page.evaluate("()=>{__debug.visual.setQuality('medium');return __debug.world.data.roads.map(({k,p,t,n})=>({k,p,t,n}))}")
        geometry=page.evaluate("""async()=>{
          const {world:w,furniture}=__debug,{buildingSpan}=await import('./src/city.js');
          const floating=[], trees=[],inside=[];
          for(const b of w.data.buildings){
            if(b.gone||b.cave||b.passage||b.covered||!b.p?.length)continue;
            const {base}=buildingSpan(w,b);
            for(let i=0;i<b.p.length;i++){
              const [x,z]=b.p[i],[a,c]=b.p[(i+1)%b.p.length];
              const gap=base-w.heightAt((x+a)/2,(z+c)/2);
              if(gap>.08){floating.push([b.id,x,z,gap]);break;}
            }
          }
          for(const {x,z} of furniture.userData.trees){
            if(w.clearance?.distance(x,z)<0)trees.push([x,z]);
            if(w.buildingAt(x,z))inside.push([x,z]);
          }
          const roads=[],differentLevel=[],duplicates=[],lamps=[],seen=new Set();
          let segments=0;
          for(const road of w.data.roads){
            if(road.t||road.bike||road.bridge||road.b||road.span||['path','footway','steps','cycleway'].includes(road.k)||!road.p?.length)continue;
            for(let i=1;i<road.p.length;i++){
              const [x,z]=road.p[i-1],[u,v]=road.p[i],len=Math.hypot(u-x,v-z);
              segments++;
              if(len<2)continue;
              const a=w.groundAt(x,z),b=w.groundAt(u,v);
              const y=w.decks.own(road,x,z)??w.heightAt(x,z),h=w.decks.own(road,u,v)??w.heightAt(u,v);
              const row=[road.n,x,z,u,v,y,h,road.k,!!road.e];
              if(Math.abs(h-y)>Math.max(3,len*.35))roads.push(row);
              else if(Math.abs(b-a)>Math.max(3,len*.35))differentLevel.push(row);
            }
          }
          for(const {x,z} of furniture.userData.lamps){
            if(w.buildingAt(x,z)||w.clearance?.distance(x,z)<0)lamps.push([x,z]);
          }
          for(const b of w.data.buildings){
            if(b.gone||b.p?.length<3)continue;
            const key=b.p.map(p=>p.join(',')).sort().join(';');
            if(seen.has(key))duplicates.push([b.id,...b.p[0]]);
            seen.add(key);
          }
          return {floating,trees,inside,treeCount:furniture.userData.trees.length,segments,roads,differentLevel,lamps,duplicates};
        }""")
        (folder/'geometry.json').write_text(json.dumps(geometry),'utf8')
        sites=points(roads)
        if '--quick' in sys.argv: sites=sites[::max(1,len(sites)//12)]
        print(len(sites),'posiciones',flush=True)
        for i,site in enumerate(sites):
            if i%24==0: sheet=Image.new('RGB',(960,6*154))
            for hour in (13,22):
                triangles,data,unstable=page.evaluate(capture,site+[hour])
                name=f'{i:04}-{hour}.jpg'
                path=folder/name
                path.write_bytes(base64.b64decode(data))
                with Image.open(path) as im:
                    gray=im.convert('L')
                    stats=ImageStat.Stat(gray)
                    flag=unstable>.003 or triangles==0 or stats.stddev[0]<5 or stats.mean[0]<5 or stats.mean[0]>248
                    rows.append(dict(file=name,location=site,hour=hour,triangles=triangles,
                                     unstable=unstable,brightness=round(stats.mean[0],1),review=flag))
                    if hour==13:
                        x,y=(i%4)*240,((i%24)//4)*154
                        sheet.paste(im.resize((240,135)),(x,y))
                        ImageDraw.Draw(sheet).text((x+3,y+136),str(i)+' '+site[-1][:29],fill='white')
            if i%24==23 or i==len(sites)-1:
                sheet.save(folder/f'panel-{i//24}.jpg',quality=90)
                (folder/'report.json').write_text(json.dumps(dict(errors=errors,views=rows),ensure_ascii=False,indent=1),'utf8')
                print(len(rows),'vistas',flush=True)
        browser.close()
    server.shutdown()
    print('Revisar:',[r['file'] for r in rows if r['review']],errors[:3])
    if errors or not rows or any(r['review'] for r in rows):sys.exit(1)
if __name__=='__main__':main()
