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
        if road.get('t') or road['k'] not in ('primary','secondary','tertiary','residential','unclassified','living_street','pedestrian'): continue
        for a,b in zip(road['p'],road['p'][1:]):
            dx,dz=b[0]-a[0],b[1]-a[1]
            length=math.hypot(dx,dz)
            if length<8: continue
            n=math.ceil(length/110)
            for i in range(n):
                x,z=a[0]+dx*i/n,a[1]+dz*i/n
                k=math.floor(x/240), math.floor(z/240)
                score=math.hypot(x-(k[0]+.5)*240,z-(k[1]+.5)*240)-min(length,40)
                if k not in cells or score<cells[k][0]:
                    cells[k]=(score,[x,z,dx/length,dz/length,road.get('n') or road['k']])
    return [cells[k][1] for k in sorted(cells)]

capture="""([x,z,dx,dz,name,hour])=>{
 const d=__debug,c=d.camera,y=d.world.heightAt(x,z),eye={x,y,z};
 d.daylight.setHour(hour);d.updateNight(.2);
 c.position.set(x,y+3.4,z); c.lookAt(x+dx*18,y+1.5,z+dz*18);
 for(const k of ['blocks','ground']) d.city.userData[k].update(c.position,c.far,Infinity);
 d.visual.update(.2,eye); d.renderer.render(d.scene,c);
 return [d.renderer.info.render.triangles,d.renderer.domElement.toDataURL('image/jpeg',.9).split(',')[1]];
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
        sites=points(roads)
        if '--quick' in sys.argv: sites=sites[::max(1,len(sites)//12)]
        print(len(sites),'posiciones',flush=True)
        for i,site in enumerate(sites):
            if i%24==0: sheet=Image.new('RGB',(960,6*154))
            for hour in (13,22):
                triangles,data=page.evaluate(capture,site+[hour])
                name=f'{i:04}-{hour}.jpg'
                path=folder/name
                path.write_bytes(base64.b64decode(data))
                with Image.open(path) as im:
                    gray=im.convert('L')
                    stats=ImageStat.Stat(gray)
                    flag=triangles==0 or stats.stddev[0]<5 or stats.mean[0]<5 or stats.mean[0]>248
                    rows.append(dict(file=name,location=site,hour=hour,triangles=triangles,
                                     brightness=round(stats.mean[0],1),review=flag))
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
