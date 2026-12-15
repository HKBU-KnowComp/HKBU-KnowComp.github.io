"""Check the Pages artifact offline, including the case-sensitive URLs printed in papers."""

import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.links = []
        self.ids = set()
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ("href", "src") and value:
                self.links.append(value)
            if key == "id":
                if value in self.ids:
                    raise SystemExit(f"{self.path}: duplicate id {value}")
                self.ids.add(value)


root = Path(__file__).resolve().parents[1] / "public"
errors = []
pages = {}
links = {root / "index.html": ["/", "/PatchWorld/", "/ExperienceCompiler/", "/MosaicPFN/"]}
for path in root.rglob("*.html"):
    pages[path] = Page(path)
    links.setdefault(path, []).extend(pages[path].links)
for path in root.rglob("*.css"):
    links[path] = re.findall(r'''url\(['"]?([^'"()]+)''', path.read_text(encoding="utf-8"))

for source, refs in links.items():
    for ref in refs:
        url = urlsplit(ref)
        if url.netloc or url.scheme:
            continue
        base = root if url.path.startswith("/") else source.parent
        target = (base / unquote(url.path).lstrip("/")).resolve() if url.path else source
        if target.is_dir():
            target /= "index.html"
        if not target.is_relative_to(root) or not target.is_file():
            errors.append(f"{source.relative_to(root)}: missing file for {ref}")
        elif target in pages and url.fragment and unquote(url.fragment) not in pages[target].ids:
            errors.append(f"{source.relative_to(root)}: missing anchor for {ref}")

if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} pages and {sum(map(len, links.values()))} references.")
