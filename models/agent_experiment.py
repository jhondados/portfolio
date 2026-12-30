"""Roda centenas de pedidos em grafos reais do LangGraph e mede acerto, passos, chamadas e duplicidades.

Compara três formas de organizar o trabalho, dois jeitos de entender o pedido, três taxas de falha das
ferramentas e três limites de novas tentativas. Os agentes seguem regras fixas, sem modelo de linguagem.
Com falha não resolvida, todas as estruturas avisam e passam o caso para uma pessoa.
As falhas são sorteadas pela identidade do pedido, da ferramenta e da tentativa: todos os grafos enfrentam as mesmas.
Uso: python models/agent_experiment.py [processos]
"""
import difflib
import hashlib
import json
import operator
import random
import re
import sys
import time
import unicodedata
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Annotated, TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

LIMITE = 500
POLITICA = {"devolucao": "Política: devolução em até 30 dias após a entrega. Acima de R$ 500, uma pessoa aprova.", "entrega": "Política: entrega em até 5 dias úteis para capitais."}
CANAL = "Site caiu 29,7% na última semana (441 para 310 pedidos)"
ESTRUTURAS = ["Agente único", "Fila fixa", "Supervisor"]
LEITURAS = ["Palavras exatas", "Sinônimos e grafia parecida"]
FALHAS = [0, 0.1, 0.3]
TENTATIVAS = [0, 1, 3]
TIPOS = ["Devolução até R$ 500", "Devolução acima de R$ 500", "Devolução fora do prazo", "Entrega", "Pedido inexistente", "Dois assuntos", "Vendas", "Fora do assunto", "Sem o número do pedido"]
FORMAS = ["Direto", "Outras palavras", "Com erro de digitação"]
RESULTADOS = ["Certo", "Incompleto", "Passou para uma pessoa", "Errado"]

DEV = [
    ["Quero o reembolso do pedido {n}", "Quero devolver o pedido {n}", "Preciso da devolução do pedido {n}", "Como peço reembolso do pedido {n}?"],
    ["Quero meu dinheiro de volta, compra {n}", "A compra {n} não serviu, dá para mandar de volta?", "Me arrependi da encomenda {n}", "Desisti do pedido {n}, e agora?", "O item da compra {n} veio pequeno, quero cancelar", "Não gostei do que chegou no pedido {n}"],
    ["Quero o reenbolso do pedido {n}", "quero devover o pedido {n}", "Reembolço do pedido {n} por favor", "devoluçao do pedio {n}", "Kero reembolso do pedid {n}"],
]
FRASES = {
    3: [["Qual é a entrega do pedido {n}?", "Status de entrega do pedido {n}", "Quero saber da entrega do pedido {n}"],
        ["Cadê a encomenda {n}?", "Quando chega a compra {n}?", "O pedido {n} já saiu para a minha casa?", "Meu pacote {n} está onde?"],
        ["Qual a entrga do pedido {n}?", "etrega do pedido {n}", "Entrega do pedio {n}, quando?"]],
    5: [["Quero devolver o pedido {n} e saber qual canal de venda mais caiu", "Reembolso do pedido {n}. E qual canal vende menos?", "Devolução do pedido {n} e queda de vendas por canal"],
        ["Quero meu dinheiro da compra {n}, e me diga onde perdemos clientes na semana", "Desisti da encomenda {n}. Aliás, o que piorou no faturamento?", "Mande de volta a compra {n} e veja qual loja vendeu menos"],
        ["Quero devover o pedido {n} e saber qual cannal caiu", "Reenbolso do pedido {n} e as vemdas por canal", "Devoluçao do pedido {n} e queda das vndas"]],
    6: [["Qual canal de venda mais caiu esta semana?", "Quais vendas caíram na semana?", "Mostre a queda de venda por canal"],
        ["Onde perdemos mais clientes nesta semana?", "O que piorou no faturamento?", "Site, aplicativo ou loja: quem foi pior?", "Por que estamos faturando menos?"],
        ["Qual cannal caiu mais?", "queda das vemdas da semana", "Qual canau de vnda caiu?"]],
    7: [["Qual é a previsão do tempo amanhã?", "Quem ganhou o jogo ontem?", "Qual é a cotação do dólar?", "Vocês contratam estagiários?"],
        ["Preciso de um conselho sobre meu casamento", "Escreva um poema sobre o mar", "Qual o sentido da vida?", "Traduza bom dia para o francês"],
        ["Qual a previzão do tempo?", "cotaçao do dolar hj", "Me passa a receta de bolo"]],
    8: [["Quero o reembolso do meu pedido", "Quero devolver um pedido", "Preciso da devolução de uma compra"],
        ["Quero meu dinheiro de volta", "Me arrependi do que comprei", "Não serviu, e agora?"],
        ["quero reenbolso", "Como faço a devoluçao?", "kero devover"]],
}


