"""Chama uma ferramenta de um servidor MCP e mostra a conversa. Serve para os exercícios da teoria.

Uso: python models/mcp_teste.py mcp_server.py                                      (lista as ferramentas)
     python models/mcp_teste.py mcp_server.py consultar_estoque produto=caderno    (chama uma ferramenta)
     python models/mcp_teste.py mcp_server.py --versao 2026-07-28                  (pede outra versão do protocolo)
"""
import json
import subprocess
import sys
from pathlib import Path


def valor(texto):
    try:
        return json.loads(texto)
    except ValueError:
        return texto


args = sys.argv[1:]
if not args:
    sys.exit(__doc__)
versao = "2025-06-18"
if "--versao" in args:
    i = args.index("--versao")
    versao = args[i + 1]
    del args[i:i + 2]
p = subprocess.Popen([sys.executable, str(Path(__file__).parent / args[0])], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, encoding="utf-8")
n = 0


def envia(metodo, params=None, aviso=False):
    global n
    m = {"jsonrpc": "2.0", "method": metodo, "params": params or {}}
    if not aviso:
        n += 1
        m["id"] = n
    print("->", json.dumps(m, ensure_ascii=False))
    p.stdin.write(json.dumps(m, ensure_ascii=False) + "\n")
    p.stdin.flush()
    while not aviso:
        linha = p.stdout.readline()
        if not linha:
            sys.exit("O servidor fechou. Rode-o sozinho para ver o erro.")
        print("<-", linha.strip()[:900])
        try:
            r = json.loads(linha)
        except ValueError:
            print("   Esta linha não é uma mensagem. Há um print solto no servidor.")
            continue
        if r.get("id") == n:
            return r


envia("initialize", {"protocolVersion": versao, "capabilities": {}, "clientInfo": {"name": "teste", "version": "1.0"}})
envia("notifications/initialized", aviso=True)
if len(args) > 1:
    envia("tools/call", {"name": args[1], "arguments": {k: valor(v) for k, v in (a.split("=", 1) for a in args[2:])}})
else:
    envia("tools/list")
p.terminate()
