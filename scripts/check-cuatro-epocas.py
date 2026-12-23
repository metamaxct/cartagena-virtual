#!/usr/bin/env python3
"""Comprueba maquetas-bahia.html en Chromium y guarda capturas de escritorio y móvil."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "raw" / "epocas"
ERAS = ("punica", "romana", "medieval", "1899")


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *_):
        pass


def check(page, label):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" and "favicon" not in message.text.lower() else None)
    page.goto(URL.removesuffix('maquetas-bahia.html'), wait_until='domcontentloaded')
    link = page.locator('#portal .portal-grid #four-cities')
    link.wait_for(state='visible', timeout=90000)
    assert page.locator('#portal .portal-grid > *').count() == 6
    assert link.evaluate('el => el.href') == URL
    assert page.locator('#portal').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    page.screenshot(path=str(OUT / f'{label}-inicio.jpg'))
    link.click()
    page.wait_for_url(URL + '#romana', timeout=30000)
    page.wait_for_selector("canvas")
    page.wait_for_timeout(500)
    titles = {"punica": "Qart Hadasht", "romana": "Carthago Nova", "medieval": "Medina", "1899": "Calle Mayor"}
    for era in ERAS:
        page.goto(URL + "#" + era, wait_until="networkidle")
        page.wait_for_function("era => document.body.dataset.era === era", arg=era)
        assert titles[era] in page.locator("h1").inner_text(), f"{label} #{era}: título inesperado"
        assert page.locator("#source").get_attribute("href"), f"{label} #{era}: fuente sin enlace"
        assert page.locator(f'button[data-era="{era}"]').get_attribute("aria-pressed") == "true"
        page.wait_for_function("() => { const c = document.querySelector('canvas'); return c && c.width > 0 && c.height > 0 }")
        page.wait_for_timeout(250)
    for era in ERAS:
        page.locator(f'button[data-era="{era}"]').click()
        page.wait_for_function("era => document.body.dataset.era === era", arg=era)
        page.locator('#reset').click()
        page.wait_for_timeout(200)
        page.screenshot(path=str(OUT / f"{label}-{era}.png"))
        page.locator('#detail').click()
        page.screenshot(path=str(OUT / f"{label}-{era}-detail.png"))
        page.locator('#reset').click()
        page.locator('#bay').click()
        page.screenshot(path=str(OUT / f'{label}-{era}-costa.png'))
        title=page.locator('h1').inner_text()
        page.locator('#sector').click()
        page.wait_for_timeout(200)
        page.screenshot(path=str(OUT / f'{label}-{era}-sector.png'))
        if era != '1899':
            assert page.locator('h1').inner_text()!=title
        page.locator('#sector').click()
        assert page.locator('h1').inner_text()==title
        if era == 'medieval':
            page.locator('#reset').click()
            page.locator('#walls').click()
            assert 'Gomera' in page.locator('h1').inner_text()
            page.screenshot(path=str(OUT / f'{label}-gomera.png'))
            page.locator('#walls').click()
    page.locator('#bay').click()
    page.locator('#shore').click()
    assert page.locator('#shore').get_attribute('aria-pressed') == 'false'
    page.wait_for_function("document.querySelector('#status').textContent.includes('Litoral actual')")
    page.screenshot(path=str(OUT / f'{label}-actual.png'))
    page.locator('#shore').click()
    page.locator('#reset').click()
    page.locator('button[data-era="romana"]').click()
    page.locator('button[data-era="medieval"]').click()
    page.locator('button[data-era="1899"]').click()
    page.locator('button[data-era="punica"]').click()
    page.locator('button[data-era="romana"]').click()
    page.wait_for_function("() => document.body.dataset.era === 'romana' && document.querySelector('canvas').width > 0")
    page.locator('#north').click()
    page.locator('#compare').click()
    page.wait_for_function("document.querySelector('#metric').textContent.includes('Ancho')")
    metric = page.locator('#metric').inner_text()
    page.locator('button[data-era="medieval"]').click()
    page.wait_for_timeout(200)
    assert page.locator('#metric').inner_text() == metric
    page.screenshot(path=str(OUT / f"{label}-plano.png"))
    page.locator('#bay').click()
    assert not errors, f"{label}: errores JS: {errors}"
    assert page.locator("canvas:visible").count() == 1, f"{label}: debe haber un canvas visible"
    assert page.locator("body").evaluate("e => e.scrollWidth <= innerWidth"), f"{label}: overflow horizontal"
    page.screenshot(path=str(OUT / f"{label}.png"), full_page=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    Thread(target=server.serve_forever, daemon=True).start()
    URL = f"http://127.0.0.1:{server.server_port}/maquetas-bahia.html"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome",headless=True, args=["--mute-audio"])
            check(browser.new_page(viewport={"width": 1440, "height": 900}), "desktop")
            check(browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True), "movil")
            browser.close()
    finally:
        server.shutdown()
    print(f"Capturas guardadas en {OUT}")