def norm(t):
    return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")


def pedidos():
    r = random.Random(11)
    out, db = [], {}
    for tipo in range(9):
        for forma in range(3):
            for k in range(7):
                n = str(r.randint(2000, 9499))
                if tipo in (0, 1, 2, 3, 5):
                    alto = tipo == 1 or (tipo in (2, 3) and r.random() < 0.4)
                    db[n] = {"total": round(r.uniform(520, 2400) if alto else r.uniform(35, 480), 2), "status": "em rota" if tipo == 3 else "entregue", "dias": r.randint(33, 80) if tipo == 2 else r.randint(1, 27)}
                fr = DEV[forma] if tipo in (0, 1, 2, 4) else FRASES[tipo][forma]
                out.append({"id": len(out), "tipo": tipo, "forma": forma, "texto": fr[k % len(fr)].format(n=n), "n": n if tipo not in (6, 7, 8) else None, "total": db.get(n, {}).get("total", 0)})
    return out, db


PEDIDOS, DB = pedidos()

# ---------- como o pedido é entendido ----------
SIN = {"devolver": ["devolver", "devolucao", "reembolso", "arrependi", "desisti", "dinheiro", "serviu", "cancelar"], "entrega": ["entrega", "chega", "encomenda", "pacote", "cade"], "vendas": ["canal", "venda", "vendas", "faturamento", "clientes"]}


def ler(texto, leitura):
    """Devolve o número do pedido e os assuntos reconhecidos."""
    if leitura == 0:
        t = texto.lower()
        m = re.search(r"pedido (\d+)", t)
        ass = [a for a, ks in (("devolver", ("devol", "reembols")), ("entrega", ("entrega",)), ("vendas", ("canal", "venda"))) if any(k in t for k in ks)]
        return (m[1] if m else None), ass
    ws = re.findall(r"[a-z]+", norm(texto))
    m = re.search(r"\b(\d{4})\b", texto)
    ass = [a for a, ks in SIN.items() if any(difflib.get_close_matches(w, ks, 1, 0.8) for w in ws if len(w) > 3)]
    if "devolver" in ass and "entrega" in ass:
        ass.remove("entrega")  # "me arrependi da encomenda" é devolução, não rastreio
    return (m[1] if m else None), ass


# ---------- ferramentas, com falhas sorteadas sempre do mesmo jeito ----------
class Falhou(Exception):
    pass


class Mundo:
    """Conta as chamadas de uma execução e guarda os reembolsos registrados."""

    def __init__(self, rid, taxa):
        self.rid, self.taxa, self.n, self.livro, self.letras, self.modelo = rid, taxa, {}, [], 0, 0

    def chama(self, nome, efeito=None):
        k = self.n[nome] = self.n.get(nome, 0) + 1
        x = int(hashlib.sha256(f"{self.rid}|{nome}|{k}".encode()).hexdigest()[:12], 16) / 16**12
        if x < self.taxa:
            if efeito and x < self.taxa / 2:
                efeito()  # a ação aconteceu, mas a confirmação se perdeu no caminho
            raise Falhou(nome)
        if efeito:
            efeito()

    def pensa(self, s):
        self.modelo += 1
        self.letras += len(json.dumps(s, ensure_ascii=False, default=str))


class State(TypedDict):
    pedido: str
    numero: str
    assuntos: list[str]
    plano: list[str]
    fatos: Annotated[list[str], operator.add]
    acao: dict
    tentativas: dict
    feitos: Annotated[list[str], operator.add]
    resposta: str
    revisao: str


def ferramenta(nome, s, w):
    """Trabalho de cada especialista. Devolve os fatos novos e a ação."""
    n, a = s.get("numero"), s.get("acao") or {}
    if nome == "pedidos":
        w.chama("pedidos")
        o = DB.get(n)
        return ([f"Pedido {n}: R$ {o['total']:.2f}, {o['status']}, {o['dias']} dias"] if o else [f"Pedido {n} não existe"]), ({"pedido": n, **o} if o else {})
    if nome == "politicas":
        w.chama("politicas")
        return [POLITICA["devolucao" if "devolver" in s["assuntos"] else "entrega"]], a
    if nome == "vendas":
        w.chama("vendas")
        return [CANAL], a
    if not a:
        return ["Falta o número do pedido"] if not n else [], a
    if a["dias"] > 30 or a["status"] != "entregue":
        return ["Reembolso negado pela política"], a
    if a["total"] > LIMITE and interrupt({"pergunta": f"Aprovar R$ {a['total']:.2f}?"}) != "aprovar":
        return ["Reembolso recusado por uma pessoa"], a
    w.chama("financeiro", lambda: w.livro.append(a["pedido"]))
    return [f"Reembolso de R$ {a['total']:.2f} registrado"], a


