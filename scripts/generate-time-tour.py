"""Punto de entrada conservado para la generación de las ocho visitas."""
import runpy
from pathlib import Path
import sys

if __name__ == '__main__':
    # El teatro y las demás paradas se generan juntos para no mezclar versiones.
    sys.argv[1:] = [arg for arg in sys.argv[1:] if arg != '--stops']
    runpy.run_path(str(Path(__file__).with_name('build-roman-audio.py')), run_name='__main__')
