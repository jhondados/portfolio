# Cluster ao vivo: SRE em ação

> **Três da manhã. Um servidor morreu, e o site continuou no ar. Alguém tinha se preparado para isso.**

[![Cluster ao vivo: SRE em ação](../../assets/previews/sre-cluster-ao-vivo.jpg)](https://jhondados.github.io/portfolio/demos/sre-cluster-ao-vivo/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/sre-cluster-ao-vivo/)** · [Todos os 33 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Cada minuto fora do ar custa vendas e reputação, e o incidente sempre escolhe a pior hora. O que separa um susto de um desastre é o que foi testado antes.

## O que este projeto faz

Derrube um nó, publique uma versão com defeito ou triplique o tráfego e veja o cluster se recuperar, com pods, alertas e rastreios ao vivo. É SRE para ver funcionando, não só para ler.

Seis serviços rodam em um cluster Kubernetes simulado. Derrube um nó, publique uma versão com defeito e veja o cluster reagir, com métricas, alertas e rastreios. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/sre-cluster-ao-vivo/`, edite `demos/sre-cluster-ao-vivo/demo.js` e atualize a página. Para conferir: `python tools/check.py sre-cluster-ao-vivo`.

## In English

**Three in the morning. A server died, and the site stayed up. Someone had prepared for that.** Every minute offline costs sales and reputation, and the incident always picks the worst time. What separates a scare from a disaster is what was tested beforehand. Take down a node, ship a broken version or triple the traffic and watch the cluster recover, with live pods, alerts and traces. It is SRE you can see working, not just read about.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
