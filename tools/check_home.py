"""Testa a página inicial: mapa, busca, filtros, línguas, celular e menu dentro das demos. Uso: check_home.py [pasta das imagens]"""
import json
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent.parent
DEMOS = len(list(ROOT.glob("demos/*/demo.js")))
FORA = [p for p in json.loads((ROOT / "data/catalog.json").read_text(encoding="utf-8"))["items"] if "u" in p]
N = DEMOS + len(FORA)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


Quiet.extensions_map[".js"] = "text/javascript"
srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base, out, errs = f"http://127.0.0.1:{srv.server_port}/", sys.argv[1] if len(sys.argv) > 1 else None, []
OVER = """() => { const t=[...document.querySelectorAll('.map .t:not(.far)')].map(e=>[e.dataset.s,e.getBoundingClientRect()]), s=document.querySelector('#stage').getBoundingClientRect(), o=[];
 t.forEach(([a,r],i)=>{ if(r.left<s.left-8||r.right>s.right+8||r.bottom>s.bottom+8) o.push('fora: '+a); t.slice(i+1).forEach(([b,q])=>{ const x=Math.min(r.right,q.right)-Math.max(r.left,q.left), y=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top); if(x>2&&y>2) o.push(a+' sobre '+b);});});
 if(document.documentElement.scrollWidth>innerWidth+1) o.push('rolagem lateral'); return o; }"""


def ok(cond, msg):
    if not cond:
        errs.append(msg)


def shot(pg, name, **k):
    if out:
        pg.screenshot(path=f"{out}/{name}.png", **k)


with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")

    def page(w, h, lang="pt-BR"):
        pg = b.new_context(viewport={"width": w, "height": h}, locale=lang).new_page()
        pg.on("pageerror", lambda e: errs.append(f"erro {str(e)[:200]}"))
        pg.on("console", lambda m: m.type == "error" and errs.append(f"console {m.text[:120]} {m.location.get('url')}"))
        return pg

    pg = page(1440, 900)
    pg.goto(base)
    pg.wait_for_timeout(1500)
    ok(pg.locator(".lst .t:visible").count() == DEMOS and pg.locator("#novos article:visible").count() == len(FORA), "galeria sem todos os projetos")
    ok(pg.evaluate("[...document.querySelectorAll('.t em span')].every(e=>e.textContent.length>40)"), "projeto sem leitura do gráfico")
    for i in (0, 3, 17, 31):
        i += len(FORA)
        pg.locator(".t").nth(i).scroll_into_view_if_needed()
        pg.locator(".t").nth(i).hover()
        pg.wait_for_timeout(1100)
        r = pg.evaluate("(()=>{const p=document.querySelector('#peek.on');if(!p)return null;const r=p.getBoundingClientRect();return [r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight,!/undefined|null/.test(p.textContent)]})()")
        ok(r and all(r), f"tooltip do cartão {i}: {r}")
        shot(pg, f"home-tip{i}")
    pg.mouse.move(2, 2)
    pg.evaluate("scrollTo(0,0)")
    pg.locator('[data-v="map"]').click()
    pg.wait_for_timeout(1500)
    ok(pg.locator(".map .t").count() == N, "mapa sem todos os projetos")
    errs += pg.evaluate(OVER)
    shot(pg, "home")
    pg.hover('.t[data-s="fraude-pix-realtime"]')
    pg.wait_for_timeout(600)
    ok(pg.locator("#peek.on").count() == 1, "prévia não abriu")
    shot(pg, "home-hover")
    for q, slug in (("quero reduzir fraude", "fraude-pix-realtime"), ("vender mais", None), ("perder clientes", "ai-customer-churn-predictor")):
        pg.fill("#q", q)
        pg.wait_for_timeout(1100)
        top = pg.locator(".t.top").get_attribute("data-s")
        ok(slug in (None, top), f"{q}: {top}")
        errs += [f"{q}: {x}" for x in pg.evaluate(OVER)]
        shot(pg, "home-" + q.split()[-1])
    pg.fill("#q", "xyzxyz")
    pg.wait_for_timeout(300)
    ok("Nada" in pg.inner_text("#msg"), "sem aviso de busca vazia")
    for i in (1, 2, 3, 4):
        pg.locator(".fl button").nth(i).click()
        pg.wait_for_timeout(1000)
        errs += [f"área {i}: {x}" for x in pg.evaluate(OVER)]
    shot(pg, "home-area")
    pg.locator('[data-v="list"]').click()
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    ok(pg.locator(".lst .t:visible").count() == DEMOS and pg.locator("#novos article:visible").count() == len(FORA), "lista sem todos os projetos")
    pg.locator('[data-v="map"]').click()
    for lang in ("es", "en"):
        pg.locator(f'[data-l="{lang}"]').click()
        pg.wait_for_timeout(1000)
        errs += [f"{lang}: {x}" for x in pg.evaluate(OVER)]
    pg.locator("#th").click()
    pg.wait_for_timeout(300)
    shot(pg, "home-en-dark", full_page=True)
    for w, h in ((1920, 1000), (1024, 768), (900, 1100)):
        pg.set_viewport_size({"width": w, "height": h})
        pg.wait_for_timeout(1200)
        errs += [f"{w}px: {x}" for x in pg.evaluate(OVER)]
        shot(pg, f"home-{w}")
    pg = page(375, 812)
    pg.goto(base)
    pg.wait_for_timeout(700)
    errs += [f"celular: {x}" for x in pg.evaluate(OVER)]
    shot(pg, "home-375")
    pg.fill("#q", "evitar quebras")
    pg.press("#q", "Enter")
    pg.wait_for_timeout(900)
    shot(pg, "home-375-busca")
    first = pg.locator(".t:visible").first.get_attribute("data-s")
    ok(first == "manutencao-preditiva-frota", f"celular, busca: {first}")
    pg = page(1280, 860, "en-US")
    pg.goto(base)
    pg.wait_for_timeout(1300)
    ok(pg.evaluate("document.documentElement.lang") == "en", "não detectou inglês")
    pg.locator('.t[data-s="otimizacao-last-mile"]').click()
    pg.wait_for_selector(".card svg")
    pg.wait_for_timeout(500)
    ok(pg.locator(".more li").count() == 3, "sem projetos ligados")
    pg.locator(".all").click()
    ok(pg.locator(".menu li").count() == N, "menu sem todos os projetos")
    shot(pg, "menu")
    pg.fill(".menu input", "hospital")
    pg.press(".menu input", "Enter")
    pg.wait_for_url("**/saude-deteccao-doencas-imagem/")
    b.close()
print("\n".join(dict.fromkeys(errs)) or "ok página inicial")
sys.exit(bool(errs))
