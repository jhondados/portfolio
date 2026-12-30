"""A mesma loja do mcp_server.py, com contrato rigoroso: descrições, limites, campos extras barrados e erros que ensinam."""
from typing import Annotated

from mcp.server.mcpserver import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from mcp.types import ToolAnnotations
from pydantic import Field

from mcp_server import STOCK

mcp = MCPServer("loja-rigorosa")
LE = ToolAnnotations(readOnlyHint=True, destructiveHint=False, idempotentHint=True)


@mcp.tool(annotations=LE)
def consultar_estoque(produto: Annotated[str, Field(description="Nome do produto em minúsculas, no singular. Exemplo: caderno", min_length=2, max_length=40)]) -> dict:
    """Consulta preço em reais e unidades em estoque de um produto da loja. Use antes de prometer entrega."""
    if produto not in STOCK:
        raise ToolError(f"Produto desconhecido: {produto}. Produtos da loja: {', '.join(STOCK)}.")
    return {"produto": produto, **STOCK[produto]}


@mcp.tool(annotations=LE)
def calcular_frete(cep: Annotated[str, Field(description="CEP de destino com 8 números. Exemplo: 01310-100", pattern=r"^\d{5}-?\d{3}$")], peso_kg: Annotated[float, Field(description="Peso total em quilos, de 0,05 a 30", ge=0.05, le=30)]) -> dict:
    """Calcula o valor do frete em reais e o prazo em dias, pelo peso e pela região do CEP."""
    base = 14.0 if cep.startswith(("0", "1")) else 27.0
    return {"valor": round(base + 3.2 * peso_kg, 2), "prazo_dias": 2 if base == 14.0 else 6}


for _t in mcp._tool_manager.list_tools():  # recusa campos que não existem no contrato
    _t.fn_metadata.arg_model.model_config["extra"] = "forbid"
    _t.fn_metadata.arg_model.model_rebuild(force=True)
    _t.parameters["additionalProperties"] = False

if __name__ == "__main__":
    mcp.run()
