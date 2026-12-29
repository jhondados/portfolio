# Leitura inteligente de notas e faturas

> **Fim do mês. Uma pilha de faturas, uma pessoa digitando e um zero a mais que vira pagamento errado.**

[![Leitura inteligente de notas e faturas](../../assets/previews/llm-document-intelligence.jpg)](https://jhondados.github.io/portfolio/demos/llm-document-intelligence/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/llm-document-intelligence/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Ler o documento é a parte fácil. O risco está em aceitar um campo errado sem perceber, e é por isso que muita automação acaba voltando para a digitação.

## O que este projeto faz

Cada campo lido passa por regras de negócio: soma dos itens, CNPJ, datas. O que confere segue direto, e o que não confere vai para uma pessoa, já com o ponto marcado.

O documento vira dados estruturados, e cada campo passa por uma regra de negócio antes de entrar no sistema. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/llm-document-intelligence/`, edite `demos/llm-document-intelligence/demo.js` e atualize a página. Para conferir: `python tools/check.py llm-document-intelligence`.

## In English

**Month end. A pile of invoices, one person typing and an extra zero that becomes a wrong payment.** Reading the document is the easy part. The risk is accepting a wrong field without noticing, which is why so much automation ends up going back to typing. Each field read goes through business rules: sum of the items, company number, dates. What matches goes straight through, and what does not goes to a person, with the spot already marked.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
