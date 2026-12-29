# Time de agentes com LangGraph

> **O agente de IA aprovou um reembolso alto sozinho, e ninguém sabe dizer em que passo isso aconteceu.**

[![Time de agentes com LangGraph](../../assets/previews/langgraph-multi-agent-supervisor.jpg)](https://jhondados.github.io/portfolio/demos/langgraph-multi-agent-supervisor/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/langgraph-multi-agent-supervisor/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Empresas querem agentes que resolvam pedidos inteiros, mas travam na mesma dúvida: quem responde quando a máquina erra? Sem registro e sem um ponto de parada, o projeto não sai do piloto.

## O que este projeto faz

Aqui um supervisor divide o trabalho, cada passo fica gravado e o dinheiro só sai depois que uma pessoa decide. Você acompanha a execução e escolhe: aprovar ou recusar.

Um supervisor divide o pedido entre agentes especializados. Veja cada passo, o estado que eles compartilham e o momento em que uma pessoa decide. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/langgraph-multi-agent-supervisor/`, edite `demos/langgraph-multi-agent-supervisor/demo.js` e atualize a página. Para conferir: `python tools/check.py langgraph-multi-agent-supervisor`.

## In English

**The AI agent approved a large refund on its own, and nobody can say at which step it happened.** Companies want agents that solve whole requests, but they get stuck on the same doubt: who answers when the machine is wrong? With no record and no stopping point, the project never leaves the pilot. Here a supervisor splits the work, every step is recorded and money only moves after a person decides. You follow the run and choose: approve or refuse.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
