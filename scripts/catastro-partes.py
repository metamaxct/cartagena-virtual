"""Huellas de las partes de edificio del Catastro (INSPIRE Buildings: Cartagena 51016 y La Unión 51041) -> raw/catastro-partes.json.

Coordenadas del juego (x, z) y plantas sobre rasante, para rellenar los barrios donde OSM no tiene edificios
(scripts/barrios.mjs, scripts/rutas.mjs). Lee los ZIP de raw/catastro (el de Cartagena lo descarga scripts/catastro.py;
el de La Unión, A.ES.SDGC.BU.51041.zip, sale de la misma oficina territorial, la 51); no extrae nada a disco.

Uso (desde la raíz del proyecto):
    python -I scripts/catastro-partes.py raw/catastro raw/catastro-partes.json
"""
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from catastro import read_parts, utm_to_wgs84  # noqa: E402

ORIGIN_LAT, ORIGIN_LON = 37.6, -0.985
KX = math.cos(math.radians(ORIGIN_LAT)) * 111320
KZ = 110574
# Todo el oeste y el norte que pueden tocar las ampliaciones de barrios y rutas.
MIN_X, MAX_X, MIN_Z, MAX_Z = -17500, 15500, -8200, 7600


def to_local(e, n):
    lat, lon = utm_to_wgs84(e, n)
    return (round((lon - ORIGIN_LON) * KX, 1), round(-(lat - ORIGIN_LAT) * KZ, 1))


def keep(e, n):
    x, z = to_local(e, n)
    return MIN_X <= x <= MAX_X and MIN_Z <= z <= MAX_Z


def main():
    folder, out = Path(sys.argv[1]), Path(sys.argv[2])
    parts = []
    for code in ("51016", "51041"):
        for archive in sorted(folder.glob(f"*.BU.{code}.zip"))[-1:]:
            for floors, outer, holes in read_parts(archive, to_local, keep):
                ring = outer[:-1] if outer[0] == outer[-1] else outer
                if len(ring) >= 3:
                    parts.append({"f": floors, "p": ring})
    out.write_text(json.dumps(parts))
    print(f"{len(parts)} partes")


main()
