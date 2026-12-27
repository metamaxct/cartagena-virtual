"""Comparar dos versiones del motor con los mismos datos, Chrome y GPU.
python scripts/paired-urban.py ruta/a/copia/anterior salida.json
La copia contiene src e index.html. Recursos y mapa se leen del proyecto activo.
"""
from pathlib import Path
import functools, json, statistics, sys, threading
from playwright.sync_api import sync_playwright
import serve

# El bucle síncrono aísla los frames del límite de refresco. La ruta alterna
# primera y segunda página para repartir cambios de carga de la máquina.
RUN="""([x,z,dx,dz,hour,frames,verify])=>{
 const d=__debug,{camera:c,visual:v,renderer:r,scene:s,city,car}=d;
 const gl=r.getContext(),pixel=new Uint8Array(4),times=[];
 d.daylight.setHour(hour);
 Object.assign(car,{x,z,speed:0});
 let hidden=0,tri=0;
 for(let i=-22;i<frames;i++){
   const start=performance.now(),dt=1/60;
   d.update(dt);
   const shift=i*.12;
   c.position.set(x+shift*dx,d.world.heightAt(x,z)+3.6,z+shift*dz);
   c.lookAt(c.position.x+dx*35,c.position.y-1,c.position.z+dz*35);
   d.updateNight(dt);v.update(dt,car);
   city.userData.blocks.update(c.position,c.far,i===-22?Infinity:1);
   city.userData.ground.update(c.position,c.far,Infinity,6,450);
   v.updateShadows(dt);r.render(s,c);
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   if(i>=0){times.push(performance.now()-start);hidden+=d.visibility.stats.occluded;tri+=r.info.render.triangles}
 }
 if(verify){
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   const pixels=()=>{const p=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);return p};
   const a=pixels(),hooks=[],bounds=[];
   s.traverse(o=>{
     if(o.cityState){hooks.push([o,o.onBeforeRender]);o.onBeforeRender=()=>{}}
     if(o.cityBounds && o.parent===city){bounds.push([o,o.cityBounds]);o.cityBounds=null}
   });
   r.render(s,c);
   const b=pixels();
   for(const [o,fn] of hooks)o.onBeforeRender=fn;
   for(const [o,box] of bounds)o.cityBounds=box;
   if(a.some((x,i)=>x!==b[i]))throw Error('Recorte alteró la imagen en '+x+','+z);
 }
 return {times,hidden:hidden/frames,tri:tri/frames};
}"""
MEM="""()=>{
 const buffers=new Set();
 __debug.scene.traverse(o=>{
    if(!o.geometry)return;
    for(const a of [...Object.values(o.geometry.attributes),o.geometry.index,o.instanceMatrix,o.instanceColor]){
      if(a?.array)buffers.add(a.array.buffer);
    }
 });
 let bytes=0;
 for(const b of buffers)bytes+=b.byteLength;
 return bytes/1048576;
}"""
sites=[(-90,16,-.41,-.91,13),(-570,-640,1,0,13),(-65,240,0,-1,22),
       (121,-368,0,1,13),(820,-500,-1,0,13),(900,270,-1,0,16)]
def main():
    old=Path(sys.argv[1]).resolve()
    assert (old/'src/main.js').exists()
    dest=Path(sys.argv[2])
    class Handler(serve.Handler):
        def log_message(self,*a): pass
    class Previous(Handler):
        def translate_path(self,path):
            p=Path(super().translate_path(path))
            if p==serve.ROOT:p=p/'index.html'
            if p.parent==serve.ROOT/'src' or p==serve.ROOT/'index.html':
                alt=old/p.relative_to(serve.ROOT)
                if alt.is_file():return str(alt)
            return str(p)
    class Server(serve.LocalServer):
        request_queue_size=128
    servers=[]
    for cls in (Previous,Handler):
        server=Server(('127.0.0.1',0),functools.partial(cls,directory=str(serve.ROOT)))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        servers.append(server)
    results={}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--mute-audio'])
        for mobile in (False,True):
            pages=[];errors=[]
            profile='mobile' if mobile else 'desktop'
            versions=results[profile]=[dict(rows=[]),dict(rows=[])]
            for server in servers:
                page=browser.new_page(viewport=dict(width=390,height=780) if mobile else dict(width=1200,height=720),
                                      is_mobile=mobile,has_touch=mobile,service_workers='block')
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
                page.add_init_script("localStorage.setItem('silencio','si');let seed=47;Math.random=()=> (seed=seed*16807%2147483647)/2147483647")
                page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='commit')
                page.wait_for_function('!!window.__debug',timeout=120000)
                page.evaluate('q=>__debug.visual.setQuality(q)','low' if mobile else 'medium')
                pages.append(page)
            for page in pages:
                page.bring_to_front()
                page.wait_for_function('!__debug.visibility.pending',timeout=60000)
                page.evaluate(RUN,[*sites[0],6,False])
            for repeat in range(2):
                for i,site in enumerate(sites):
                    for j in ([1,0] if (i+repeat)%2 else [0,1]):
                        p=pages[j]
                        p.bring_to_front()
                        versions[j]['rows'].append(p.evaluate(RUN,[*site,48,j==1 and repeat==0]))
                    if errors:raise RuntimeError(errors)
            for j,p in enumerate(pages):
                obj=versions[j]
                obj['geometryMiB']=p.evaluate(MEM)
                cdp=p.context.new_cdp_session(p)
                cdp.send('HeapProfiler.collectGarbage')
                obj['memory']=cdp.send('Runtime.getHeapUsage')
                times=[t for row in obj['rows'] for t in row['times']]
                obj.update(fps=1000/statistics.mean(times),medianMs=statistics.median(times),
                           p95Ms=sorted(times)[int(.95*len(times))],
                           occluded=statistics.mean(r['hidden'] for r in obj['rows']))
                print(profile,j,{k:v for k,v in obj.items() if k!='rows'},flush=True)
                p.context.close()
            dest.write_text(json.dumps(results),encoding='utf8')
        browser.close()
    for server in servers:server.shutdown()
if __name__=='__main__':main()