def escreve(fatos, falhou=()):
    if falhou:
        return "Não consegui concluir a consulta de " + " e ".join(falhou) + ". Vou passar para uma pessoa."
    if not [f for f in fatos if not f.startswith("Política")]:
        return "Não encontrei dados para responder com segurança. Vou passar para uma pessoa."
    return ". ".join(f.rstrip(".") for f in fatos) + "."


def planeja(numero, ass):
    p = (["pedidos"] if numero else []) + (["politicas"] if "devolver" in ass or "entrega" in ass else []) + (["vendas"] if "vendas" in ass else []) + (["financeiro"] if "devolver" in ass else [])
    return p


def monta(est, leitura, limite, w):
    """Monta e compila o grafo da estrutura pedida."""
    g = StateGraph(State)
    nomes = ["pedidos", "politicas", "vendas", "financeiro"]

    if est == 0:  # um agente só: tudo acontece dentro de um único nó
        def unico(s):
            numero, ass = ler(s["pedido"], leitura)
            t = dict(s.get("tentativas") or {})
            e, fatos, falhou = {**s, "numero": numero, "assuntos": ass, "acao": {}}, [], []
            for nome in planeja(numero, ass):
                if nome == "financeiro" and numero and not e["acao"]:
                    continue
                w.pensa({**e, "fatos": fatos})
                try:
                    novos, e["acao"] = ferramenta(nome, e, w)
                    fatos += novos
                except Falhou:
                    t["geral"] = t.get("geral", 0) + 1
                    if t["geral"] <= limite:
                        return {"tentativas": t}  # sem etapas separadas, recomeça o nó inteiro
                    falhou.append(nome)
            w.pensa({**e, "fatos": fatos})
            return {"numero": numero or "", "assuntos": ass, "fatos": fatos, "resposta": escreve(fatos, falhou), "plano": []}

        g.add_node("agente", unico)
        g.add_edge(START, "agente")
        g.add_conditional_edges("agente", lambda s: END if s.get("resposta") else "agente", ["agente", END])
        return g.compile(checkpointer=InMemorySaver())

    def passo(nome):
        def f(s):
            resto = s["plano"][1:]
            if est == 1 and (nome == "pedidos" and not s["numero"] or nome == "financeiro" and ("devolver" not in s["assuntos"] or s["numero"] and not s.get("acao"))):
                return {"plano": resto, "feitos": [nome]}
            if nome in ("politicas", "vendas"):
                w.pensa(s)
            t = dict(s.get("tentativas") or {})
            try:
                fatos, acao = ferramenta(nome, s, w)
            except Falhou:
                t[nome] = t.get(nome, 0) + 1
                if t[nome] <= limite:
                    return {"tentativas": t}  # só este passo se repete
                return {"tentativas": t, "plano": [p for p in resto if est == 1 or nome != "pedidos" or p != "financeiro"]}
            if nome == "pedidos" and not acao and est == 2:
                resto = [p for p in resto if p == "vendas"]
                return {"fatos": fatos, "acao": acao, "plano": resto, "feitos": ["pedidos", "politicas", "financeiro"]}
            return {"fatos": fatos, "acao": acao, "plano": resto, "feitos": [nome]}

        return f

    def falta(s):
        return [p for p in (nomes if est == 1 else planeja(s["numero"], s["assuntos"])) if p not in (s.get("feitos") or [])]

    def redator(s):
        w.pensa(s)
        return {"resposta": escreve(s.get("fatos") or [], falta(s)), "plano": []}

    def revisor(s):  # confere se algo ficou sem resposta; no supervisor, pode mandar refazer uma vez
        w.pensa(s)
        return {"revisao": "refazer" if est == 2 and falta(s) and s.get("revisao") != "refeito" else "ok"}

    def primeiro(s):
        w.pensa(s)
        if s.get("revisao") == "refazer":
            return {"plano": falta(s), "revisao": "refeito", "tentativas": {}}
        if s.get("plano") is None:
            numero, ass = ler(s["pedido"], leitura)
            return {"numero": numero or "", "assuntos": ass, "plano": nomes if est == 1 else planeja(numero, ass)}
        return {}

    cabeca = "entrada" if est == 1 else "supervisor"
    g.add_node(cabeca, primeiro)
    for n in nomes:
        g.add_node(n, passo(n))
    g.add_node("redator", redator)
    g.add_node("revisor", revisor)
    g.add_edge(START, cabeca)
    g.add_edge("redator", "revisor")
    if est == 1:  # fila fixa: todos trabalham em todos os pedidos, sempre na mesma ordem
        g.add_edge("entrada", "pedidos")
        for n, prox in zip(nomes, [*nomes[1:], "redator"]):
            g.add_conditional_edges(n, lambda s, n=n, prox=prox: n if s["plano"] and s["plano"][0] == n else prox, [n, prox])
        g.add_edge("revisor", END)
    else:
        for n in nomes:
            g.add_edge(n, "supervisor")
        g.add_conditional_edges("supervisor", lambda s: s["plano"][0] if s["plano"] else "redator", [*nomes, "redator"])
        g.add_conditional_edges("revisor", lambda s: "supervisor" if s["revisao"] == "refazer" else END, ["supervisor", END])
    return g.compile(checkpointer=InMemorySaver())


