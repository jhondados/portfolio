# Inferência causal: a campanha funcionou?

> **A campanha "gerou" milhares de vendas. Só que aquelas pessoas já iam comprar.**

[![Inferência causal: a campanha funcionou?](../../assets/previews/causal-ml-platform.jpg)](https://jhondados.github.io/portfolio/demos/causal-ml-platform/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/causal-ml-platform/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Comparar quem recebeu a oferta com quem não recebeu parece justo, mas quase sempre os grupos já eram diferentes. É assim que se investe por anos em algo que não funciona.

## O que este projeto faz

O projeto separa coincidência de efeito real e encontra quem muda de ideia com a campanha. Como a simulação conhece a verdade, dá para ver qual método chega perto dela.

Quem recebeu o cupom comprou mais. Mas essas pessoas já comprariam mais? Compare a conta simples com métodos que corrigem isso. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/causal-ml-platform/`, edite `demos/causal-ml-platform/demo.js` e atualize a página. Para conferir: `python tools/check.py causal-ml-platform`.

## In English

**The campaign "generated" thousands of sales. Except those people were going to buy anyway.** Comparing who got the offer with who did not seems fair, but the groups were almost always different to begin with. That is how money goes for years into something that does not work. The project separates coincidence from real effect and finds who changes their mind because of the campaign. Since the simulation knows the truth, you can see which method gets close to it.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
