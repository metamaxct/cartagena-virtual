"""Borradores del editor y publicación explícita de cambios catalogados."""
from collections import defaultdict
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
import tempfile
from urllib.parse import urlsplit


ID = r'[A-Za-z0-9_-]{1,80}'
MEDIA = rf'(cronica|especial|historia):({ID}):(foto|ilustracion):([0-2])'
ROUTES = ('leyendas', 'misterios', 'personajes')
IMAGES = {'.webp', '.png', '.jpeg', '.jpg', '.avif'}
DRAFT = 'raw/editor-management.json'
MANIFEST = 'assets/models/manifest.json'
SOURCES = {
    'beacons': ('src/guide-text.js', '''for (const [id, point] of Object.entries(editorBeacons)) {
  GUIDE_APPROACHES[id] = point;
}'''),
    'routes': ('src/story-routes.js', '''for (const [id, route] of Object.entries(editorRoutes)) {
  const target = stories[['leyendas', 'misterios', 'personajes'].indexOf(id)];
  const byId = new Map(target.stops.map(stop => [stop[0], stop]));
  if (route.order.every(stop => byId.has(stop))) {
    target.name = route.name;
    target.stops = route.order.map(stop => byId.get(stop));
  }
}'''),
    'media': ('src/beacons.js', '''import { specials as editorSpecials } from './beacon-stories.js';
const editorMediaStops = {
  cronica: chronicles.flatMap(film => film.stops),
  especial: editorSpecials.flatMap(film => film.stops),
  historia: storyFilms.flatMap(film => film.stops),
};
for (const [key, media] of Object.entries(editorMedia)) {
  const [group, id, type, rawIndex] = key.split(':');
  const stop = editorMediaStops[group].find(item => item.id === id);
  if (!stop) continue;
  const index = Number(rawIndex);
  if (type === 'foto') {
    stop.photos = [...stop.photos];
    stop.photos[index] = { src: media.file, by: media.author, lic: media.licence,
      url: media.url, licenseUrl: media.licenseUrl };
  } else {
    stop.plates = [...(stop.plates ?? [])];
    stop.plates[index] = media.file;
  }
}'''),
}
SECTIONS = frozenset(('pending', 'beacons', 'narrations', 'routes', 'media', 'models', 'events'))
PUBLISHABLE = frozenset((*SOURCES, 'models'))


def path_in(root, relative):
    file = root / relative
    if not file.resolve().is_relative_to(root) or file.resolve() != file:
        raise ValueError('Ruta fuera del proyecto o enlazada')
    return file


def text(value, limit, required=True):
    return (isinstance(value, str) and len(value) <= limit and
            (not required or bool(value.strip())) and '\0' not in value)


def number(value, lower, upper):
    return type(value) in (float, int) and lower <= value <= upper


def url(value, required=True):
    if not text(value, 2048, required):
        return False
    if not required and not value:
        return True
    parts = urlsplit(value)
    return parts.scheme == 'https' and bool(parts.hostname) and not parts.username and not parts.password


def asset(root, value, extensions, folder=None):
    if not isinstance(value, str) or not re.fullmatch(r'[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*', value):
        return False
    file = Path(value)
    if any(part in ('..', '.') for part in value.split('/')) or file.suffix.lower() not in extensions:
        return False
    if folder and (file.parent != Path('.') or not file.name.endswith('.glb')):
        return False
    return path_in(root, Path('assets') / (folder or '') / file).is_file()


def fields(record, *keys):
    return isinstance(record, dict) and record.keys() == set(keys)


def record_valid(root, section, key, record):
    if section not in SECTIONS or not isinstance(key, str) or not re.fullmatch(MEDIA if section == 'media' else ID, key):
        return False
    if record is None:
        return True
    if section == 'pending':
        return (fields(record, 'state', 'note') and record['state'] in ('pendiente', 'en curso', 'revisado')
                and text(record['note'], 2000, False))
    if section == 'beacons':
        return (fields(record, 'name', 'x', 'z') and text(record['name'], 200)
                and all(number(record[axis], -1e6, 1e6) for axis in ('x', 'z')))
    if section == 'narrations':
        return (fields(record, 'es', 'en', 'fr', 'note') and text(record['note'], 2000, False)
                and all(text(record[lang], 15000, False) for lang in ('es', 'en', 'fr')))
    if section == 'routes':
        return (key in ROUTES and fields(record, 'name', 'order') and text(record['name'], 200)
                and isinstance(record['order'], list) and 1 <= len(record['order']) <= 80
                and all(isinstance(item, str) and re.fullmatch(ID, item) for item in record['order'])
                and len(set(record['order'])) == len(record['order']))
    if section == 'media':
        return (fields(record, 'file', 'author', 'licence', 'url', 'licenseUrl')
                and asset(root, record['file'], IMAGES)
                and text(record['author'], 200) and text(record['licence'], 120)
                and url(record['url'], required=':foto:' in key) and url(record['licenseUrl'], required=False))
    if section == 'models':
        return (fields(record, 'file', 'title', 'author', 'licence', 'url', 'turn')
                and asset(root, record['file'], {'.glb'}, 'models')
                and all(text(record[field], 200) for field in ('title', 'author', 'licence'))
                and url(record['url']) and number(record['turn'], -360, 360))
    return (fields(record, 'title', 'start', 'end', 'description')
            and text(record['title'], 200) and text(record['description'], 5000)
            and all(isinstance(record[k], str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}', record[k])
                    for k in ('start', 'end'))
            and date.fromisoformat(record['start']) <= date.fromisoformat(record['end']))


def read_draft(root):
    file = path_in(root, DRAFT)
    if not file.exists():
        return {'revision': 0, 'groups': {}}
    return json.loads(file.read_text(encoding='utf-8'))


