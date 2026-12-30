"""Mede dois servidores MCP reais por stdio: que erros passam, o que a mensagem ensina, tempo, tamanho e chamadas simultâneas.

Grava data/mcp_exp.json. Uso: python models/mcp_experiment.py
"""
import json
import random
import statistics as st
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).parent
SIT = ["Chamada certa", "Falta um campo", "Nome do campo trocado", "Campo inventado", "Tipo trocado", "Número em texto", "Valor fora do formato", "Valor impossível", "Ferramenta inexistente"]
CLASSES = ["Resposta certa", "Recusou e explicou", "Recusou sem explicar", "Aceitou o erro"]
FERR = ["consultar_estoque", "calcular_frete"]
SERV = ["Simples", "Rigoroso"]
# para cada situação, chamadas que um modelo poderia fazer e as pistas que uma boa mensagem de erro deveria trazer
CASOS = [
    [[{"produto": p} for p in ("caderno", "mochila", "estojo")], [{}], [{"nome": "caderno"}, {"Produto": "mochila"}, {"item": "estojo"}], [{"produto": "caderno", "urgente": True}, {"produto": "mochila", "cor": "azul"}], [{"produto": 123}, {"produto": ["caderno"]}, {"produto": None}], None, [{"produto": "Caderno"}, {"produto": "cadernos"}, {"produto": "tênis"}], [{"produto": ""}, {"produto": "?"}], [{"produto": "caderno"}]],
    [[{"cep": "01310-100", "peso_kg": 1.5}, {"cep": "69005070", "peso_kg": 4}, {"cep": "13010-000", "peso_kg": 0.3}], [{"cep": "01310-100"}, {"peso_kg": 2}], [{"CEP": "01310-100", "peso_kg": 2}, {"cep": "01310-100", "peso": 2}], [{"cep": "01310-100", "peso_kg": 2, "expresso": True}, {"cep": "69005-070", "peso_kg": 1, "seguro": 50}], [{"cep": "01310-100", "peso_kg": "pesado"}, {"cep": 1310100, "peso_kg": 2}, {"cep": "01310-100", "peso_kg": [2]}], [{"cep": "01310-100", "peso_kg": "1.5"}, {"cep": "69005-070", "peso_kg": "4"}], [{"cep": "São Paulo", "peso_kg": 2}, {"cep": "0131", "peso_kg": 2}, {"cep": "", "peso_kg": 1}], [{"cep": "01310-100", "peso_kg": -3}, {"cep": "01310-100", "peso_kg": 0}, {"cep": "69005-070", "peso_kg": 99999}], [{"cep": "01310-100", "peso_kg": 2}]],
]


