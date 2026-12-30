# Busca vetorial: precisão contra velocidade

> **A busca ficou rápida. O que ninguém percebeu é que ela parou de achar parte dos resultados.**

[![Busca vetorial: precisão contra velocidade](../../assets/previews/vector-database-benchmark.jpg)](https://jhondados.github.io/portfolio/demos/vector-database-benchmark/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/vector-database-benchmark/)** · [Todos os 33 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Bancos vetoriais ganham velocidade pulando comparações, e essa perda não aparece em nenhum alerta. Escolher por fama ou por milissegundos sai caro em memória e em qualidade.

## O que este projeto faz

Dois índices de verdade são construídos no seu navegador e comparados com a busca exata. Você vê quanto cada ajuste economiza, quanto erra e o que acontece com filtros.

Bancos vetoriais não comparam tudo: usam índices que pulam a maior parte dos dados. Veja quanto isso economiza e quanto erra. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/vector-database-benchmark/`, edite `demos/vector-database-benchmark/demo.js` e atualize a página. Para conferir: `python tools/check.py vector-database-benchmark`.

## In English

**The search got fast. What nobody noticed is that it stopped finding some of the results.** Vector databases gain speed by skipping comparisons, and that loss does not show up in any alert. Choosing by fame or by milliseconds costs a lot in memory and in quality. Two real indexes are built in your browser and compared with exact search. You see how much each setting saves, how much it misses and what happens with filters.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
