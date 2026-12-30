# Inspeção de peças por imagem

> **A peça com um risco fino passou pela inspeção. Quem achou o defeito foi o cliente.**

[![Inspeção de peças por imagem](../../assets/previews/computer-vision-quality-control.jpg)](https://jhondados.github.io/portfolio/demos/computer-vision-quality-control/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/computer-vision-quality-control/)** · [Todos os 33 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Olhar milhares de peças iguais cansa qualquer pessoa, e o defeito que escapa volta como devolução, multa ou contrato perdido. Barrar peça boa também custa.

## O que este projeto faz

O sistema acha riscos, furos e manchas na imagem e decide se a peça segue. Você muda a luz, o ruído e o corte e vê o equilíbrio entre deixar passar e jogar fora.

A câmera procura riscos, furos e manchas em chapas de metal, marca cada defeito e decide se a peça segue na linha. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/computer-vision-quality-control/`, edite `demos/computer-vision-quality-control/demo.js` e atualize a página. Para conferir: `python tools/check.py computer-vision-quality-control`.

## In English

**The part with a thin scratch passed inspection. The customer was the one who found it.** Looking at thousands of identical parts tires anyone, and the defect that slips through comes back as a return, a fine or a lost contract. Rejecting good parts costs too. The system finds scratches, holes and stains in the image and decides whether the part moves on. You change the light, the noise and the cutoff and see the balance between missing and discarding.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
