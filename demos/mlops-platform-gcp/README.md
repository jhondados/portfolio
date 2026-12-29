# MLOps: o modelo ainda é confiável?

> **O modelo era excelente no lançamento. Seis meses depois, errava em silêncio.**

[![MLOps: o modelo ainda é confiável?](../../assets/previews/mlops-platform-gcp.jpg)](https://jhondados.github.io/portfolio/demos/mlops-platform-gcp/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/mlops-platform-gcp/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Modelo não quebra como um servidor: ele envelhece. O mundo muda, os dados mudam e nenhum erro aparece na tela, só decisões cada vez piores.

## O que este projeto faz

O projeto percebe a mudança nos dados, treina um substituto e só faz a troca depois de testá-lo em uma parte pequena do tráfego, com volta automática se piorar.

Um modelo em produção piora em silêncio quando os dados mudam. O painel percebe, mede o dano e testa o substituto antes da troca. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/mlops-platform-gcp/`, edite `demos/mlops-platform-gcp/demo.js` e atualize a página. Para conferir: `python tools/check.py mlops-platform-gcp`.

## In English

**The model was excellent at launch. Six months later, it was failing in silence.** A model does not break like a server: it ages. The world changes, the data changes and no error shows on the screen, only decisions that keep getting worse. The project notices the change in the data, trains a replacement and only makes the switch after testing it on a small share of traffic, with an automatic rollback if it gets worse.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
