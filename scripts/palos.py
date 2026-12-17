"""Genera la franja marítima al este de Cenizas a partir del MDT05 del IGN."""
from pathlib import Path
import math,json,numpy as np
url='https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=2.0.1&request=GetCoverage&coverageId=Elevacion4258_5&subset=lat(37.565,37.649)&subset=long(-0.823,-0.682)&format=application/asc'
path=Path('raw/dem-palos.asc')
if not path.exists():
 import requests
 response=requests.get(url,timeout=150)
 response.raise_for_status()
 path.write_bytes(response.content)
lines=path.read_text().split('ncols',1)[1].splitlines()
nx,nz,x0,z0,step=[float(line.split()[-1]) for line in lines[:5]]
grid=np.fromstring(' '.join(lines[5:5+int(nz)]),sep=' ').reshape(int(nz),int(nx))
far=json.loads(Path('data/cartagena.json').read_text(encoding='utf8'))['far']
dx=111320*math.cos(math.radians(37.6))
xs=np.arange(2040,3211)
zs=np.arange(-184,715)
xp=far['x0']+xs*10
zp=far['z0']+zs*10
cols=np.rint((xp/dx-.985-x0)/step-.5).astype(int)
rows=np.rint(nz-.5-(37.6-zp/110574-z0)/step).astype(int)
assert min(cols)>=0 and max(cols)<nx and min(rows)>=0 and max(rows)<nz
h=grid[rows[:,None],cols]
# Se conserva una banda terrestre de al menos 800 m. Las islas tienen su propio relieve.
land=h>.45
h=np.where(land,np.maximum(8,np.rint(h*10)),-40).astype(int)
limits=[]
for k in range(0,len(xs)-1,30):
 block=land[:,k:k+31]
 last=np.where(block)[0]
 if not len(last): continue
 shore=np.where(block,np.arange(len(rows))[:,None],-1).max(axis=0)
 north=max(0,min(shore[shore>=0])-95)
 south=min(len(rows)-1,last.max()+10)
 limits.append([round(xp[k]),round(xp[k+30]),round(zp[north]),round(zp[south])])
mask=np.zeros_like(land)
for a,b,c,d in limits:
 mask|=((xp>=a-12)&(xp<=b+12))[None,:]&((zp>=c-12)&(zp<=d+12))[:,None]
relief=[]
for i,row in enumerate(mask):
 indices=np.where(row)[0]
 if not len(indices):continue
 for run in np.split(indices,np.where(np.diff(indices)>1)[0]+1):
  relief.append([int(zs[i]),int(xs[run[0]]),*h[i,run].tolist()])
data=dict(x0=far['x0'],limits=limits,reliefRows=relief,buildings=[],roads=[],pad=0)
Path('data/palos.json').write_text(json.dumps(data,separators=(',',':')))
print(limits[0],limits[-1],len(relief))
