"""Pone el título de la serie sobre los fondos hechos con Gemini: maquetas/fondos-gemini/<maqueta>.jpg -> maquetas/NN-<maqueta>/miniatura.jpg (1280×720).
Uso: python scripts/videos-miniaturas.py [maqueta…]"""
import json, subprocess as sp, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
RAIZ = Path(__file__).resolve().parents[1]; W, H = 1280, 720; LETRA = 'C:/Windows/Fonts/georgiab.ttf'
TITULO = {'muralla': ['La muralla', 'púnica'], 'puerto': ['El puerto', 'púnico'], 'teatro': ['El Teatro', 'Romano'], 'foro': ['El foro', 'romano'], 'termas': ['Las termas', 'romanas'], 'alcazaba': ['La', 'Alcazaba'], 'casas': ['Las casas', 'andalusíes'], 'puertas': ['Las Puertas', 'del Muelle'],
          'palacio': ['El Palacio', 'Consistorial'], 'mayor': ['La calle', 'Mayor'], 'hotel': ['El Gran', 'Hotel'], 'encuentro': ['El', 'Encuentro'], 'campamento': ['Carthagineses', 'y Romanos'], 'batel': ['El puerto', 'y El Batel'], 'museo': ['El museo', 'del Teatro'],
          'bombardeo': ['Las cuatro', 'horas'], 'olite': ['El Castillo', 'de Olite'], 'arsenal': ['El Arsenal', 'de 1775'], 'escipion': ['La toma de', 'Cartago Nova'], 'castillitos': ['El cañón', 'gigante'], 'anfiteatro': ['El anfiteatro', 'romano'], 'fortuna': ['La Casa de', 'la Fortuna'], 'minas': ['Las minas', 'de plata'], 'canton': ['La ciudad', 'sitiada'], 'peral': ['Dentro del', 'submarino Peral'], 'molinete': ['Noche en', 'El Molinete'], 'refugio': ['El refugio', 'bajo el cerro'], 'estacion': ['La estación', 'de 1908'], 'cabo': ['Cabo de Palos', 'bajo el agua'], 'marmenor': ['El Mar Menor', 'de antes'], 'socorro': ['La primera', 'de España'], 'sanpedro': ['San Pedro', 'pide permiso'], 'resucitado': ['La carrera', 'de la Virgen'],
          'ciega': ['La Torre', 'Ciega'], 'bizantina': ['Cartagena', 'bizantina'], 'catedral': ['La Catedral', 'Vieja'], 'galeras': ['Las galeras', 'del rey'], 'marina': ['El Hospital', 'de Marina'], 'pecio': ['El barco', 'fenicio'], 'lucia': ['El vidrio de', 'Santa Lucía'], 'sanfrancisco': ['La plaza de', 'San Francisco'], 'icue': ['La plaza', 'del Icue'], 'refineria': ['EL PUEBLO QUE', 'SE TRAGÓ EL PETRÓLEO'], 'aviones': ['ROJO CON PURPURINA', 'EN UNA CUEVA'], 'alfonsi': ['La Cartagena', 'de Alfonso X'], 'excavacion': ['La excavación', 'del Teatro'], 'peste': ['La peste', 'de 1648'], 'campo': ['Molinos', 'de vela']}
