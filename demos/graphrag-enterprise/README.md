# GraphRAG: respostas que cruzam documentos

> **O fornecedor caiu. Quais sistemas param, e quem precisa ser avisado agora?**

[![GraphRAG: respostas que cruzam documentos](../../assets/previews/graphrag-enterprise.jpg)](https://jhondados.github.io/portfolio/demos/graphrag-enterprise/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/graphrag-enterprise/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Essa resposta quase nunca está em um documento só. Está espalhada entre contratos, wiki e a memória de quem trabalha ali há anos, e a busca comum traz os pedaços sem ligar um ao outro.

## O que este projeto faz

O projeto transforma frases em um grafo e percorre as ligações até a resposta, mostrando cada frase usada como prova. Também aponta o ponto único de falha mais perigoso.

Algumas perguntas dependem de vários textos ao mesmo tempo. O grafo segue as ligações entre eles e mostra o caminho até a resposta. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/graphrag-enterprise/`, edite `demos/graphrag-enterprise/demo.js` e atualize a página. Para conferir: `python tools/check.py graphrag-enterprise`.

## In English

**The vendor went down. Which systems stop, and who has to be told right now?** That answer is almost never in a single document. It is spread across contracts, the wiki and the memory of whoever has worked there for years, and ordinary search brings the pieces without connecting them. The project turns sentences into a graph and walks the links to the answer, showing each sentence used as proof. It also points out the most dangerous single point of failure.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
