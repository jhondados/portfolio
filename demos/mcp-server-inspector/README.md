# Inspetor de um servidor MCP

> **Cada assistente de IA novo pede uma integração nova com os mesmos sistemas de sempre.**

[![Inspetor de um servidor MCP](../../assets/previews/mcp-server-inspector.jpg)](https://jhondados.github.io/portfolio/demos/mcp-server-inspector/)

**[Abrir o projeto rodando](https://jhondados.github.io/portfolio/demos/mcp-server-inspector/)** · [Todos os 32 projetos](https://jhondados.github.io/portfolio/) · [jhonmartinez.com](https://jhonmartinez.com)

## Por que as empresas precisam

Conectar a IA ao estoque, ao CRM e ao ERP costuma ser feito um por um, e a conta cresce a cada ferramenta. O MCP cria um padrão, mas pouca gente já viu o que passa por dentro dele.

## O que este projeto faz

Este projeto abre a conversa real entre um cliente e um servidor MCP, mensagem por mensagem. Você testa chamadas erradas e vê o que o esquema barra e o que deixa passar.

O Model Context Protocol liga modelos de IA a ferramentas e dados. Aqui você abre cada mensagem trocada entre um cliente e um servidor de verdade. O método, os dados usados e os limites estão no fim da página do projeto.

## Clonar e trabalhar nele

```bash
git clone https://github.com/jhondados/portfolio.git
cd portfolio
python -m http.server 8765
```

Abra `http://localhost:8765/demos/mcp-server-inspector/`, edite `demos/mcp-server-inspector/demo.js` e atualize a página. Para conferir: `python tools/check.py mcp-server-inspector`.

## In English

**Every new AI assistant asks for a new integration with the same old systems.** Connecting AI to inventory, CRM and ERP is usually done one by one, and the bill grows with each tool. MCP creates a standard, but few people have seen what goes on inside it. This project opens the real conversation between a client and an MCP server, message by message. You test wrong calls and see what the schema stops and what it lets through.

---

Jhon Martinez · [LinkedIn](https://linkedin.com/in/jhon-e-martinez) · [GitHub](https://github.com/jhondados)
