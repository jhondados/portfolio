"""Gera as páginas de cada demo, em português e inglês, os links da página inicial e o sitemap.

A versão em inglês nasce de demo.js mais en.json: "code" troca trechos do programa "text" troca cada texto e "after" troca nomes de campos.
Se um trecho traduzido não existir mais em demo.js, a geração para e mostra qual foi."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
SITE = "https://jhondados.github.io/portfolio"
HIST = json.loads((ROOT / "data/historias.json").read_text(encoding="utf-8"))
REPO = "https://github.com/jhondados/portfolio"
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
{alt}<script type="application/ld+json">{ld}</script>
<link rel="icon" href="../../assets/icon.svg">
<link rel="stylesheet" href="../../assets/lab.css">
</head>
<body>
<noscript>{nojs}</noscript>
<section class="story">{story}</section>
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
    for a, b in d.get("after", []):  # nomes de campos, palavra inteira
        assert re.search(rf"\b{a}\b", js), f"{path.parent.name}: nome não existe: {a}"
        js = re.sub(rf"\b{a}\b", b, js)
    return f"// Gerado por tools/build.py a partir de demo.js e en.json. Não edite aqui.\n{js}"


def story(slug, en):
    s = {k: html.escape(v) for k, v in HIST[slug]["en" if en else "pt"].items()}
    a, b = ("Why companies need it", "What this project does") if en else ("Por que as empresas precisam", "O que este projeto faz")
    return f'<p class="cena">{s["cena"]}</p><div><h2>{a}</h2><p>{s["porque"]}</p></div><div><h2>{b}</h2><p>{s["como"]}</p></div>'


def ld(slug, title, lead, url, en):
    return json.dumps({"@context": "https://schema.org", "@type": "SoftwareSourceCode", "name": title, "description": lead, "url": url, "image": f"{SITE}/assets/previews/{slug}.jpg",
                       "codeRepository": f"{REPO}/tree/main/demos/{slug}", "programmingLanguage": "JavaScript", "inLanguage": "en" if en else "pt-BR", "isAccessibleForFree": True,
                       "author": {"@type": "Person", "@id": "https://jhonmartinez.com/#jhon", "name": "Jhon Martinez", "url": "https://jhonmartinez.com/"}}, ensure_ascii=False).replace("<", "\\u003c")


def readme(folder, slug, title, lead):
    """README de cada projeto: é o que aparece ao abrir a pasta no GitHub."""
    p, e = HIST[slug]["pt"], HIST[slug]["en"]
    (folder / "README.md").write_text(f"""# {title}

> **{p["cena"]}**

[![{title}](../../assets/previews/{slug}.jpg)]({SITE}/demos/{slug}/)

**[Abrir o projeto rodando]({SITE}/demos/{slug}/)** · [Todos os 33 projetos]({SITE}/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

{p["porque"]}

## O que este projeto faz

{p["como"]}

{lead} O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone {REPO}.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/{slug}/`, edite `demos/{slug}/demo.js` e atualize a página. Para conferir: `python tools/check.py {slug}`.

## In English

**{e["cena"]}** {e["porque"]} {e["como"]}

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
""", encoding="utf-8", newline="\n")


INGLES = (ROOT / "data/ingles-pronto").exists()  # as páginas em inglês só saem quando a tradução estiver completa
ALT = '<link rel="alternate" hreflang="pt-BR" href="{site}/demos/{slug}/">\n<link rel="alternate" hreflang="en" href="{site}/demos/{slug}/en.html">\n'


def shell(folder, slug, js, en):
    raw = meta(js)
    title, lead = (html.escape(x) for x in raw)
    url = f"{SITE}/demos/{slug}/" + ("en.html" if en else "")
    if not en:
        readme(folder, slug, *raw)
    (folder / ("en.html" if en else "index.html")).write_text(SHELL.format(alt=ALT.format(site=SITE, slug=slug) if INGLES else "", story=story(slug, en), ld=ld(slug, *raw, url, en), title=title, lead=lead, slug=slug, site=SITE, url=url, lang="en" if en else "pt-BR", img="-en" if en else "", js="demo.en.js" if en else "demo.js", nojs="This demo needs JavaScript." if en else "Esta demo precisa de JavaScript."), encoding="utf-8", newline="\n")


LER = json.loads((ROOT / "data/leituras.json").read_text(encoding="utf-8"))


def tile(p):
    name, line = (html.escape(x) for x in p["pt"])
    href = p.get("u") or f'demos/{p["s"]}/'
    return (f'<a class="t a{p["a"]}" href="{href}" data-s="{p["s"]}"><img src="assets/previews/{p["s"]}-r.webp" alt="{html.escape(LER[p["s"]]["pt"][0])}" width="480" height="360" loading="lazy">'
            f'<span class="n"><b>{name}</b><i>{line}</i><em><strong>Como ler:</strong> <span>{html.escape(LER[p["s"]]["pt"][1])}</span></em></span></a>')


def novo(p):
    """Projeto com repositório e página próprios: capa grande e botões para abrir em português, em inglês e ver o código."""
    name, (cena, texto) = html.escape(p["pt"][0]), (html.escape(x) for x in p["c"]["pt"])
    return (f'<article class="a{p["a"]}" data-n="{p["s"]}"><a class="nv-i" href="{p["u"]}" tabindex="-1" aria-hidden="true"><img src="assets/previews/{p["s"]}.webp" alt="" width="1600" height="1000" loading="lazy"></a>'
            f'<div><h3>{name}</h3><p class="cn">{cena}</p><p>{texto}</p><p class="ln"><a class="btn" href="{p["u"]}" hreflang="pt-BR" lang="pt-BR">Português</a><a class="btn alt" href="{p["u"]}en/" hreflang="en" lang="en">English</a>'
            f'<a class="gt" href="https://github.com/jhondados/{p["s"]}"><span data-c>Código</span></a></p></div></article>')


if __name__ == "__main__":
    items = json.loads((ROOT / "data/catalog.json").read_text(encoding="utf-8"))["items"]
    demos = {js.parent.name: js for js in ROOT.glob("demos/*/demo.js")}
    aqui, fora = [p for p in items if "u" not in p], [p for p in items if "u" in p]  # fora: projetos com repositório próprio
    assert {p["s"] for p in aqui} == set(demos), set(demos) ^ {p["s"] for p in aqui}
    for slug, js in demos.items():
        pt, tr = js.read_text(encoding="utf-8"), js.parent / "en.json"
        shell(js.parent, slug, pt, False)
        if INGLES and tr.exists():
            en = english(pt, tr)
            (js.parent / "demo.en.js").write_text(en, encoding="utf-8", newline="\n")
            shell(js.parent, slug, en, True)
    home = ROOT / "index.html"
    page = home.read_text(encoding="utf-8")
    a, b = "<!-- projetos -->", "<!-- /projetos -->"
    page = page[: page.index(a) + len(a)] + "\n" + "\n".join(tile(p) for p in items) + "\n" + page[page.index(b):]
    a, b = "<!-- novos -->", "<!-- /novos -->"
    page = page[: page.index(a) + len(a)] + "\n" + "\n".join(novo(p) for p in fora) + "\n" + page[page.index(b):]
    home.write_text(page, encoding="utf-8", newline="\n")
    urls = [""] + [f'demos/{p["s"]}/{f}' for p in aqui for f in (("", "en.html") if INGLES else ("",))]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}/{u}</loc></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8", newline="\n")
    print(len(items), "projetos")
