"""Gera as páginas de cada demo, em português e inglês, os links da página inicial e o sitemap.

A versão em inglês nasce de demo.js mais en.json: "code" troca trechos do programa e "text" troca cada texto.
Se um trecho traduzido não existir mais em demo.js, a geração para e mostra qual foi."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
SITE = "https://jhondados.github.io/portfolio"
SHELL = """<!DOCTYPE html>
<html lang="{lang}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Jhon Martinez</title>
<meta name="description" content="{lead}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{lead}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{site}/assets/previews/{slug}{img}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="pt-BR" href="{site}/demos/{slug}/">
<link rel="alternate" hreflang="en" href="{site}/demos/{slug}/en.html">
<link rel="icon" href="../../assets/icon.svg">
<link rel="stylesheet" href="../../assets/lab.css">
</head>
<body>
<noscript>{nojs}</noscript>
<script type="module" src="{js}"></script>
</body>
</html>
"""


def meta(js):
    return [t.replace("\\'", "'") for t in re.search(r"page\(\{title:'((?:\\'|[^'])+)',lead:'((?:\\'|[^'])+)'", js).groups()]


def english(js, path):
    """Troca primeiro os trechos de código e depois os textos, do maior para o menor, porque um texto pode conter outro."""
    d = json.loads(path.read_text(encoding="utf-8"))
    for a, b in d["code"] + sorted(d["text"].items(), key=lambda p: -len(p[0])):
        assert a in js, f"{path.parent.name}: texto de en.json não existe em demo.js: {a[:90]}"
        js = js.replace(a, b)
    return f"// Gerado por tools/build.py a partir de demo.js e en.json. Não edite aqui.\n{js}"


def shell(folder, slug, js, en):
    title, lead = (html.escape(x) for x in meta(js))
    url = f"{SITE}/demos/{slug}/" + ("en.html" if en else "")
    (folder / ("en.html" if en else "index.html")).write_text(SHELL.format(title=title, lead=lead, slug=slug, site=SITE, url=url, lang="en" if en else "pt-BR", img="-en" if en else "", js="demo.en.js" if en else "demo.js", nojs="This demo needs JavaScript." if en else "Esta demo precisa de JavaScript."), encoding="utf-8", newline="\n")


def tile(p):
    name, line = (html.escape(x) for x in p["pt"])
    return (f'<a class="t a{p["a"]}" href="demos/{p["s"]}/" data-s="{p["s"]}"><img src="assets/previews/{p["s"]}-s.webp" alt="" width="480" height="300" loading="lazy">'
            f'<span class="n"><b>{name}</b><i>{line}</i></span></a>')


if __name__ == "__main__":
    items = json.loads((ROOT / "data/catalog.json").read_text(encoding="utf-8"))["items"]
    demos = {js.parent.name: js for js in ROOT.glob("demos/*/demo.js")}
    assert {p["s"] for p in items} == set(demos), set(demos) ^ {p["s"] for p in items}
    for slug, js in demos.items():
        pt, tr = js.read_text(encoding="utf-8"), js.parent / "en.json"
        shell(js.parent, slug, pt, False)
        if tr.exists():
            en = english(pt, tr)
            (js.parent / "demo.en.js").write_text(en, encoding="utf-8", newline="\n")
            shell(js.parent, slug, en, True)
    home = ROOT / "index.html"
    page = home.read_text(encoding="utf-8")
    a, b = "<!-- projetos -->", "<!-- /projetos -->"
    page = page[: page.index(a) + len(a)] + "\n" + "\n".join(tile(p) for p in items) + "\n" + page[page.index(b):]
    home.write_text(page, encoding="utf-8", newline="\n")
    urls = [""] + [f'demos/{p["s"]}/{f}' for p in items for f in ("", "en.html")]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}/{u}</loc></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8", newline="\n")
    print(len(items), "projetos")
