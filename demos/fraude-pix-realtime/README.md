# Detecção de fraude em Pix

> **O Pix sai em segundos. O golpe também.**

[![Detecção de fraude em Pix](../../assets/previews/fraude-pix-realtime.jpg)](https://jhondados.github.io/portfolio/demos/fraude-pix-realtime/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/fraude-pix-realtime/)** · [Todos os 33 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

O banco precisa decidir antes de o dinheiro sair, e errar dos dois lados custa: fraude que passa vira prejuízo, e cliente barrado sem motivo vai embora. Olhar só a acurácia esconde essa conta.

## O que este projeto faz

O modelo dá um risco a cada transferência e explica o motivo. O corte é escolhido pelo menor prejuízo total, e você decide quanto custa incomodar um cliente correto.

Cada transferência recebe um risco em tempo real, com o motivo. O corte é escolhido pelo prejuízo total, não pela acurácia. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/fraude-pix-realtime/`, edite `demos/fraude-pix-realtime/demo.js` e atualize a página. Para conferir: `python tools/check.py fraude-pix-realtime`.

## In English

**Pix, Brazil's instant payment, moves money in seconds. So does the scam.** The bank has to decide before the money leaves, and being wrong costs on both sides: fraud that gets through is a loss, and a customer blocked for no reason leaves. Looking only at accuracy hides that bill. The model gives each transfer a risk and explains why. The cutoff is chosen by the lowest total loss, and you decide what it costs to bother an honest customer.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
