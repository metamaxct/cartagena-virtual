"""Ejecutar desde la raíz con Chrome y Playwright. No modifica la ciudad."""
import csv
import json
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def instrument(route):
    # Registrar también los edificios singulares, que montan sus propios obstáculos.
    response = route.fetch()
    signature = "function addObstacle(x, z, r) {"
    code = response.text()
    assert signature in code
    route.fulfill(response=response, body=code.replace(signature, signature + """
    const caller=new Error().stack.split('\\n')[2].split('/src/').pop().split(':')[0];
    (window.audit??=[]).push([caller,x,z,r]);"""))


def audit(page, url, out):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('silencio','si')")
    page.route("**/src/world.js", instrument)
    page.goto(url, wait_until='commit')
    page.wait_for_function('!!window.__debug', timeout=150000)
    stats = page.evaluate("""async()=>{
      const {world:w,traffic,guide}=__debug;
      const {isTrafficStreet,halfLane}=await import('./src/street-plan.js');
      const {segmentDistance}=await import('./src/world.js');
      const all=window.audit.concat(traffic.signals.map(c=>['traffic.js',c.poleX,c.poleZ,.2]));
      const hits=[];
      for(const [name,x,z,r] of all){
        let gap=Infinity,street;
        for(const {a,b,road} of w.roadSegments(x,z)){
          if(road.span||!isTrafficStreet(road))continue;
          const d=segmentDistance(x,z,a,b).d-halfLane(road);
          if(d<gap){gap=d;street=road;}
        }
        // Un círculo de colisión puede ser mayor que el modelo, sobre todo en edificios.
        if(gap<Math.min(1,r))hits.push([name,x,z,r,gap,street.n??'',street.k]);
      }
      const {x,z}=w.data.start;
      const nearby=guide.places.map(p=>[p.name,Math.hypot(p.x-x,p.z-z)]).sort((a,b)=>a[1]-b[1]);
      return {total:all.length,poles:traffic.signals.length,start:w.data.start,nearby:nearby.slice(0,4),
        report:w.clearance.report,hits:hits.sort((a,b)=>a[4]-b[4])};
    }""")
    with (out / 'revision.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['Módulo', 'X', 'Z', 'Radio', 'Distancia al borde', 'Calle', 'Tipo'])
        writer.writerows(stats['hits'])
    (out / 'auditoria.json').write_text(json.dumps(stats, ensure_ascii=False), encoding='utf8')
    results = page.evaluate(Path('scripts/audit-roads.js').read_text('utf8'))
    (out / 'grade.json').write_text(json.dumps(results, ensure_ascii=False), encoding='utf8')
    traffic = results['traffic']
    assert not (traffic['invalidSignals'] or traffic['reverseSignals'] or traffic['reverseRing']), traffic
    page.locator('#prepare').click()
    page.locator('#play').click(timeout=60000)
    page.wait_for_function('__debug.frames()>60', timeout=60000)
    page.wait_for_timeout(1600)
    print(stats['total'], stats['poles'], len(stats['hits']), stats['nearby'])
    state = page.evaluate("""[__debug.car.x,__debug.car.z,__debug.guide.active?.id,
        __debug.renderer.getContext().getError(), Math.min(...__debug.guide.places.map(p=>
          Math.hypot(__debug.car.x-p.x,__debug.car.z-p.z)))]""")
    print(state)
    page.screenshot(path=str(out / 'salida.jpg'))
    assert not errors, errors
    assert state[2] is None and state[3] == 0 and state[4] > 14, state
    assert stats['nearby'][0][1] > 14
    critical = {'traffic.js','street-objects.js','furniture.js','markings.js','mobiliario.js'}
    assert not [item for item in stats['hits'] if item[0] in critical]


if __name__ == '__main__':
    folder = Path(sys.argv[1] if len(sys.argv)>1 else 'raw/obstaculos')
    folder.mkdir(parents=True, exist_ok=True)
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio'])
        try:
            audit(browser.new_page(viewport={'width':1100,'height':650},service_workers='block'),
                  f'http://127.0.0.1:{server.server_port}/', folder)
        finally:
            browser.close()
            server.shutdown()
