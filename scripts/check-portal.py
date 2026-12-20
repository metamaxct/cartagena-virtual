"""Comprobación local de la portada y las experiencias. Ejecutar desde la raíz."""
from pathlib import Path
Path("raw").mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
ThreadingHTTPServer.request_queue_size=128
s=ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=s.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%s.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--mute-audio'])
 p=b.new_page(viewport={'width':1366,'height':768})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.on('console',lambda m:print('CONSOLE',m.text[:200],flush=True) if m.type=='error' else None)
 p.goto(url+'gps.html')
 p.evaluate('navigator.serviceWorker.ready')
 p.goto(url+'?leyenda=dona-sol',wait_until='domcontentloaded',timeout=90000)
 p.wait_for_selector('#welcome[open]',timeout=65000)
 print('welcome',p.locator('#open-target').inner_text(),flush=True)
 p.screenshot(path='raw/welcome4.jpg')
 p.set_viewport_size({'width':390,'height':844})
 p.screenshot(path='raw/mobile4.jpg')
 for button,dialog in [('share','.portal-dialog'),('epocas','.history-hub'),('album','#travel-album'),('aventuras','.history-hub'),('guias','.history-hub')]:
  p.click('#portal [data-hub='+button+']');p.wait_for_selector(dialog+'[open]')
  p.wait_for_timeout(350);print(button,p.locator(dialog+'[open]').inner_text()[:70],flush=True)
  if button=='share':p.locator(dialog+' canvas').screenshot(path='raw/qr4.png')
  if button=='aventuras':
   p.locator('.hh-stage input').first.check()
   p.get_by_text('Comprobar respuesta',exact=True).first.click()
   p.get_by_text('Completar etapa',exact=True).first.click()
   print('avance',p.evaluate("localStorage.getItem('cartagena-history-quests-v2')"),flush=True)
  p.keyboard.press('Escape')
 for button,dialog in [('#docs4','#visits'),('#open-target','#room'),('#intro-flight','.flight-controls')]:
  p.click(button);p.wait_for_selector(dialog+'[open]');p.wait_for_timeout(450)
  if button=='#docs4':
   p.get_by_text('Guardar multimedia en este dispositivo',exact=True).first.click()
   p.wait_for_selector('button:has-text("Multimedia guardada")')
   assert p.evaluate("caches.open('cv-films-v1').then(c=>c.keys()).then(k=>k.length)")>=20
   assert p.evaluate("""async () => {
    const {voiceFile} = await import('./src/voice-file.js');
    const audio = voiceFile('cronicas/punica1-es.mp3');
    if (!await caches.match(audio,{cacheName:'cv-films-v1'})) return false;
    return (await fetch(audio,{headers:{Range:'bytes=0-31'}})).status === 206;
   }""")
  print(button,'ok',flush=True)
  p.keyboard.press('Escape');p.wait_for_timeout(350)
 p.click('#portal [data-hub=epocas]')
 p.get_by_text('Abrir historia',exact=True).nth(1).click()
 p.wait_for_selector('#room[open]')
 p.keyboard.press('Escape')
 p.wait_for_timeout(300)
 p.click('#prepare');p.click('#play');p.wait_for_timeout(1300)
 print('frames',p.evaluate('window.__debug.frames()'),flush=True)
 assert p.evaluate('window.__debug.frames()')>0
 assert not errors,errors[:10]
 b.close()
s.shutdown()
