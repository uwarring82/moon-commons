"""Produce a self-contained offline build and preserve the original comparison link."""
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
html = re.sub(r'<link rel="stylesheet" href="([\w.-]+)">|<script src="((?:\.\./first-signal/)?[\w.-]+)"></script>', inline, html)
if '<script src=' in html or '<link rel="stylesheet"' in html:
    raise ValueError("Check local dependencies before distributing a standalone copy")
html = html.replace('../first-signal/index.html', 'https://uwarring82.github.io/moon-commons/first-signal/')
sys.stdout.buffer.write(html.encode("utf-8"))
