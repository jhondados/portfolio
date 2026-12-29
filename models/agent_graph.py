"""Executa um time de agentes no LangGraph e grava cada passo.

O roteamento usa regras, sem modelo de linguagem, para a execução ser repetível.
O grafo, o estado, os checkpoints e a pausa para aprovação humana são do LangGraph.
"""
import json
import operator
import re
import time
from pathlib import Path
from typing import Annotated, TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

ORDERS = {"4821": {"cliente": "Ana", "total": 389.9, "status": "entregue", "dias": 12}, "5177": {"cliente": "Rui", "total": 1290.0, "status": "entregue", "dias": 4}, "6010": {"cliente": "Bia", "total": 74.5, "status": "em rota", "dias": 1}}
SALES = {"Site": [412, 398, 441, 310], "Aplicativo": [288, 301, 322, 347], "Loja física": [190, 184, 176, 181]}
POLICY = {"devolucao": "Devolução em até 30 dias após a entrega. Acima de R$ 500, uma pessoa aprova.", "entrega": "Entrega em até 5 dias úteis para capitais."}


class State(TypedDict):
    pedido: str
    plano: list[str]
    fatos: Annotated[list[str], operator.add]
    tentativas: int
    acao: dict
    resposta: str
    revisao: str


def supervisor(s):
    if s.get("revisao") == "refazer":
        return {"plano": ["redator"], "revisao": ""}
    if not s.get("plano") and not s.get("fatos"):
        t = s["pedido"].lower()
        plan = []
        if re.search(r"pedido \d+", t):
            plan.append("pedidos")
        if "devol" in t or "reembols" in t or "entrega" in t:
            plan.append("politicas")
        if "canal" in t or "venda" in t:
            plan.append("vendas")
        if "devol" in t or "reembols" in t:
            plan.append("financeiro")
        return {"plano": plan + ["redator"]}
    return {}


def route(s):
    return s["plano"][0] if s["plano"] else END


def orders(s):
    n = re.search(r"pedido (\d+)", s["pedido"].lower())[1]
    o = ORDERS.get(n)
    fact = f"Pedido {n}: R$ {o['total']:.2f}, {o['status']}, {o['dias']} dias" if o else f"Pedido {n} não existe"
    return {"fatos": [fact], "plano": s["plano"][1:] if o else ["redator"], "acao": {"pedido": n, **o} if o else {}}


def policies(s):
    key = "devolucao" if "devol" in s["pedido"].lower() or "reembols" in s["pedido"].lower() else "entrega"
    return {"fatos": ["Política: " + POLICY[key]], "plano": s["plano"][1:]}


def sales(s):
    if s.get("tentativas", 0) == 0:  # falha simulada na primeira chamada
        return {"tentativas": 1, "fatos": ["Erro: a base de vendas não respondeu a tempo"]}
    drop = {k: v[3] / v[2] - 1 for k, v in SALES.items()}
    worst = min(drop, key=drop.get)
    return {"fatos": [f"{worst} caiu {abs(drop[worst]) * 100:.1f}% na última semana ({SALES[worst][2]} para {SALES[worst][3]} pedidos)"], "plano": s["plano"][1:]}


def finance(s):
    a = s["acao"]
    if a["dias"] > 30 or a["status"] != "entregue":
        return {"fatos": ["Reembolso negado pela política"], "plano": s["plano"][1:]}
    if a["total"] > 500:
        if interrupt({"pergunta": f"Aprovar reembolso de R$ {a['total']:.2f} do pedido {a['pedido']}?"}) != "aprovar":
            return {"fatos": ["Reembolso recusado por uma pessoa"], "plano": s["plano"][1:]}
    return {"fatos": [f"Reembolso de R$ {a['total']:.2f} registrado"], "plano": s["plano"][1:]}


def writer(s):
    good = [f for f in s["fatos"] if not f.startswith("Erro")]
    if not good:
        return {"resposta": "Não encontrei dados para responder com segurança. Vou passar para uma pessoa.", "plano": []}
    done = s.get("resposta")
    text = ". ".join(f.rstrip(".") for f in good if not f.startswith("Política") or done) + "."
    return {"resposta": text, "plano": []}


def reviewer(s):
    needs = any(f.startswith("Política") for f in s["fatos"])
    ok = not needs or "Política" in s["resposta"]
    return {"revisao": "ok" if ok else "refazer"}


NODES = {"supervisor": supervisor, "pedidos": orders, "politicas": policies, "vendas": sales, "financeiro": finance, "redator": writer, "revisor": reviewer}
g = StateGraph(State)
for name, fn in NODES.items():
    g.add_node(name, fn)
g.add_edge(START, "supervisor")
g.add_conditional_edges("supervisor", route, ["pedidos", "politicas", "vendas", "financeiro", "redator", END])
for n in ("pedidos", "politicas", "vendas", "financeiro"):
    g.add_edge(n, "supervisor")
g.add_edge("redator", "revisor")
g.add_conditional_edges("revisor", lambda s: "supervisor" if s["revisao"] == "refazer" else END, ["supervisor", END])
app = g.compile(checkpointer=InMemorySaver())


def record(thread, payload, steps):
    cfg = {"configurable": {"thread_id": thread}, "recursion_limit": 30}
    t0 = time.perf_counter()
    for ev in app.stream(payload, cfg, stream_mode="updates"):
        ms = (time.perf_counter() - t0) * 1000
        t0 = time.perf_counter()
        for node, up in ev.items():
            if node == "__interrupt__":
                steps.append({"node": "humano", "pause": up[0].value["pergunta"], "ms": round(ms, 2)})
            else:
                steps.append({"node": node, "update": {k: v for k, v in (up or {}).items()}, "ms": round(ms, 2)})
    snap = app.get_state(cfg)
    return {"steps": steps, "final": snap.values, "checkpoints": len(list(app.get_state_history(cfg)))}


CASES = [("reembolso-alto", "Quero o reembolso do pedido 5177"), ("reembolso-simples", "Quero devolver o pedido 4821"), ("vendas", "Qual canal de venda mais caiu esta semana?"), ("inexistente", "Quero o reembolso do pedido 9999"), ("fora", "Qual é a previsão do tempo amanhã?")]
out = []
for key, text in CASES:
    r = record(key, {"pedido": text}, [])
    case = {"id": key, "pedido": text}
    if r["steps"][-1]["node"] == "humano":
        for choice in ("aprovar", "recusar"):
            t = f"{key}-{choice}"
            first = record(t, {"pedido": text}, [])
            case[choice] = record(t, Command(resume=choice), first["steps"])
    else:
        case["run"] = r
    out.append(case)
gr = app.get_graph()
data = {"cases": out, "nodes": list(gr.nodes), "edges": [[e.source, e.target, bool(e.conditional)] for e in gr.edges]}
(Path(__file__).parent.parent / "data/agentes.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
for c in out:
    for k in ("run", "aprovar", "recusar"):
        if k in c:
            print(c["id"], k, "→".join(s["node"] for s in c[k]["steps"]), "|", c[k]["final"]["resposta"], "|", c[k]["checkpoints"])
