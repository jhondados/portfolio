# RAG com agente que confere a própria busca

> **O chatbot respondeu com toda a segurança. A resposta estava errada.**

[![RAG com agente que confere a própria busca](../../assets/previews/agentic-rag-system.jpg)](https://jhondados.github.io/portfolio/demos/agentic-rag-system/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/agentic-rag-system/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Um assistente que inventa custa mais do que um que não responde: vira reclamação, retrabalho e perda de confiança. O que falta não é um texto mais bonito, é saber quando a evidência não basta.

## O que este projeto faz

Este agente confere a própria busca, reescreve a pergunta quando falta evidência e se recusa a responder sem fonte. Um teste com 24 perguntas mostra onde ele acerta e onde ainda erra.

O agente busca, avalia se a evidência basta, reescreve a pergunta quando não basta e se recusa a responder sem fonte. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/agentic-rag-system/`, edite `demos/agentic-rag-system/demo.js` e atualize a página. Para conferir: `python tools/check.py agentic-rag-system`.

## In English

**The chatbot answered with total confidence. The answer was wrong.** An assistant that makes things up costs more than one that does not answer: it turns into complaints, rework and lost trust. What is missing is not nicer text, it is knowing when the evidence is not enough. This agent checks its own search, rewrites the question when evidence is missing and refuses to answer without a source. A test with 24 questions shows where it is right and where it still fails.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