FECHA = {'muralla': '210 a. C.', 'puerto': '215 a. C.', 'teatro': '90 d. C.', 'foro': 'Finales del siglo I', 'termas': 'Hacia el 90', 'alcazaba': 'Hacia 1200', 'casas': 'Hacia 1200', 'arsenal': 'Siglo XVIII', 'puertas': '1899', 'palacio': '1908', 'mayor': '1916', 'hotel': '1916', 'encuentro': 'Viernes Santo', 'campamento': 'Fiestas', 'batel': 'Hoy', 'museo': 'Hoy', 'bombardeo': '25-XI-1936', 'olite': '7-III-1939', 'escipion': '209 a. C.', 'castillitos': 'Castillitos · 1977', 'anfiteatro': 'Hacia 125 d. C.', 'fortuna': 'Hacia 150 d. C.', 'minas': 'Hacia 100 a. C.', 'canton': 'Cantón, 1873', 'peral': 'Cádiz, 1890', 'molinete': 'Hacia 1900', 'refugio': 'Hacia 1938', 'estacion': 'Una mañana, hacia 1908', 'cabo': 'El faro y la reserva marina', 'marmenor': 'Balnearios, velas y sal', 'socorro': 'Cristo del Socorro, 2026', 'sanpedro': 'Martes Santo en el Arsenal', 'resucitado': 'Domingo de Resurrección', 'ciega': 'Hacia el año 20', 'bizantina': 'Hacia 590', 'catedral': '1910 · 1939 · hoy', 'galeras': 'Diciembre de 1601', 'marina': 'Otoño de 1785', 'pecio': 'Mazarrón II', 'lucia': 'Hacia 1900', 'sanfrancisco': 'Hoy, 1927, 1900 y Roma', 'icue': 'Hoy, 1969 y la muralla', 'refineria': 'ESCOMBRERAS · 1960', 'aviones': 'HACE 115.000 AÑOS', 'alfonsi': 'Hacia 1275', 'excavacion': 'Febrero de 1990', 'peste': 'Verano de 1648', 'campo': 'Campo de Cartagena, 1900'}
orden = json.loads(sp.run(['node', '--input-type=module', '-e', "import {ordenVideo as o} from './src/diorama/catalogo.js'; console.log(JSON.stringify(o))"], cwd=RAIZ, stdout=sp.PIPE, check=True).stdout)
for m in sys.argv[1:] or orden:
    f = RAIZ / 'maquetas' / 'fondos-gemini' / f'{m}.jpg'
    if not f.exists(): print('Falta el fondo de', m); continue
    im = ImageOps.fit(Image.open(f).convert('RGB'), (W, H), Image.LANCZOS)
    som = Image.new('L', (W, 1)); som.putdata([int(235 * max(0, 1 - x / 760) ** 1.15) for x in range(W)]); im.paste((18, 10, 5), (0, 0), som.resize((W, H)))
    tam = 118
    while max(ImageFont.truetype(LETRA, tam).getlength(l) for l in TITULO[m]) > 590: tam -= 2
    T, F, P = ImageFont.truetype(LETRA, tam), ImageFont.truetype(LETRA, 58), ImageFont.truetype(LETRA, 27); alto = tam * 1.06; y = 360 - alto + 6
    def pinta(d, sombra):
        c = (lambda x: (0, 0, 0, 255)) if sombra else (lambda x: x); x = 56
        for q in 'CARTAGENA EN MINIATURA': d.text((x, y - 58), q, font=P, fill=c((245, 202, 130))); x += P.getlength(q) + 3.2
        for i, l in enumerate(TITULO[m]): d.text((52, y + i * alto), l, font=T, fill=c((255, 246, 224)))
        a = y + 2 * alto + 40; w = F.getlength(FECHA[m]); d.rounded_rectangle((56, a, 56 + w + 48, a + 84), 14, fill=c((178, 42, 28))); 
        if not sombra: d.text((80, a + 41), FECHA[m], font=F, fill=(255, 246, 224), anchor='lm')
    s = Image.new('RGBA', (W, H)); pinta(ImageDraw.Draw(s), True); s = s.filter(ImageFilter.GaussianBlur(9)); im.paste(s, (0, 4), s); im.paste(s, (0, 2), s); pinta(ImageDraw.Draw(im), False)
    d = RAIZ / 'maquetas' / f'{orden.index(m) + 1:02d}-{m}'; d.mkdir(parents=True, exist_ok=True); im.save(d / 'miniatura.jpg', quality=93); print(m, tam, (d / 'miniatura.jpg').stat().st_size // 1024, 'KB')