class Cliente:
    def __init__(self, arq, *args):
        t = time.perf_counter()
        self.p = subprocess.Popen([sys.executable, str(HERE / arq), *map(str, args)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, encoding="utf-8")
        self.n = 0
        self.pede("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "medidor", "version": "1.0"}})
        self.escreve({"jsonrpc": "2.0", "method": "notifications/initialized"})
        self.abertura = (time.perf_counter() - t) * 1000

    def escreve(self, m):
        self.p.stdin.write(json.dumps(m, ensure_ascii=False) + "\n")
        self.p.stdin.flush()

    def varios(self, pedidos):
        """Envia todos de uma vez e espera todas as respostas."""
        ids, t, out = set(), time.perf_counter(), []
        for m, a in pedidos:
            self.n += 1
            ids.add(self.n)
            self.escreve({"jsonrpc": "2.0", "id": self.n, "method": m, "params": a})
        while ids:
            linha = self.p.stdout.readline()
            r = json.loads(linha)
            if r.get("id") in ids:
                ids.discard(r["id"])
                out.append((r, len(linha)))
        return out, (time.perf_counter() - t) * 1000

    def pede(self, m, a):
        out, ms = self.varios([(m, a)])
        return out[0][0], out[0][1], ms

    def fecha(self):
        self.p.stdin.close()
        self.p.terminate()
        self.p.wait()


def classe(sit, nome, args, r):
    res = r.get("result") or {}
    erro = "error" in r or res.get("isError")
    txt = json.dumps(r, ensure_ascii=False)
    if not erro:
        return 0 if sit in (0, 5) else 3
    if sit == 8:
        return 1 if nome in txt else 2
    corpo = txt.replace(f"Error executing tool {nome}", "")
    pistas = [*args, "produto", "peso_kg", "cep"] if sit != 6 or nome == FERR[1] else ["caderno, mochila"]
    return 1 if any(k in corpo.replace("Arguments", "") for k in pistas) else 2


def chamadas():
    fila = [(f, s, i % len(CASOS[f][s])) for f in range(2) for s in range(9) if CASOS[f][s] for i in range(42)]
    linhas, exemplos = [], {}
    cs = [Cliente("mcp_server.py"), Cliente("mcp_server_strict.py")]
    lista = [c.pede("tools/list", {})[0]["result"]["tools"] for c in cs]
    random.Random(3).shuffle(fila)
    for f, s, k in fila:
        nome = FERR[f] + ("s" if s == 8 else "")
        for v, c in enumerate(cs):
            a = CASOS[f][s][k]
            r, n, ms = c.pede("tools/call", {"name": nome, "arguments": a})
            linhas.append([v, f, s, k, classe(s, nome, a, r), round(ms, 2), n])
            exemplos.setdefault(f"{v}{f}{s}{k}", ((r.get("result") or {}).get("content") or [{"text": json.dumps(r.get("error"))}])[0].get("text", ""))
    for c in cs:
        c.fecha()
    return linhas, exemplos, lista


def medidas():
    med = lambda v: round(st.median(v), 2)  # noqa: E731
    catalogo = []
    for n in (0, 10, 25, 50, 100, 200):
        c = Cliente("mcp_bench_server.py", n)
        rs = [c.pede("tools/list", {}) for _ in range(12)]
        catalogo.append([n + 4, rs[0][1], med([r[2] for r in rs[2:]]), round(c.abertura)])
        if n == 0:
            tam = []
            for q in (1, 10, 100, 1000, 5000):
                x = [c.pede("tools/call", {"name": "listar", "arguments": {"linhas": q}}) for _ in range(20)]
                tam.append([q, x[0][1], med([r[2] for r in x[2:]])])
            juntas = []
            for modo in ("espera_travada", "espera_em_thread", "espera_async"):
                for q in (1, 2, 4, 8, 16, 32, 64):
                    juntas.append([modo, q, med([c.varios([("tools/call", {"name": modo, "arguments": {}})] * q)[1] for _ in range(3)])])
        c.fecha()
    return catalogo, tam, juntas


if __name__ == "__main__":
    t = time.time()
    linhas, exemplos, lista = chamadas()
    catalogo, tam, juntas = medidas()
    data = {"servidores": SERV, "ferramentas": FERR, "situacoes": SIT, "classes": CLASSES, "casos": CASOS, "campos": ["servidor", "ferramenta", "situacao", "variante", "classe", "ms", "letras"], "linhas": linhas, "exemplos": exemplos, "contratos": lista, "catalogo": catalogo, "tamanhos": tam, "simultaneas": juntas}
    (HERE.parent / "data/mcp_exp.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(linhas), "chamadas em", round(time.time() - t), "s")
    for v in range(2):
        print(SERV[v], [sum(r[0] == v and r[4] == k for r in linhas) for k in range(4)], "mediana ms", st.median(r[5] for r in linhas if r[0] == v))
        for s in range(9):
            print("  ", SIT[s], [[sum(r[0] == v and r[1] == f and r[2] == s and r[4] == k for r in linhas) for k in range(4)] for f in range(2)])
    print(catalogo, tam, juntas, sep="\n")
