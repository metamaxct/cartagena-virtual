"""Vuelo reproducible en Chrome. Requiere Playwright para Python y Chrome instalado."""
import argparse
import base64
import functools
import json
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright
import serve

# El recorrido usa la cámara de dron sin depender del refresco de la pantalla.
FLIGHT = """async ([quality, frames, photos, suite, verify, estate])=>{
 const d=window.__debug, {camera:c, renderer:r, scene:s, car, city, visual:v}=d;
 const gl=r.getContext(), sync=new Uint8Array(4), results=[];
 const route=suite ? [
 ['Calle Mayor',-90,16,9,-.41,-.91],['Plaza de España',-570,-640,24,1,0],
 ['Puerto',37,364,45,-.5,-.87],['Cala Cortina',800,1990,69,.75,.66],
 ['Dron 300 km/h',-180,1100,140,0,-1],['Noche',-65,240,9,0,-1],
 ['Lluvia',300,715,112,-.53,-.85],['Ruta turística',d.world.data.start.x,d.world.data.start.z,6,0,-1]
 ] : [
 ['Puerto',-65,240,9,0,-1],['Centro',-170,-20,15,0,-1],
 ['Plaza de España',-570,-640,24,1,0],['Alameda',-640,-950,40,0,-1],
 ['Peral',-420,-1790,90,1,0],['Ensanche',100,-1080,45,1,0],
 ['Estación',820,-500,52,-1,0],['Cabezo Beaza',2000,-1250,120,-1,0],
 ...(estate?[['Polígono',2450,-2310,96,0,-1],['Parque Mediterráneo',3090,-2640,125,0,-1]]:[]),
 ['Santa Lucía',900,270,55,-1,0],['Cala Cortina',920,1970,95,-1,0],
 ['Dársenas',-180,1100,140,0,-1],['Arsenal',-840,180,90,1,0],
 ['Panorámica',0,400,260,0,-1]
 ];
 const tick=()=>new Promise(res=>requestAnimationFrame(res));
 v.setQuality(quality);
 const wait=performance.now();
 while(d.visibility?.pending && performance.now()-wait<12000) await tick();
 for(const [name,x,z,y,dx,dz] of route){
   let triangles=0, calls=0, times=[], hash='';
   Object.assign(car,{x,z,speed:0});
   const tour=name==='Ruta turística', warm=suite?36:16;
   if(suite){
     d.daylight.setHour(name==='Noche'?23:12);
     v.setWeather(name==='Lluvia'?'rain':'clear');
     if(tour&&!d.auto.start(car))throw Error('Ruta no disponible');
   }
   for(let i=-warm;i<frames;i++){
     if(i===0)await tick();
     const t=performance.now(),dt=1/60;
     d.update(dt); d.updateNight(dt); v.update(dt,car);
     if(!tour){
       const f=name==='Dron 300 km/h'?i*dt*300/3.6:(i/frames)*24;
       c.position.set(x+dx*f,y,z+dz*f);
       c.lookAt(x+dx*(f+110)+dz*f,y*.3,z+dz*(f+110)-dx*f);
     }
     if(i===-warm && d.geo){
       for(let j=0;j<60;j++){
         const next=d.geo.update(c.position,c.far);
         if(!next && !d.geo.pending.size)break;
         await (next||new Promise(resolve=>setTimeout(resolve,10)));
       }
       d.detailStream?.update(Infinity);
     }
     d.updateDistricts?.();
     city.userData.blocks.update(c.position,c.far,i===-warm?Infinity:1);
     city.userData.ground.update(c.position,c.far,Infinity,c.far<=800?3:6,450);
     v.updateShadows?.(dt);
     if(v.render)v.render();else r.render(s,c);
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
     if(i<0)continue;
     times.push(performance.now()-t);
     triangles+=r.info.render.triangles; calls+=r.info.render.calls;
     if(i===0&&photos){
       const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*h*4);
       gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);
       hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',p))).slice(0,10).join('-');
       if(window.savePhoto)await window.savePhoto(results.length,r.domElement.toDataURL());
       if(verify&&d.visibility){
         const hooks=[];
         s.traverse(o=>{if(o.cityState){hooks.push([o,o.onBeforeRender]);o.onBeforeRender=()=>{};}});
         if(v.render)v.render();else r.render(s,c);
         const q=new Uint8Array(p.length);
         gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,q);
         for(const [o,fn] of hooks)o.onBeforeRender=fn;
         for(let j=0;j<p.length;j++)if(p[j]!==q[j])throw Error('Diferencia de recorte en '+name+' canal '+j);
       }
     }
   }
   if(tour)d.auto.stop();
   const memory={...r.info.memory,heap:performance.memory?.usedJSHeapSize};
   const slow=times.slice().sort((a,b)=>b-a).slice(0,Math.ceil(frames*.01));
   results.push({name,x,z,memory,fps:1000*frames/times.reduce((a,b)=>a+b),low1:1000*slow.length/slow.reduce((a,b)=>a+b),triangles:Math.round(triangles/frames),calls:Math.round(calls/frames),hash,times});
   await tick();
 }
 return results;
}"""

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=serve.ROOT)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--frames',type=int,default=48)
    parser.add_argument('--photos',action='store_true')
    parser.add_argument('--live-frames',type=int,default=240,help='Intervalos de conducción para medir con --live')
    parser.add_argument('--soak',type=int,default=0,help='Segundos de recorrido automático por perfil con --live')
    parser.add_argument('--geometry',action='store_true',help='Medir los búferes de la ciudad tras cambiar de zona en el perfil móvil')
    parser.add_argument('--live',action='store_true',help='Medir también la partida con refresco del navegador')
    parser.add_argument('--images',type=Path)
    parser.add_argument('--suite',action='store_true',help='Ocho escenarios, con lluvia, noche y recorrido turístico')
    parser.add_argument('--estate',action='store_true',help='Añadir la zona comercial y el polígono al vuelo normal')
    parser.add_argument('--max',action='store_true',help='Añadir la calidad máxima en ordenador')
    parser.add_argument('--compare',type=Path,help='Comparar FPS y fotogramas con el JSON de referencia generado con --images')
    args=parser.parse_args()
    reference=json.loads(args.compare.read_text(encoding='utf8')) if args.compare else None
    if args.soak<0 or (args.soak and not args.live): parser.error('--soak necesita --live y segundos positivos')
    if args.live_frames<1: parser.error('live-frames debe ser positivo')
    if args.frames<1: parser.error('frames debe ser positivo')
    class Handler(serve.Handler):
        def log_message(self,*a):
            pass
        def translate_path(self,path):
            p=Path(super().translate_path(path))
            if p==serve.ROOT:
                p=p/'index.html'
            if p.parent==serve.ROOT/'data'/'geo68' or p.parent==serve.ROOT/'assets'/'models' or p.parent==serve.ROOT/'src' or p.parent==serve.ROOT/'vendor' or p==serve.ROOT/'index.html':
                alt=args.root/p.relative_to(serve.ROOT)
                if alt.is_file():
                    return str(alt)
            return str(p)
    class Server(serve.LocalServer):
        request_queue_size=128
    with Server(('127.0.0.1',0),functools.partial(Handler,directory=str(serve.ROOT))) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',headless=True,args=['--mute-audio'])
        data={}
        for quality in (['medium','max','low'] if args.max else ['medium','low']):
            mob=quality=='low'
            p=b.new_page(viewport={'width':390,'height':780} if mob else {'width':1200,'height':720},has_touch=mob,is_mobile=mob)
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            # Los UUID de mallas temporales no deben cambiar las rutas de los peatones.
            def isolate_ids(route):
                response=route.fetch()
                source=response.text().replace('Math.random() * 0xffffffff','window.idRandom() * 0xffffffff')
                route.fulfill(response=response,body=source)
            p.route('**/vendor/three.module.js',isolate_ids)
            p.add_init_script("let idSeed=173;window.idRandom=()=> (idSeed=idSeed*16807%2147483647)/2147483647")
            p.add_init_script("localStorage.setItem('silencio','si');let seed=47;Math.random=()=> (seed=seed*16807%2147483647)/2147483647")
            import time
            start=time.perf_counter()
            p.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='commit')
            p.wait_for_function('!!window.__debug',timeout=120000)
            profile='mobile' if mob else 'max' if quality=='max' else 'desktop'
            ready=round(1000*(time.perf_counter()-start))
            if args.images:
                args.images.mkdir(parents=True,exist_ok=True)
                def save_photo(i,url):
                    (args.images/f'{profile}-{i}.png').write_bytes(base64.b64decode(url.split(',',1)[1]))
                p.expose_function('savePhoto',save_photo)
            rows=p.evaluate(FLIGHT,[quality,args.frames,args.photos or bool(args.images) or bool(reference),args.suite,args.photos,args.estate])
            if errors:
                raise RuntimeError(errors)
            times=sorted(t for row in rows for t in row['times'])
            data[profile]=rows
            print(profile,'FPS',round(1000*len(times)/sum(times),2),'p95 ms',round(times[int(.95*len(times))],2),
                  'triangles',sum(r['triangles'] for r in rows)//len(rows),flush=True)
            tail=times[-((len(times)+99)//100):]
            data[profile+'Summary']={'readyMs':ready,'fps':1000*len(times)/sum(times),'low1':1000*len(tail)/sum(tail)}
            print(profile,data[profile+'Summary'],flush=True)
            args.out.write_text(json.dumps(data),encoding='utf8')
            if reference:
                baseline=reference[profile]
                if [(r['name'],len(r['times'])) for r in rows] != [(r['name'],len(r['times'])) for r in baseline]:
                    raise ValueError('Usa el mismo recorrido y número de fotogramas en ambas pruebas')
                changed=[r['name'] for r,b in zip(rows,baseline) if r['hash']!=b['hash'] or not b['hash']]
                delta=data[profile+'Summary']['fps']/reference[profile+'Summary']['fps']-1
                print(profile,'variación FPS',format(delta,'+.1%'),'capturas distintas',changed,flush=True)
                if changed:
                    raise RuntimeError('Revisar capturas antes de aceptar la optimización')
            if args.live:
                p.reload(wait_until='commit')
                p.wait_for_function('!!window.__debug',timeout=120000)
                p.evaluate("""quality=>{
                  document.querySelector('#start-quality').value=quality;
                  document.querySelector('#play').click();
                }""",quality)
                p.keyboard.down('ArrowUp')
                p.wait_for_function('__debug.frames()>80',timeout=30000)
                live=p.evaluate("""async n=>{
                  const ts=[],{renderer,car}=__debug,start=[car.x,car.z];
                  for(let i=0;i<=n;i++)ts.push(await new Promise(resolve=>requestAnimationFrame(resolve)));
                  const dt=ts.slice(1).map((t,i)=>t-ts[i]).sort((a,b)=>a-b);
                  return {fps:1000*n/(ts[n]-ts[0]), p95:dt[Math.floor(.95*n)], distance:Math.hypot(car.x-start[0],car.z-start[1])};
                }""",args.live_frames)
                p.keyboard.up('ArrowUp')
                print('live',profile,live,flush=True)
                data[profile+'Live']=live
                if args.soak:
                    stats=p.evaluate('''async seconds=>{
                      const d=__debug, car=d.car;
                      if(!d.auto.start(car))throw Error('Ruta automática no disponible');
                      const samples=[],start=performance.now();
                      let last=start,t0=start,n=0,dist=0,x=car.x,z=car.z,worst=0;
                      while(last-start<seconds*1000){
                        await new Promise(resolve=>requestAnimationFrame(resolve));
                        const now=performance.now();
                        worst=Math.max(worst,now-last); last=now; n++;
                        dist+=Math.hypot(car.x-x,car.z-z);x=car.x;z=car.z;
                        if(now-t0>=10000||now-start>=seconds*1000){
                          samples.push({seconds:(now-start)/1000,frames:n,fps:1000*n/(now-t0),worst,dist,
                            heap:performance.memory?.usedJSHeapSize,...d.renderer.info.memory});
                          t0=now; n=0;worst=0;
                        }
                      }
                      d.auto.stop();
                      if(!Number.isFinite(dist)||dist<1||d.renderer.getContext().isContextLost())throw Error('Ruta interrumpida');
                      return samples;
                    }''',args.soak)
                    data[profile+'Soak']=stats
                    print('soak',profile,stats[-1],flush=True)
                if p.locator('#performance-panel').count():
                    p.keyboard.press('F3')
                    p.wait_for_function("document.querySelector('#performance-panel').textContent.includes('FPS ')",timeout=6000)
                    print(p.locator('#performance-panel').inner_text(),flush=True)
                    p.keyboard.press('F3')
                    assert not p.locator('#performance-panel').is_visible()
                if errors:
                    raise RuntimeError(errors)
            if args.geometry and mob:
                # Aislar el recorrido de las cargas del vuelo anterior y contar
                # cada búfer una vez, aunque varias mallas lo compartan.
                p.reload(wait_until='commit')
                p.wait_for_function('!!window.__debug',timeout=120000)
                data[profile+"Geometry"]=p.evaluate('''()=>{
                  const d=__debug;d.visual.setQuality('low');
                  const {blocks,ground}=d.city.userData;
                  return [[-100,246],[100,-1780],[1450,4400],[6730,-1100],[-100,246]].map(([x,z])=>{
                    const pos={x,z};
                    for(const layer of [blocks,ground])layer.update(pos,d.camera.far,Infinity);
                    const arrays=new Set();
                    d.city.traverse(mesh=>{
                      if(!mesh.geometry)return;
                      for(const attr of [...Object.values(mesh.geometry.attributes),mesh.geometry.index,mesh.instanceMatrix])
                        if(attr?.array)arrays.add(attr.array.buffer);
                    });
                    return {x,z,blocks:blocks.resident,ground:ground.resident,mib:[...arrays].reduce((n,a)=>n+a.byteLength,0)/1048576};
                  });
                }''')
                if errors:
                    raise RuntimeError(errors)
            args.out.write_text(json.dumps(data),encoding='utf8')
            p.close()
        b.close()
        server.shutdown()

if __name__=='__main__':
    main()
