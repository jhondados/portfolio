"""Abre cada demo no Edge, mexe nos controles e procura erros. Com --previews, grava as imagens dos cartões (--no-check só grava)."""
import json
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent.parent


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


Quiet.extensions_map[".js"] = "text/javascript"
srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}"
args = [a for a in sys.argv[1:] if not a.startswith("--")]
shots, out = "--previews" in sys.argv, next((a[6:] for a in sys.argv if a.startswith("--out=")), None)
slugs = args or sorted(p.parent.name for p in ROOT.glob("demos/*/demo.js"))
CLOSE = {p["s"]: p.get("v", 1) for p in json.loads((ROOT / "data/catalog.json").read_text(encoding="utf-8"))["items"]}
PROBE = """() => { const t=document.body.innerText, o=[]; if(/^(false|true|null)$/m.test(document.querySelector('.bar')?.innerText||'')) o.push('palavra solta no topo'); if(document.documentElement.lang==='pt-BR') document.querySelectorAll('.kpi:not(.hit)>span').forEach(e=>o.push('indicador sem explicação: '+e.textContent)); if(/NaN|undefined|Infinity|\\[object/.test(t)) o.push('texto: '+t.match(/.{0,40}(NaN|undefined|Infinity|\\[object).{0,30}/)[0]);
 document.querySelectorAll('svg *').forEach(e=>{for(const a of e.attributes) if(/NaN|undefined|Infinity/.test(a.value)&&o.length<4) o.push('svg '+e.tagName+' '+a.name);});
 if(document.querySelector(".bar nav")&&document.querySelector(".bar nav").getBoundingClientRect().right>innerWidth+1) o.push("topo cortado"); if(document.documentElement.scrollWidth>innerWidth+1) o.push('rolagem lateral '+document.documentElement.scrollWidth); if(!document.querySelector('.card svg,.card canvas,.card .flow')) o.push('sem gráfico'); return o; }"""
CLIP = """() => { let o=[]; document.querySelectorAll('.card svg text').forEach(t=>{const s=t.closest('svg').getBoundingClientRect(),r=t.getBoundingClientRect(); if(r.width&&(r.left<s.left-3||r.right>s.right+3)) o.push(t.textContent.slice(0,24));}); return [...new Set(o)].slice(0,5); }"""
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    for slug in slugs:
        errs = []
        for w, h in () if "--no-check" in sys.argv else ((1280, 900), (375, 812)):
            pg = b.new_page(viewport={"width": w, "height": h}, reduced_motion=None if "--motion" in sys.argv else "reduce")
            pg.on("pageerror", lambda e: errs.append(f"erro {str(e)[:160]}"))
            pg.on("console", lambda m: m.type == "error" and errs.append(f"console {m.text[:120]}"))
            pg.goto(f"{base}/demos/{slug}/")
            try:
                pg.wait_for_selector(".card svg,.card canvas", timeout=15000)
            except Exception:
                errs.append("não abriu")
                pg.close()
                break
            pg.wait_for_timeout(350)
            errs += [f"{w}px {x}" for x in pg.evaluate(PROBE)] + [f"{w}px cortado: {x}" for x in pg.evaluate(CLIP)]
            if out:
                pg.screenshot(path=f"{out}/{slug}-{w}.png", full_page=True)
            for k in range(1, pg.locator(".tabs button").count()):  # abas calculadas ao abrir
                t0 = time.time()
                pg.locator(".tabs button").nth(k).click()
                pg.wait_for_timeout(250)
                if time.time() - t0 > 4.5:
                    errs.append(f"{w}px aba {k + 1} demorou {time.time() - t0:.1f} s")
                errs += [f"{w}px aba {k + 1}: {x}" for x in pg.evaluate(PROBE)] + [f"{w}px aba {k + 1} cortado: {x}" for x in pg.evaluate(CLIP)]
                if out:
                    pg.screenshot(path=f"{out}/{slug}-{w}-{k + 1}.png", full_page=True)
            if w == 1280:
                pg.evaluate("""() => { document.querySelectorAll('input[type=range]').forEach(i=>{for(const v of [i.min,i.max]){i.value=v;i.dispatchEvent(new Event('input'));}});
                  document.querySelectorAll('select').forEach(s=>{[...s.options].forEach((_,k)=>{s.selectedIndex=k;s.dispatchEvent(new Event('change'));});}); }""")
                for i in range(pg.locator(".tabs button").count() or 1):  # todos os botões visíveis de cada aba
                    pg.evaluate("""async i => { const t=document.querySelectorAll('.tabs button')[i]; t&&t.click(); await new Promise(r=>setTimeout(r,60));
                      for(const b of [...document.querySelectorAll('.card button, tr.go')].filter(b=>b.offsetParent).slice(0,40)){ if(b.isConnected)b.click(); await new Promise(r=>setTimeout(r,8)); } }""", i)
                pg.wait_for_timeout(300)
                errs += [f"após clicar: {x}" for x in pg.evaluate(PROBE) if x != "sem gráfico"]
            pg.close()
        if shots and not errs:
            pg = b.new_page(viewport={"width": 1120, "height": 700}, device_scale_factor=2)
            pg.goto(f"{base}/demos/{slug}/?shot&theme=light")
            pg.wait_for_selector(".card svg,.card canvas")
            pg.wait_for_timeout(900)
            png = pg.screenshot()
            from io import BytesIO

            from PIL import Image, ImageChops

            im, d = Image.open(BytesIO(png)).convert("RGB"), ROOT / "assets/previews"
            im.resize((2000, 1250), Image.LANCZOS).save(d / f"{slug}.webp", quality=86, method=5)
            im.resize((1200, 750), Image.LANCZOS).save(d / f"{slug}.jpg", quality=82, optimize=True)
            pg.set_viewport_size({"width": 470, "height": 900})
            pg.add_style_tag(content="""svg text{display:none}svg[aria-label^=Fatura] text{display:inline}[clip-path] path[fill=none]{stroke-width:4.5px}.card pre{max-height:270px;overflow:hidden;font-size:15px}""")
            pg.wait_for_timeout(350)
            cd = pg.locator(".card").nth(CLOSE.get(slug, 1) - 1)
            im = Image.open(BytesIO(cd.locator("pre,canvas,svg").first.screenshot())).convert("RGB")
            fundo = im.getpixel((1, im.height // 2))
            if CLOSE.get(slug) != 0:  # corta a margem vazia para o desenho ocupar a miniatura
                dif = ImageChops.difference(im, Image.new("RGB", im.size, fundo)).convert("L").point(lambda v: 255 * (v > 26))
                x0, y0, x1, y1 = dif.getbbox() or (0, 0, *im.size)
                im = im.crop((max(0, x0 - 16), max(0, y0 - 16), min(im.width, x1 + 16), min(im.height, y1 + 16)))
                k = min(918 / im.width, 558 / im.height)
                im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            bg = Image.new("RGB", (960, 600), fundo)
            im.thumbnail((918, 558), Image.LANCZOS)
            bg.paste(im, ((960 - im.width) // 2, (600 - im.height) // 2))
            bg.save(d / f"{slug}-s.webp", quality=84, method=5)
            pg.close()
        bad += bool(errs)
        print(("FALHOU " if errs else "ok     ") + slug, "; ".join(dict.fromkeys(errs)))
    b.close()
sys.exit(bool(bad))
