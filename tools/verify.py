"""Compare the release asset with this source tree without extracting or executing it."""
import hashlib
import json
from pathlib import Path
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
src = root / 'extension'
version = json.loads((src / 'manifest.json').read_text(encoding='utf-8'))['version']
name = f'Hand-Lab-{version}-Legality.zip'
if len(sys.argv) != 2:
    sys.exit('Usage: python tools/verify.py ' + name)
asset = Path(sys.argv[1])
sums = {file: digest for digest, file in
        (line.split() for line in (root / 'SHA256SUMS.txt').read_text().splitlines())}
if hashlib.sha256(asset.read_bytes()).hexdigest() != sums[name]:
    sys.exit('Fingerprint mismatch for ' + name)
files = {p.relative_to(src).as_posix(): p for p in src.rglob('*') if p.is_file()}
with zipfile.ZipFile(asset) as archive:
    names = archive.namelist()
    if sorted(names) != sorted(files):
        sys.exit('Different file list or duplicate ZIP paths')
    for key, path in files.items():
        if path.is_symlink() or path.read_bytes() != archive.read(key):
            sys.exit('Source mismatch: ' + key)
print(f'{name} matches SHA-256 and all {len(files)} source files.')