def write_atomic(file, content):
    body = content.encode('utf-8')
    with tempfile.NamedTemporaryFile(dir=file.parent, delete=False) as handle:
        temporary = Path(handle.name)
        try:
            handle.write(body)
            handle.close()
            temporary.replace(file)
        finally:
            temporary.unlink(missing_ok=True)


def formatted(data):
    return json.dumps(data, ensure_ascii=False, allow_nan=False, indent=2) + '\n'


def save(root, draft, change):
    group = draft['groups'].setdefault(change['section'], {})
    if change['record'] is None:
        group.pop(change['id'], None)
    else:
        group[change['id']] = change['record']
    draft['revision'] += 1
    body = formatted(draft)
    if len(body.encode('utf-8')) > 2_000_000:
        raise ValueError('El borrador supera 2 MB')
    file = path_in(root, DRAFT)
    file.parent.mkdir(exist_ok=True)
    write_atomic(file, body)


def read_source(root, relative):
    return path_in(root, relative).read_bytes().decode('utf-8')


def source_json(root, relative):
    return json.loads(read_source(root, relative).split(' = ', 1)[1].strip().removesuffix(';'))


def check_target(root, section, key, record):
    if section == 'beacons':
        return re.search(rf'^\s*\[\s*"{re.escape(key)}",', read_source(root, 'src/air-archive.js'), re.M)
    if section == 'routes':
        source = read_source(root, 'src/story-routes.js').split('for (const [i, additions]', 1)[0]
        groups = re.findall(r'stops:\[(.*?)\n  \]\}', source, re.S)
        base = re.findall(r"^\s*\['([A-Za-z0-9_-]+)'", groups[ROUTES.index(key)], re.M)
        stops = set(base) | {item['site'] for item in source_json(root, 'src/story-expansion.js')[key]}
        return set(record['order']) == stops
    category, entry, _, _ = key.split(':')
    if category == 'historia':
        return any(re.search(rf'"id":\s*"{re.escape(entry)}"', read_source(root, path))
                   for path in ('src/story-cues.js', 'src/story-expansion.js'))
    relative = 'src/chronicles-data.js' if category == 'cronica' else 'src/beacon-stories.js'
    return any(s['id'] == entry for film in source_json(root, relative) for s in film['stops'])


def model_file_valid(root, name):
    file = path_in(root, Path('assets/models') / name)
    with file.open('rb') as binary:
        header = binary.read(20)
        if len(header) != 20 or header[:8] != b'glTF\x02\0\0\0' or header[16:20] != b'JSON':
            return False
        size = file.stat().st_size
        chunk = int.from_bytes(header[12:16], 'little')
        if int.from_bytes(header[8:12], 'little') != size or not 0 < chunk <= min(size - 20, 8_000_000):
            return False
        model = json.loads(binary.read(chunk))
        # La sustitución puede usar binarios internos e imágenes incluidas en el GLB.
        return (isinstance(model, dict) and bool(model.get('meshes')) and
                all('uri' not in item or item['uri'].startswith('data:')
                    for field in ('buffers', 'images') for item in model.get(field, [])))


def publish(root, section, key, record):
    if section not in PUBLISHABLE or record is None or not record_valid(root, section, key, record):
        raise ValueError('Falta un borrador publicable')
    if section == 'models':
        file = path_in(root, MANIFEST)
        current = json.loads(file.read_text(encoding='utf-8'))
        model = next((model for model in current if model['id'] == key), None)
        if model is None or not model_file_valid(root, record['file']):
            raise ValueError('El monumento o el GLB autocontenido no es válido')
        model.update(record)
        body = '[\n' + ',\n'.join('  ' + json.dumps(item, ensure_ascii=False, separators=(',', ':'))
                                  for item in current) + '\n]\n'
        write_atomic(file, body)
        return
    if not check_target(root, section, key, record):
        raise ValueError('La referencia no coincide con el catálogo publicado')
    relative, apply = SOURCES[section]
    file = path_in(root, relative)
    source = file.read_bytes().decode('utf-8')
    name = 'editor' + section.capitalize()
    heading = f'// Gestión del editor ({section})\nconst {name} = '
    closing = f'// Fin de gestión del editor ({section})'
    base, marker, tail = source.partition(heading)
    values = {}
    if marker:
        payload, ending = tail.split('\n' + apply + '\n' + closing, 1)
        if ending.strip():
            raise ValueError('El bloque de gestión del archivo fuente fue modificado')
        values = json.loads(payload.removesuffix(';'))
    values[key] = record
    # Los únicos valores interpolados proceden del serializador. Las instrucciones son fijas.
    body = f'{base.rstrip()}\n\n{heading}{json.dumps(values, ensure_ascii=True, indent=2)};\n{apply}\n{closing}\n'
    write_atomic(file, body)


def asset_inventory(root):
    assets = path_in(root, 'assets')
    files = []
    for path in assets.rglob('*'):
        if not path.is_symlink() and path.is_file() and path.resolve() == path:
            files.append((path.relative_to(assets).as_posix(), path.stat().st_size))
    return sorted(files)


def duplicates(root):
    sizes = defaultdict(list)
    for name, size in asset_inventory(root):
        if size:
            sizes[size].append(name)
    matches = []
    for size, names in sizes.items():
        if len(names) < 2:
            continue
        digests = defaultdict(list)
        for name in names:
            with path_in(root, Path('assets') / name).open('rb') as file:
                digests[sha256(file.read()).digest()].append(name)
        matches.extend({'bytes': size, 'files': files} for files in digests.values() if len(files) > 1)
    return sorted(matches, key=lambda group: group['bytes'] * (1 - len(group['files'])))
