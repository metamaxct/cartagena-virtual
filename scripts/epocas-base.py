"""Recorte métrico del relieve actual y referencias OSM. No es un MDT histórico."""
import json
from epocas_litoral import coast_data
from pathlib import Path

root = Path(__file__).resolve().parents[1]
city = json.loads((root / 'data/cartagena.json').read_text(encoding='utf8'))
grid = city['terrain']
# Keep 5 m grid near the four study areas, decimate the rest of the bay.
def patch(x,z,w,h,stride):
    step = grid['step']
    i,j = round((x-grid['x0'])/step), round((z-grid['z0'])/step)
    assert i>=0 and j>=0 and i+w*stride<grid['nx'] and j+h*stride<grid['nz']
    return dict(x=grid['x0']+step*i,z=grid['z0']+step*j,step=step*stride,nx=w+1,
        dm=[grid['h'][(j+b*stride)*grid['nx']+i+a*stride] for b in range(h+1) for a in range(w+1)])

def building(key):
    return next(b['p'] for b in city['buildings'] if b['id']==key)

street = next(r['p'] for r in city['roads'] if r.get('n')=='Calle Mayor' and r['k']=='pedestrian' and -200<r['p'][0][0]<0)
out=dict(bay=patch(-1220,-1040,138,154,4),town=patch(-380,-700,224,208,1),
         mayor=street,cervantes=building('w226855245'),centro=building('w303811415'))
out['teatro']=json.loads((root/'data/extras.json').read_text(encoding='utf8'))['theatre']
out['coast']=coast_data()
out['vecinos']=[{k:b.get(k) for k in ('id','n','h','p')} for b in city['buildings']
                if b.get('id')!='w226855245' and len(b['p'])>=3
                and min((x+116.5)**2+(z+12.55)**2 for x,z in b['p'])<55**2]
out['cubierta']=building('w1456103878')
out['castillo']=building('w992924060')
(root/'data/epocas-base.json').write_text(json.dumps(out,separators=(',',':')),encoding='utf8')
