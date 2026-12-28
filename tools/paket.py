#!/usr/bin/env python3
"""Baut aus dem Spielordner eine neue Version: app/spiel (für neue Programme) und update/ (für die automatischen Updates).

Aufruf: paket.py <Spielordner> <Name der Version>"""
import base64, gzip, hashlib, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
src, name = pathlib.Path(sys.argv[1]), sys.argv[2]
out, upd, vj = ROOT / 'app/spiel', ROOT / 'update', ROOT / 'update/version.json'
nr = (json.loads(vj.read_text())['nr'] if vj.exists() else 0) + 1

shutil.rmtree(out, ignore_errors=True)
shutil.copytree(src, out)
shutil.copytree(ROOT / 'schriften', out / 'schriften')
html = (out / 'index.html').read_text()
html, n = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', '<link rel="stylesheet" href="schriften/schriften.css">', html)
assert n == 1, 'Schrift-Verweis nicht gefunden'
rest = re.findall(r'(?:src|href)="(https?://[^"]+)"', html)
assert not rest, f'Verweise ins Internet: {rest}'
(out / 'index.html').write_text(html)
(out / 'version.json').write_text(json.dumps({'nr': nr, 'name': name}, ensure_ascii=False))

files = {str(p.relative_to(out)): base64.b64encode(p.read_bytes()).decode() for p in sorted(out.rglob('*')) if p.is_file()}
data = gzip.compress(json.dumps(files).encode(), 9, mtime=0)
upd.mkdir(exist_ok=True)
for old in sorted(upd.glob('spiel-*.gz'), key=lambda p: int(p.stem.split('-')[1].split('.')[0]))[:-2]:
    old.unlink()
datei = f'spiel-{nr}.json.gz'
(upd / datei).write_bytes(data)
vj.write_text(json.dumps({'nr': nr, 'name': name, 'programm': 1, 'datei': datei, 'sha256': hashlib.sha256(data).hexdigest()}, ensure_ascii=False, indent=1) + '\n')
print(f'Version {nr} ({name}): {len(files)} Dateien, {len(data) / 1024:.0f} KB')
