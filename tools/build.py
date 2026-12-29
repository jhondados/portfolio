"""Gera a página de cada demo, os links da página inicial e o sitemap a partir de demo.js e data/catalog.json."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
SITE = "https://jhondados.github.io/portfolio"
SHELL = """<!DOCTYPE html>
<html lang="pt-BR" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Jhon Martinez</title>
<meta name="description" content="{lead}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{lead}">
<meta property="og:type" content="website">
<meta property="og:url" content="{site}/demos/{slug}/">
<meta property="og:image" content="{site}/assets/previews/{slug}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{site}/demos/{slug}/">
<link rel="icon" href="../../assets/icon.svg">
<link rel="stylesheet" href="../../assets/lab.css">
</head>
<body>
<noscript>Esta demo precisa de JavaScript.</noscript>
<script type="module" src="demo.js"></script>
</body>
</html>
"""


def meta(path):
    js = path.read_text(encoding="utf-8")
    return re.search(r"page\(\{title:'([^']+)',lead:'([^']+)'", js).groups()


def tile(p):
    name, line = (html.escape(x) for x in p["pt"])
    return (f'<a class="t a{p["a"]}" href="demos/{p["s"]}/" data-s="{p["s"]}"><img src="assets/previews/{p["s"]}-s.webp" alt="" width="480" height="300" loading="lazy">'
            f'<span class="n"><b>{name}</b><i>{line}</i></span></a>')


if __name__ == "__main__":
    items = json.loads((ROOT / "data/catalog.json").read_text(encoding="utf-8"))["items"]
    demos = {js.parent.name: js for js in ROOT.glob("demos/*/demo.js")}
    assert {p["s"] for p in items} == set(demos), set(demos) ^ {p["s"] for p in items}
    for slug, js in demos.items():
        title, lead = (html.escape(x) for x in meta(js))
        (js.parent / "index.html").write_text(SHELL.format(title=title, lead=lead, slug=slug, site=SITE), encoding="utf-8", newline="\n")
    home = ROOT / "index.html"
    page = home.read_text(encoding="utf-8")
    a, b = "<!-- projetos -->", "<!-- /projetos -->"
    page = page[: page.index(a) + len(a)] + "\n" + "\n".join(tile(p) for p in items) + "\n" + page[page.index(b):]
    home.write_text(page, encoding="utf-8", newline="\n")
    urls = [""] + [f'demos/{p["s"]}/' for p in items]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}/{u}</loc></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8", newline="\n")
    print(len(items), "projetos")
