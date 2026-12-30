# Roteador de modelos de IA

> **A conta de IA dobrou, e boa parte dela pagou o modelo mais caro para responder "qual o horário de vocês?".**

[![Roteador de modelos de IA](../../assets/previews/llm-router-gateway.jpg)](https://jhondados.github.io/portfolio/demos/llm-router-gateway/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/llm-router-gateway/)** · [Todos os 33 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Usar o melhor modelo para tudo é confortável no piloto e insustentável em escala. E quando o provedor cai, a empresa inteira espera.

## O que este projeto faz

O roteador estima a dificuldade de cada pedido, escolhe o modelo mais barato que deve acertar e troca de provedor quando um falha. Você ajusta a meta e vê o custo e o acerto mudarem.

Nem toda pergunta precisa do modelo mais caro. O roteador estima a dificuldade e escolhe o modelo mais barato que deve acertar. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/llm-router-gateway/`, edite `demos/llm-router-gateway/demo.js` e atualize a página. Para conferir: `python tools/check.py llm-router-gateway`.

## In English

**The AI bill doubled, and a good part of it paid the most expensive model to answer "what are your opening hours?".** Using the best model for everything is comfortable in the pilot and unsustainable at scale. And when the provider goes down, the whole company waits. The router estimates how hard each request is, picks the cheapest model that should get it right and switches providers when one fails. You set the target and watch cost and accuracy change.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
