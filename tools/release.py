"""Sincroniza los metadatos y las huellas de los recursos sin acceder a la red."""
from pathlib import Path
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]
release = json.loads((ROOT / 'pwa-release.json').read_text(encoding='utf-8'))
version = release['version']
notes = release['notes']
if not re.fullmatch(r'\d+\.\d+\.\d+', version) or not notes.strip():
    raise ValueError('Versión o novedades inválidas')

worker = ROOT / 'sw.js'
source = worker.read_text(encoding='utf-8')

def read_constant(name):
    return json.loads(re.search('^const ' + name + r' = (.+)$', source, re.M)[1])

def replace(name, value):
    global source
    line = 'const ' + name + ' = ' + json.dumps(value, ensure_ascii=False)
    source, times = re.subn('^const ' + name + r' = .+$', lambda _: line, source, flags=re.M)
    if times != 1:
        raise ValueError('Revisá la declaración de ' + name)

data = read_constant('RELEASE_NOTES')
history = data['history']
last = history[-1][0]
if version != last:
    if tuple(map(int, version.split('.'))) <= tuple(map(int, last.split('.'))):
        raise ValueError('La versión debe ser posterior a ' + last)
    history.append([version, notes])
elif history[-1][1] != notes:
    raise ValueError('Incrementá la versión antes de modificar las novedades')
data.update(version=version, notes=notes)
html_file = ROOT / 'index.html'
html = html_file.read_text(encoding='utf-8')
for pattern, value in [
    (r'<meta name="pwa-version" content="[^"]+">', f'<meta name="pwa-version" content="{version}">'),
    (r'<span id="version">v[^<]+</span>', f'<span id="version">v{version}</span>'),
]:
    html, count = re.subn(pattern, value, html)
    if count != 1:
        raise ValueError('Revisá la versión visible y los metadatos')
assets = read_constant('ASSETS')
if len(assets) != len(set(assets)) or 'pwa-release.json' in assets or 'sw.js' in assets:
    raise ValueError('Lista de recursos inválida')
digests = []
for filename in assets:
    content = html.encode('utf-8') if filename == 'index.html' else (ROOT / filename).read_bytes()
    digests.append(hashlib.sha256(content).hexdigest())
replace('VERSION', version)
replace('RELEASE_NOTES', data)
replace('DIGESTS', digests)
html_file.write_bytes(html.encode('utf-8'))
worker.write_bytes(source.encode('utf-8'))
print('Imperium', version, '·', len(assets), 'recursos de la aplicación')
