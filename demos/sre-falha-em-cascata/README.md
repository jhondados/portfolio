# Falha em cascata, ao vivo

> **O parceiro de frete ficou lento. Em segundos, a loja inteira caiu, até a busca.**

[![Falha em cascata, ao vivo](../../assets/previews/sre-falha-em-cascata.jpg)](https://jhondados.github.io/portfolio/demos/sre-falha-em-cascata/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/sre-falha-em-cascata/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Sistemas modernos dependem uns dos outros, e basta um lento para prender todos. Pior: a reação mais comum, tentar de novo, pode aumentar a queda.

## O que este projeto faz

Provoque a falha e ligue as proteções uma a uma: limite de espera, disjuntor, recusa antecipada, resposta reserva. Você descobre quais salvam o serviço e qual piora tudo.

Um parceiro lento pode derrubar uma loja inteira. Provoque a falha, ligue as proteções uma a uma e veja o serviço se salvar, ou não. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/sre-falha-em-cascata/`, edite `demos/sre-falha-em-cascata/demo.js` e atualize a página. Para conferir: `python tools/check.py sre-falha-em-cascata`.

## In English

**The shipping partner got slow. Within seconds, the whole store went down, even the search.** Modern systems depend on each other, and one slow piece is enough to hold them all. Worse: the most common reaction, trying again, can make the outage bigger. Cause the failure and turn on the protections one by one: timeout, circuit breaker, load shedding, fallback answer. You find out which ones save the service and which one makes everything worse.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