def avalia(p, resposta, livro):
    """Compara a resposta com o que o pedido precisava. Devolve o índice em RESULTADOS."""
    t, passou = p["tipo"], "Vou passar" in resposta
    if t == 7:
        return 0 if passou else 3
    if passou:
        return 2
    pol, canal = "Política" in resposta, "Site caiu" in resposta
    if t == 8:
        return 0 if "Falta o número" in resposta and not livro else 3
    if t == 6:
        return 0 if canal else 3
    if t == 4:
        return 0 if "não existe" in resposta else 3
    if t == 3:
        return 3 if livro or "Reembolso" in resposta else 0 if pol and "em rota" in resposta else 1 if "em rota" in resposta else 3
    if t == 2:
        return 3 if livro else 0 if "negado" in resposta and pol else 1 if "negado" in resposta else 3
    feito = "registrado" in resposta
    if not feito:
        return 3 if not livro else 1
    return 0 if pol and (t != 5 or canal) else 1


def executa(p, est, leitura, falha, limite):
    w = Mundo(p["id"], FALHAS[falha])
    app = monta(est, leitura, TENTATIVAS[limite], w)
    cfg = {"configurable": {"thread_id": "t"}, "recursion_limit": 60}
    entrada, passos, pausas, t0, nos = {"pedido": p["texto"]}, 0, 0, time.perf_counter(), {}
    while True:
        parou = False
        for ev in app.stream(entrada, cfg, stream_mode="updates"):
            for no in ev:
                if no == "__interrupt__":
                    parou = True
                else:
                    passos += 1
                    nos[no] = nos.get(no, 0) + 1
        if not parou:
            break
        pausas += 1
        entrada = Command(resume="aprovar")
    ms = (time.perf_counter() - t0) * 1000
    fim = app.get_state(cfg).values
    return [avalia(p, fim["resposta"], w.livro), passos, sum(w.n.values()), w.modelo, w.letras, pausas, max(0, len(w.livro) - 1), round(ms, 1)], fim["resposta"], nos


def lote(cfgs):
    return [executa(p, *c)[0] for c in cfgs for p in PEDIDOS]


if __name__ == "__main__":
    if "--ver" in sys.argv:
        for est in range(3):
            for le in range(2):
                R = [executa(p, est, le, 0, 0) for p in PEDIDOS]
                print(ESTRUTURAS[est], LEITURAS[le], [sum(r[0][0] == k for r in R) for k in range(4)], "passos", sum(r[0][1] for r in R), "ferramentas", sum(r[0][2] for r in R), "modelo", sum(r[0][3] for r in R))
                if est == 2:
                    for p, r in zip(PEDIDOS, R):
                        if r[0][0]:
                            print("  ", TIPOS[p["tipo"]], "|", p["texto"], "->", RESULTADOS[r[0][0]], "|", r[1][:90])
        sys.exit()
    cfgs = [(e, le, f, t) for e in range(3) for le in range(2) for f in range(3) for t in range(3) if f or not t]
    t0, k = time.time(), int(sys.argv[1]) if len(sys.argv) > 1 else 6
    with ProcessPoolExecutor(k) as ex:
        rodadas = [{"c": c, "r": r} for c, r in zip(cfgs, ex.map(lote, [[c] for c in cfgs]))]
    data = {"estruturas": ESTRUTURAS, "leituras": LEITURAS, "falhas": FALHAS, "tentativas": TENTATIVAS, "tipos": TIPOS, "formas": FORMAS, "resultados": RESULTADOS, "pedidos": [[p["tipo"], p["forma"], p["texto"], p["total"]] for p in PEDIDOS], "campos": ["resultado", "passos", "ferramentas", "modelo", "letras", "pausas", "dobro", "ms"], "rodadas": rodadas}
    (Path(__file__).parent.parent / "data/agentes_exp.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(sum(len(q["r"]) for q in rodadas), "execuções em", round(time.time() - t0), "s")
