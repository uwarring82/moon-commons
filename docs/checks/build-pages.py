"""Assemble the three public entry points in a fresh staging directory."""
from hashlib import sha256
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
TRIAL_01 = '4aeebd5ba2f713c92343306e25b4607e299bd9660add9a7448be3a2e911a649f'


def build(output):
    files = {name: subprocess.check_output([sys.executable, ROOT / name / 'pack.py'])
             for name in ('first-signal', 'second-signal')}
    if sha256(files['first-signal']).hexdigest() != TRIAL_01:
        raise ValueError('Trial 01 differs from the original publication at c5a5f34')
    if b'href="https://uwarring82.github.io/moon-commons/first-signal/"' not in files['second-signal']:
        raise ValueError('Missing archive link')
    output.mkdir()
    (output / '.nojekyll').touch()
    for name, data in files.items():
        (output / name).mkdir()
        (output / name / 'index.html').write_bytes(data)
        print(name, sha256(data).hexdigest())
    (output / 'index.html').write_bytes(files['second-signal'])


if __name__ == '__main__':
    build(Path(sys.argv[1]))
