"""Opens the MCP server over stdio, talks JSON-RPC and records the real messages. English version of ../mcp_session.py."""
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


send("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "demo", "version": "1.0"}}, label="Open the session")
send("notifications/initialized", note=True, label="Confirm the opening")
send("tools/list", {}, label="Discover the tools")
send("resources/list", {}, label="Discover the resources")
send("prompts/list", {}, label="Discover the prompts")
for prod in ("notebook", "backpack", "pencil case", "sneakers"):
    send("tools/call", {"name": "check_stock", "arguments": {"product": prod}}, label=f"Check stock: {prod}")
for cep, w in (("01310-100", 1.5), ("69005-070", 1.5)):
    send("tools/call", {"name": "calculate_shipping", "arguments": {"postal_code": cep, "weight_kg": w}}, label=f"Calculate shipping: {cep}")
send("tools/call", {"name": "calculate_shipping", "arguments": {"postal_code": "01310-100", "weight_kg": "heavy"}}, label="Shipping with an invalid weight")
send("resources/read", {"uri": "store://exchange-policy"}, label="Read the exchange policy")
send("prompts/get", {"name": "reply_to_customer", "arguments": {"subject": "exchanging a backpack"}}, label="Ask for a reply template")
p.stdin.close()
p.terminate()
(HERE.parents[1] / "data/mcp.en.json").write_text(json.dumps(log, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
for e in log:
    print(e["label"], e.get("ms"), json.dumps(e.get("response", {}), ensure_ascii=False)[:170])
