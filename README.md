# Jhon Martinez · 33 projetos de IA, dados e SRE rodando no navegador

**[Abrir o mapa de projetos](https://jhondados.github.io/portfolio/)**. Escolha pela capa ou escreva um assunto, como "reduzir fraude".

Feito por **Jhon Martinez**, engenheiro de IA e machine learning sênior. [Currículo](https://jhonmartinez.com/curriculo/) · [Os 10 melhores projetos](https://jhonmartinez.com/portfolio/) · [Todos os 53, com a história de cada um](https://jhonmartinez.com/projetos/)

![Mapa com os 33 projetos](assets/previews/home.jpg)

*English: 33 AI, data and SRE projects that run in your browser. The home page is available in English and Spanish.*

## Os projetos por área

| Área | Projetos | Exemplos |
|---|---|---|
| IA generativa e agentes | 11 | LangGraph, MCP, RAG, GraphRAG, defesa contra prompt injection |
| Classificação e diagnóstico | 9 | cibersegurança para bancos, fraude, crédito, churn, exames, inspeção por imagem, rede neural |
| Previsão e decisão | 9 | demanda, manutenção, rotas, preços, inferência causal |
| SRE e operação | 4 | cluster Kubernetes ao vivo, falha em cascata, observabilidade, MLOps |

Cada projeto calcula seus resultados. Mude um controle, e os gráficos e a conclusão mudam junto. Além do painel, há análises próprias, a conta do impacto no negócio e o desenho de como ficaria em produção. No fim de cada página estão o método e os limites.

## De onde vêm os números

- **Dados reais:** exames de mama (Breast Cancer Wisconsin) e dígitos escritos à mão, dois conjuntos públicos da UCI distribuídos com o scikit-learn.
- **Dados simulados:** todos os outros. Cada página avisa.
- **Modelos treinados em Python:** os scripts estão em `models/`, e os resultados em `data/`. A inferência roda no navegador.
- **Execuções gravadas:** os agentes com LangGraph e o servidor MCP usam os pacotes oficiais. Os agentes seguem regras fixas, sem modelo de linguagem.

## Rodar no seu computador

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
# abra http://localhost:8765
```

Para treinar os modelos de novo:

```bash
pip install -r models/requirements.txt
python models/train.py fraude
```

Para testar as páginas (usa Playwright e o Edge):

```bash
python tools/build.py
python tools/check_home.py
python tools/check.py fraude-pix-realtime
```

## Estrutura

- `index.html` e `assets/home.js`: o mapa e a busca.
- `demos/<projeto>/demo.js`: um projeto por arquivo.
- `assets/lab.js`: os gráficos em SVG, sem biblioteca externa.
- `assets/cluster.js` e `assets/cascata.js`: os simuladores dos projetos de SRE.
- `assets/plus.js`: mapa, filtros, infográficos e o guia de teoria. O primeiro projeto completo é `demos/fraude-pix-realtime`.
- `data/catalog.json`: nomes, textos e ligações dos projetos.
- `data/historias.json`: por que as empresas precisam de cada projeto.

## Licença

O código usa a licença [MIT](LICENSE): você pode usar, modificar e distribuir, até em produto comercial, mantendo o aviso de autoria. O nome, a foto e a marca ia.on não fazem parte da licença.

## Contato

[LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [jhonmartinez.com](https://jhonmartinez.com) · [GitHub](https://github.com/jhondados)
