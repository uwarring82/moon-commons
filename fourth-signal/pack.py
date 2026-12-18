"""Write the independent Trial 04 HTML to stdout."""
from base64 import b64encode
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent


def inline(match):
    name = match[1] or match[2]
    tag = "style" if name.endswith(".css") else "script"
    text = (ROOT / name).read_text(encoding="utf-8")
    if f"</{tag}" in text.lower():
        raise ValueError(f"Unexpected closing tag in {name}")
    return f"<{tag}>\n{text}\n</{tag}>"


html = (ROOT / "index.html").read_text(encoding="utf-8")
html = re.sub(r'<link rel="stylesheet" href="([\w.-]+)">|<script src="((?:\.\./(?:second|third)-signal/)?[\w.-]+)"></script>', inline, html)
rover = b64encode((ROOT / "../third-signal/rover.svg").read_bytes()).decode("ascii")
html = html.replace('href="../third-signal/rover.svg"', f'href="data:image/svg+xml;base64,{rover}"')
if '<script src=' in html or '<link rel="stylesheet"' in html or 'href="data:image/svg+xml' not in html:
    raise ValueError("Check local dependencies before distributing a standalone copy")
sys.stdout.buffer.write(html.encode("utf-8"))
