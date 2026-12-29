"""Servidor MCP de exemplo: uma loja fictícia com ferramentas, um recurso e um prompt."""
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("loja-demo")
STOCK = {"caderno": {"preco": 24.9, "estoque": 132}, "mochila": {"preco": 189.0, "estoque": 8}, "estojo": {"preco": 39.5, "estoque": 0}}


@mcp.tool()
def consultar_estoque(produto: str) -> dict:
    """Consulta preço e estoque de um produto."""
    if produto not in STOCK:
        raise ValueError(f"Produto desconhecido: {produto}")
    return {"produto": produto, **STOCK[produto]}


@mcp.tool()
def calcular_frete(cep: str, peso_kg: float) -> dict:
    """Calcula o frete por peso e região do CEP."""
    base = 14.0 if cep.startswith(("0", "1")) else 27.0
    return {"valor": round(base + 3.2 * peso_kg, 2), "prazo_dias": 2 if base == 14.0 else 6}


@mcp.resource("loja://politica-de-troca")
def politica() -> str:
    """Política de troca da loja."""
    return "Trocas em até 30 dias, com a nota fiscal."


@mcp.prompt()
def resposta_ao_cliente(assunto: str) -> str:
    """Modelo de resposta ao cliente."""
    return f"Responda ao cliente sobre {assunto}, em até três frases, citando a política da loja."


if __name__ == "__main__":
    mcp.run()
