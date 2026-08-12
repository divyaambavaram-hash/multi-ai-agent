"""
tools.py
--------
STEP 1 & 2: Plain Python functions, converted into LangChain "Tools".

A Tool = a normal Python function + a description that tells the LLM
"what this function does" and "when to use it". The LLM never runs
Python itself — it only picks a tool by name and gives arguments.
Your code (LangChain) actually executes the function and returns the
result back to the LLM as plain text.

UPDATE: search_company and search_market now do REAL web research using
the Tavily Search API (https://tavily.com — free tier, needs an API key
in .env as TAVILY_API_KEY). Tavily is built for LLM/agent use: instead of
raw links, it returns clean, already-summarized snippets of page content,
which is exactly what an agent needs to reason over.
"""

import os
from dotenv import load_dotenv
from langchain_core.tools import tool
from tavily import TavilyClient

load_dotenv()

tavily_client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


def _web_search(query: str, max_results: int = 5) -> str:
    """Shared helper: calls Tavily and formats results into plain text
    the LLM can read. Not a tool itself — search_company/search_market
    call this internally with a more specific query."""

    try:
        response = tavily_client.search(
            query=query,
            search_depth="advanced",
            max_results=max_results,
            include_answer=True,
        )
    except Exception as e:
        return f"Web search failed: {e}"

    parts = []

    # Tavily's own quick synthesized answer, when available
    if response.get("answer"):
        parts.append(f"Summary: {response['answer']}")

    for r in response.get("results", []):
        title = r.get("title", "Untitled")
        url = r.get("url", "")
        content = (r.get("content") or "").strip()
        parts.append(f"- {title} ({url}): {content}")

    return "\n".join(parts) if parts else "No web results found."


# ---------------------------------------------------------------------------
# Tool 1: Company Search
# ---------------------------------------------------------------------------
@tool
def search_company(company_name: str) -> str:
    """Search the live web for basic information about a company: what it
    does, industry, founding year, headquarters, and key products.
    Use this when the user asks about a specific COMPANY (e.g. Tesla, Apple)."""

    query = f"{company_name} company overview business industry headquarters"
    return _web_search(query, max_results=5)


# ---------------------------------------------------------------------------
# Tool 2: Market Search
# ---------------------------------------------------------------------------
@tool
def search_market(market_name: str) -> str:
    """Search the live web for information about a MARKET or INDUSTRY:
    trends, competitors, opportunities, and risks. Use this when the user
    asks about a market/industry (e.g. 'Electric Vehicle Market', 'AI
    Market') or when researching the market a company belongs to."""

    query = f"{market_name} market trends competitors opportunities risks 2026"
    return _web_search(query, max_results=5)


# ---------------------------------------------------------------------------
# Tool 3: Calculator
# ---------------------------------------------------------------------------
@tool
def calculate_growth(old_value: float, new_value: float) -> str:
    """Calculate percentage growth between an old value and a new value.
    Use this whenever the user asks to calculate growth, CAGR-style change,
    or compares two numbers (e.g. revenue last year vs this year)."""

    if old_value == 0:
        return "Cannot calculate growth: old_value is 0 (division by zero)."

    growth = ((new_value - old_value) / old_value) * 100
    return f"Growth from {old_value} to {new_value} is {growth:.2f}%."


# A list LangChain agents can consume directly
ALL_TOOLS = [search_company, search_market, calculate_growth]
