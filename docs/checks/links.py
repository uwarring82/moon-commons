"""Check repository-local Markdown destinations and the visitor entry point."""
from pathlib import Path
import re
import subprocess
from urllib.parse import parse_qs, unquote, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[2]
PLAY = "https://uwarring82.github.io/moon-commons/"


def headings(page):
    # The design pages use ATX headings and GitHub's lower-case hyphenated IDs.
    for title in re.findall(r"^#+ (.+)$", page.read_text(encoding="utf-8"), re.M):
        yield re.sub(r"[^\w -]", "", title.lower()).replace(" ", "-")


def check():
    files = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT, text=True)
    tracked = {ROOT / name for name in files.split("\0") if name}
    links = 0
    for page in sorted(tracked):
        if page.suffix == ".svg":
            ElementTree.parse(page)
        if page.suffix != ".md":
            continue
        text = page.read_text(encoding="utf-8")
        if page == ROOT / "README.md":
            first_link = re.search(r"\]\(([^ )]+)", text)
            if not first_link or first_link[1] != PLAY:
                raise ValueError(f"Keep {PLAY} as the first README link")
            for slug in ('first-signal', 'second-signal', 'third-signal', 'fourth-signal', 'fifth-signal', 'sixth-signal'):
                if f']({PLAY}{slug}/)' not in text.split('## The shared')[0]:
                    raise ValueError(f'Keep a prominent direct link to {slug}')
        for href in re.findall(r"\]\(([^ )]+)", text):
            url = urlsplit(href)
            if url.scheme or url.netloc:
                template = parse_qs(url.query).get("template")
                if template and ROOT / ".github/ISSUE_TEMPLATE" / template[0] not in tracked:
                    raise ValueError(f"{page}: missing issue template in {href}")
                continue
            target = (page.parent / unquote(url.path)).resolve() if url.path else page
            if target not in tracked:
                raise ValueError(f"{page}: missing tracked file for {href}")
            if url.fragment and unquote(url.fragment) not in headings(target):
                raise ValueError(f"{page}: missing anchor for {href}")
            links += 1
    print(f"Checked {links} relative links and anchors, SVGs and the public play link")


if __name__ == "__main__":
    check()
