"""Write the independent Trial 06 HTML to stdout."""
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
html = re.sub(r'<link rel="stylesheet" href="([\w.-]+)">|<script src="((?:\.\./(?:fourth|fifth)-signal/)?[\w.-]+)"></script>', inline, html)
if '<script src=' in html or '<link rel="stylesheet"' in html:
    raise ValueError("Check local dependencies before distributing a standalone copy")
sys.stdout.buffer.write(html.encode("utf-8"))
