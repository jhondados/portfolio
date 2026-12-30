"""Servidor MCP só para medir: N ferramentas, respostas de vários tamanhos e uma espera de 50 ms feita de dois jeitos."""
import asyncio
import sys
import time

from mcp.server.mcpserver import MCPServer

mcp = MCPServer("medidas")


@mcp.tool()
def listar(linhas: int) -> str:
    """Lista pedidos, um por linha."""
    return "\n".join(f"pedido {4000 + i};entregue;R$ {30 + i % 700},90" for i in range(linhas))


@mcp.tool()
def espera_em_thread() -> str:
    """Espera 50 ms com uma função comum."""
    time.sleep(0.05)
    return "ok"


@mcp.tool()
async def espera_async() -> str:
    """Espera 50 ms sem prender o servidor."""
    await asyncio.sleep(0.05)
    return "ok"


@mcp.tool()
async def espera_travada() -> str:
    """Espera 50 ms prendendo o servidor inteiro, um erro comum em função async."""
    time.sleep(0.05)
    return "ok"


def nova(produto: str, quantidade: int = 1) -> dict:
    return {"produto": produto, "quantidade": quantidade}


for i in range(int(sys.argv[1]) if len(sys.argv) > 1 else 0):
    mcp.tool(name=f"consulta_{i:03d}", description=f"Consulta número {i} de um sistema da empresa, por produto e quantidade.")(nova)

if __name__ == "__main__":
    mcp.run()
