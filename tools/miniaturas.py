"""Grava a miniatura de cada projeto: o gráfico principal com título, rótulos e eixos. A leitura de cada gráfico fica em data/leituras.json."""
import json
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent.parent
SimpleHTTPRequestHandler.log_message = lambda *a: None
SimpleHTTPRequestHandler.extensions_map[".js"] = "text/javascript"
srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ITEMS = {p["s"]: p.get("v", 1) for p in json.loads((ROOT / "data/catalog.json").read_text(encoding="utf-8"))["items"]}
CSS = """body{background:#fff!important}body::before,body::after,.smoke{display:none!important}.card::before,.card::after{display:none!important}.card{border:0!important;box-shadow:none!important;border-radius:0!important;background:#fff!important;padding:14px 16px!important}.card .ctl,.card .say,.card .link,.card .i,.card .chaos,.card p.k,.card .tw,.card button{display:none!important}
.card header{margin-bottom:8px!important}.card h2{font-size:19px!important}.card header p{font-size:13.5px!important}.card pre{max-height:250px;overflow:hidden;font-size:13px}"""
W, H = 480, 360
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    for slug in sys.argv[1:] or ITEMS:
        pg = b.new_page(viewport={"width": W + 40, "height": 1400}, device_scale_factor=2)
        pg.goto(f"http://127.0.0.1:{srv.server_port}/demos/{slug}/?shot&theme=light")
        pg.wait_for_selector(".card svg,.card canvas")
        card = pg.locator(".card").nth(max(ITEMS[slug], 1) - 1)
        pg.add_style_tag(content=CSS)
        pg.wait_for_timeout(1300)
        im = Image.open(BytesIO(card.screenshot())).convert("RGB")
        im.thumbnail((W * 2, H * 2), Image.LANCZOS)
        bg = Image.new("RGB", (W * 2, H * 2), "#fff")
        bg.paste(im, ((W * 2 - im.width) // 2, (H * 2 - im.height) // 2))
        bg.save(ROOT / f"assets/previews/{slug}-r.webp", quality=88, method=5)
        print(slug, im.size)
        pg.close()
    b.close()
