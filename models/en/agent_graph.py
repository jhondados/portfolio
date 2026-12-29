"""Runs a team of agents on LangGraph and records every step. English version of ../agent_graph.py.

Routing uses rules, with no language model, so that the run is repeatable.
The graph, the state, the checkpoints and the pause for human approval come from LangGraph.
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

ORDERS = {"4821": {"customer": "Ana", "total": 389.9, "status": "delivered", "days": 12}, "5177": {"customer": "Rui", "total": 1290.0, "status": "delivered", "days": 4}, "6010": {"customer": "Bia", "total": 74.5, "status": "on the way", "days": 1}}
SALES = {"Website": [412, 398, 441, 310], "App": [288, 301, 322, 347], "Physical store": [190, 184, 176, 181]}
POLICY = {"returns": "Returns within 30 days of delivery. Above R$ 500, a person approves.", "delivery": "Delivery within 5 business days to state capitals."}


class State(TypedDict):
    request: str
    plan: list[str]
    facts: Annotated[list[str], operator.add]
    retries: int
    action: dict
    answer: str
    review: str


def supervisor(s):
    if s.get("review") == "redo":
        return {"plan": ["writer"], "review": ""}
    if not s.get("plan") and not s.get("facts"):
        t = s["request"].lower()
        plan = []
        if re.search(r"order \d+", t):
            plan.append("orders")
        if "return" in t or "refund" in t or "delivery" in t:
            plan.append("policies")
        if "channel" in t or "sales" in t:
            plan.append("sales")
        if "return" in t or "refund" in t:
            plan.append("finance")
        return {"plan": plan + ["writer"]}
    return {}


def route(s):
    return s["plan"][0] if s["plan"] else END


def orders(s):
    n = re.search(r"order (\d+)", s["request"].lower())[1]
    o = ORDERS.get(n)
    fact = f"Order {n}: R$ {o['total']:.2f}, {o['status']}, {o['days']} days" if o else f"Order {n} does not exist"
    return {"facts": [fact], "plan": s["plan"][1:] if o else ["writer"], "action": {"order": n, **o} if o else {}}


def policies(s):
    key = "returns" if "return" in s["request"].lower() or "refund" in s["request"].lower() else "delivery"
    return {"facts": ["Policy: " + POLICY[key]], "plan": s["plan"][1:]}


def sales(s):
    if s.get("retries", 0) == 0:  # simulated failure on the first call
        return {"retries": 1, "facts": ["Error: the sales database did not answer in time"]}
    drop = {k: v[3] / v[2] - 1 for k, v in SALES.items()}
    worst = min(drop, key=drop.get)
    return {"facts": [f"{worst} fell {abs(drop[worst]) * 100:.1f}% last week ({SALES[worst][2]} to {SALES[worst][3]} orders)"], "plan": s["plan"][1:]}


def finance(s):
    a = s["action"]
    if a["days"] > 30 or a["status"] != "delivered":
        return {"facts": ["Refund denied by the policy"], "plan": s["plan"][1:]}
    if a["total"] > 500:
        if interrupt({"question": f"Approve the refund of R$ {a['total']:.2f} for order {a['order']}?"}) != "approve":
            return {"facts": ["Refund refused by a person"], "plan": s["plan"][1:]}
    return {"facts": [f"Refund of R$ {a['total']:.2f} recorded"], "plan": s["plan"][1:]}


def writer(s):
    good = [f for f in s["facts"] if not f.startswith("Error")]
    if not good:
        return {"answer": "I did not find data to answer safely. I will hand this over to a person.", "plan": []}
    done = s.get("answer")
    text = ". ".join(f.rstrip(".") for f in good if not f.startswith("Policy") or done) + "."
    return {"answer": text, "plan": []}


def reviewer(s):
    needs = any(f.startswith("Policy") for f in s["facts"])
    ok = not needs or "Policy" in s["answer"]
    return {"review": "ok" if ok else "redo"}


NODES = {"supervisor": supervisor, "orders": orders, "policies": policies, "sales": sales, "finance": finance, "writer": writer, "reviewer": reviewer}
g = StateGraph(State)
for name, fn in NODES.items():
    g.add_node(name, fn)
g.add_edge(START, "supervisor")
g.add_conditional_edges("supervisor", route, ["orders", "policies", "sales", "finance", "writer", END])
for n in ("orders", "policies", "sales", "finance"):
    g.add_edge(n, "supervisor")
g.add_edge("writer", "reviewer")
g.add_conditional_edges("reviewer", lambda s: "supervisor" if s["review"] == "redo" else END, ["supervisor", END])
app = g.compile(checkpointer=InMemorySaver())


def record(thread, payload, steps):
    cfg = {"configurable": {"thread_id": thread}, "recursion_limit": 30}
    t0 = time.perf_counter()
    for ev in app.stream(payload, cfg, stream_mode="updates"):
        ms = (time.perf_counter() - t0) * 1000
        t0 = time.perf_counter()
        for node, up in ev.items():
            if node == "__interrupt__":
                steps.append({"node": "human", "pause": up[0].value["question"], "ms": round(ms, 2)})
            else:
                steps.append({"node": node, "update": {k: v for k, v in (up or {}).items()}, "ms": round(ms, 2)})
    snap = app.get_state(cfg)
    return {"steps": steps, "final": snap.values, "checkpoints": len(list(app.get_state_history(cfg)))}


CASES = [("large-refund", "I want a refund for order 5177"), ("simple-refund", "I want to return order 4821"), ("sales", "Which sales channel fell the most this week?"), ("missing", "I want a refund for order 9999"), ("off-topic", "What is the weather forecast for tomorrow?")]
out = []
for key, text in CASES:
    r = record(key, {"request": text}, [])
    case = {"id": key, "request": text}
    if r["steps"][-1]["node"] == "human":
        for choice in ("approve", "refuse"):
            t = f"{key}-{choice}"
            first = record(t, {"request": text}, [])
            case[choice] = record(t, Command(resume=choice), first["steps"])
    else:
        case["run"] = r
    out.append(case)
gr = app.get_graph()
data = {"cases": out, "nodes": list(gr.nodes), "edges": [[e.source, e.target, bool(e.conditional)] for e in gr.edges]}
(Path(__file__).parents[2] / "data/agentes.en.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
for c in out:
    for k in ("run", "approve", "refuse"):
        if k in c:
            print(c["id"], k, "→".join(s["node"] for s in c[k]["steps"]), "|", c[k]["final"]["answer"], "|", c[k]["checkpoints"])
