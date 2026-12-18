"""Write the local trial as one offline HTML file to standard output."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent


def inline(match):
    filename = match.group(1) or match.group(2)
    tag = "style" if filename.endswith(".css") else "script"
    text = (ROOT / filename).read_text(encoding="utf-8")
    if f"</{tag}" in text.lower():
        raise ValueError(f"Unexpected closing tag in {filename}")
    return f"<{tag}>\n{text}\n</{tag}>"


html = (ROOT / "index.html").read_text(encoding="utf-8")
html = re.sub(r'<link rel="stylesheet" href="([\w.-]+)">|<script src="([\w.-]+)"></script>', inline, html)
if '<script src=' in html or '<link rel="stylesheet"' in html:
    raise ValueError("Check local dependencies before distributing a standalone copy")
sys.stdout.buffer.write(html.encode("utf-8"))
