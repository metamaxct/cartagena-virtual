"""Alzado de cada planta baja comercial: color arriba y, debajo, lo que sobresale. python alzados.py CARPETA"""
import sys,threading,functools,json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[2];sys.path.insert(0,str(R/'scripts'));import serve
class H(serve.Handler):
    def log_message(self,*x):pass
srv=serve.LocalServer(('127.0.0.1',0),functools.partial(H,directory=str(R)));threading.Thread(target=srv.serve_forever,daemon=True).start()
P=Path(sys.argv[1]);T=json.loads((P/'tramos.json').read_text());O=P/'fach';O.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True,args=['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':640,'height':360},service_workers='block');g.set_default_timeout(60000)
    g.on('pageerror',lambda e:print('ERROR',e,flush=True))
    g.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='commit');g.wait_for_function('!!window.__debug?.visits',timeout=120000)
    g.evaluate("document.querySelector('#departure').requestSubmit()");g.wait_for_timeout(2500)
    g.evaluate('''async()=>{const D=__debug,T=await import('/vendor/three.module.js');D.daylight.setHour(12.5);
      const scene=D.guide.group.parent,R=D.renderer;const fondo=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying float d;void main(){vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      vec4 v=modelViewMatrix*p;d=-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float d;void main(){float m=clamp(d,0.,4.)*8000.;gl_FragColor=vec4(floor(m/256.)/255.,floor(mod(m,256.))/255.,0.,1.);}`});
      window.__fach=(t)=>{const px=.05,W=Math.round(t.L/px),H=100,g=D.world.groundAt((t.a[0]+t.b[0])/2+t.n[0]*1.2,(t.a[1]+t.b[1])/2+t.n[1]*1.2);
        const c=new T.OrthographicCamera(-t.L/2,t.L/2,2.5,-2.5,.02,4),mx=(t.a[0]+t.b[0])/2,mz=(t.a[1]+t.b[1])/2;c.position.set(mx+t.n[0]*2,g+2.5,mz+t.n[1]*2);c.lookAt(mx,g+2.5,mz);c.updateMatrixWorld();c.layers.mask=D.camera.layers.mask;
        const off=[D.people.group,D.streetlife.group,D.cityLife?.group,D.life.group,D.guide.group,D.traffic.group,D.ambient?.group,D.visits.panel.letreros].filter(Boolean),was=off.map(o=>o.visible);off.forEach(o=>o.visible=false);
        const cv=document.createElement('canvas');cv.width=W;cv.height=H*2;const x=cv.getContext('2d');const bg=scene.background,fog=scene.fog;scene.fog=null;
        [null,fondo].forEach((m,k)=>{const rt=new T.WebGLRenderTarget(W,H,{colorSpace:k?T.NoColorSpace:T.SRGBColorSpace});scene.overrideMaterial=m;R.setRenderTarget(rt);R.clear();window.__limpio(scene,c);const d=new Uint8Array(W*H*4);R.readRenderTargetPixels(rt,0,0,W,H,d);const im=x.createImageData(W,H);for(let j=0;j<H;j++)im.data.set(d.subarray((H-1-j)*W*4,(H-j)*W*4),j*W*4);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;x.putImageData(im,0,k*H);rt.dispose();});
        scene.overrideMaterial=null;scene.fog=fog;R.setRenderTarget(null);off.forEach((o,i)=>o.visible=was[i]);return [g,cv.toDataURL()];};
      window.__limpio=R.render.bind(R);}''')
    celdas={}
    for i,t in enumerate(T):celdas.setdefault((round(t['a'][0]/90),round(t['a'][1]/90)),[]).append(i)
    info={}
    for k,l in celdas.items():
        g.evaluate("([x,z])=>Object.assign(__debug.car,{x,z,vx:0,vz:0,speed:0,level:undefined})",[T[l[0]]['a'][0]+T[l[0]]['n'][0]*2,T[l[0]]['a'][1]+T[l[0]]['n'][1]*2]);g.wait_for_timeout(1000)
        for n,(gy,u) in zip(l,g.evaluate("(l)=>l.map(t=>__fach(t))",[T[i] for i in l])):
            info[n]=gy;(O/f'{n}.png').write_bytes(base64.b64decode(u.split(',')[1]))
    (P/'suelo.json').write_text(json.dumps(info));print(len(T),len(celdas));b.close();srv.shutdown()
