"""Abre o servidor MCP por stdio, conversa em JSON-RPC e grava as mensagens reais."""
import json
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).parent
p = subprocess.Popen([sys.executable, str(HERE / "mcp_server.py")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, encoding="utf-8")
log, n = [], 0


def send(method, params=None, note=False, label=""):
    global n
    msg = {"jsonrpc": "2.0", "method": method}
    if not note:
        n += 1
        msg["id"] = n
    if params is not None:
        msg["params"] = params
    t = time.perf_counter()
    p.stdin.write(json.dumps(msg, ensure_ascii=False) + "\n")
    p.stdin.flush()
    entry = {"label": label, "request": msg}
    while not note:
        r = json.loads(p.stdout.readline())
        if r.get("id") == n:
            entry["response"], entry["ms"] = r, round((time.perf_counter() - t) * 1000, 2)
            break
    log.append(entry)
    return entry.get("response")


send("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "demo", "version": "1.0"}}, label="Abrir a sessão")
send("notifications/initialized", note=True, label="Confirmar a abertura")
send("tools/list", {}, label="Descobrir as ferramentas")
send("resources/list", {}, label="Descobrir os recursos")
send("prompts/list", {}, label="Descobrir os prompts")
for prod in ("caderno", "mochila", "estojo", "tênis"):
    send("tools/call", {"name": "consultar_estoque", "arguments": {"produto": prod}}, label=f"Consultar estoque: {prod}")
for cep, w in (("01310-100", 1.5), ("69005-070", 1.5)):
    send("tools/call", {"name": "calcular_frete", "arguments": {"cep": cep, "peso_kg": w}}, label=f"Calcular frete: CEP {cep}")
send("tools/call", {"name": "calcular_frete", "arguments": {"cep": "01310-100", "peso_kg": "pesado"}}, label="Frete com peso inválido")
send("resources/read", {"uri": "loja://politica-de-troca"}, label="Ler a política de troca")
send("prompts/get", {"name": "resposta_ao_cliente", "arguments": {"assunto": "troca de mochila"}}, label="Pedir um modelo de resposta")
p.stdin.close()
p.terminate()
(HERE.parent / "data/mcp.json").write_text(json.dumps(log, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
for e in log:
    print(e["label"], e.get("ms"), json.dumps(e.get("response", {}), ensure_ascii=False)[:170])
