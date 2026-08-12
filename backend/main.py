"""
main.py
-------
STEP 7: FastAPI backend.

FastAPI's ONLY job here is to be the bridge between the React UI and the
Agent: receive an HTTP request, call run_agent(), return JSON. FastAPI is
NOT the agent — it just exposes it over HTTP so a browser can reach it.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agent import run_agent

app = FastAPI(title="Market Research AI Agent API")

# Allow the React dev server (Vite, default port 5173) to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ResearchRequest(BaseModel):
    query: str


@app.get("/")
def health_check():
    return {"status": "ok", "message": "Market Research AI Agent API is running"}


@app.post("/research")
def research(request: ResearchRequest):
    """
    Body: {"query": "Research Tesla and calculate market growth"}
    Returns: {"report": "...", "activity": [...]}
    """
    result = run_agent(request.query)
    return result
