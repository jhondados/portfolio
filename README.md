# Jhon Martinez · 36 projetos de IA, SRE e cibersegurança rodando no navegador

**[Abrir o mapa de projetos](https://jhondados.github.io/portfolio/)**. Escolha pela capa ou escreva um assunto, como "reduzir fraude".

![Mapa com os 36 projetos](assets/previews/home.jpg)

*English: 36 AI, SRE and cybersecurity projects that run in your browser. The home page is available in English and Spanish. The three cybersecurity projects below are also in English, and the others are in Portuguese.*

## Três projetos de cibersegurança

Cada um tem repositório e página próprios, com dados públicos e mapa do Brasil.

| Projeto | Abrir | Código |
|---|---|---|
| **O radar das invasões**: o que já está sendo usado em ataques e o prazo de cada correção | [Português](https://jhondados.github.io/radar-vulnerabilidades-exploradas/) · [English](https://jhondados.github.io/radar-vulnerabilidades-exploradas/en/) | [GitHub](https://github.com/jhondados/radar-vulnerabilidades-exploradas) |
| **O robô e o golpista**: onde um golpe contra um robô de IA para (banco e golpes simulados) | [Português](https://jhondados.github.io/seguranca-agentes-ia/) · [English](https://jhondados.github.io/seguranca-agentes-ia/en/) | [GitHub](https://github.com/jhondados/seguranca-agentes-ia) |
| **O detector de impostores**: reconhecer alguém pelo jeito de digitar | [Português](https://jhondados.github.io/biometria-comportamental/) · [English](https://jhondados.github.io/biometria-comportamental/en/) | [GitHub](https://github.com/jhondados/biometria-comportamental) |

## Os outros 33, neste repositório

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
