"""Stage six independent trials. Preserve all five prior publications."""
import argparse
from hashlib import sha256
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
TRIAL_02_RELEASE = 'f62ef6d50ca283034333ebf2ef560cef0dd711d0'
DIGESTS = {
    'first-signal': '4aeebd5ba2f713c92343306e25b4607e299bd9660add9a7448be3a2e911a649f',
    'second-signal': '66c0fe8a0b84e5176aeaa52f908b5304d8857a8855349235dc32ba39a302c677',
    'third-signal': '3048462c07b6fdbc5727aa0a97a1d9d3d402b62047da3b17a07873fe351eb911',
    'fourth-signal': '0cdbe62fb203e80f7305a6c828a2cea8f8223203fbcefe416873ca6db1c16399',
    'fifth-signal': 'd86218e9bf94a4a1e4f3f7323875bdb51904934e85f5bfe36de94c75fb07cea8',
    'sixth-signal': '404ff1f80e2cf535c4d873b53023abef968e3507e7c602e5b40ced54ccabe864',
}


def archive(source):
    # The checkout includes later Trial 02 control changes. Only publish the
    # bytes previously served at the permanent Trial 02 address.
    if source is not None:
        return source.read_bytes()
    try:
        return subprocess.check_output(
            ['git', 'show', f'{TRIAL_02_RELEASE}:second-signal/index.html'],
            cwd=ROOT, stderr=subprocess.PIPE)
    except subprocess.CalledProcessError:
        raise SystemExit('Fetch the gh-pages history or pass --trial-02 FILE. See sixth-signal/README.md.') from None


def build(output, trial_02=None):
    files = {name: subprocess.check_output([sys.executable, ROOT / name / 'pack.py'])
             for name in DIGESTS if name != 'second-signal'}
    files['second-signal'] = archive(trial_02)
    for name, expected in DIGESTS.items():
        if sha256(files[name]).hexdigest() != expected:
            raise ValueError(f'{name} differs from its release digest')
    # From Trial 03 onward the selector lists all earlier releases.
    trials = list(DIGESTS)
    for i, trial in enumerate(trials[2:], start=2):
        for name in trials[:i]:
            link = f'href="https://uwarring82.github.io/moon-commons/{name}/"'.encode()
            if link not in files[trial]:
                raise ValueError(f'{trial} is missing its link to {name}')
    output.mkdir()
    (output / '.nojekyll').touch()
    for name, digest in DIGESTS.items():
        (output / name).mkdir()
        (output / name / 'index.html').write_bytes(files[name])
        print(name, digest)
    (output / 'index.html').write_bytes(files[trials[-1]])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--trial-02', type=Path, help='Previously published Trial 02 HTML for a shallow checkout')
    args = parser.parse_args()
    build(args.output, args.trial_02)
