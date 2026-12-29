"""Sample MCP server: a fictional store with tools, one resource and one prompt. English version of ../mcp_server.py."""
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("store-demo")
STOCK = {"notebook": {"price": 24.9, "stock": 132}, "backpack": {"price": 189.0, "stock": 8}, "pencil case": {"price": 39.5, "stock": 0}}


@mcp.tool()
def check_stock(product: str) -> dict:
    """Looks up the price and stock of a product."""
    if product not in STOCK:
        raise ValueError(f"Unknown product: {product}")
    return {"product": product, **STOCK[product]}


@mcp.tool()
def calculate_shipping(postal_code: str, weight_kg: float) -> dict:
    """Calculates shipping by weight and postal code region."""
    base = 14.0 if postal_code.startswith(("0", "1")) else 27.0
    return {"amount": round(base + 3.2 * weight_kg, 2), "days": 2 if base == 14.0 else 6}


@mcp.resource("store://exchange-policy")
def policy() -> str:
    """Exchange policy of the store."""
    return "Exchanges within 30 days, with the invoice."


@mcp.prompt()
def reply_to_customer(subject: str) -> str:
    """Template for a reply to the customer."""
    return f"Reply to the customer about {subject} in up to three sentences, citing the store policy."


if __name__ == "__main__":
    mcp.run()
