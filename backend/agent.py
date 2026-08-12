"""
agent.py
--------
STEP 3, 4 & 5: Connect the LLM, enable Tool Calling, and build the Agent.

Concepts (plain English):

- LLM (Groq / Llama): the "brain". It can read text and write text, but by
  itself it CANNOT search the web, do math reliably, or fetch live data.

- Tool: a Python function the LLM is told about (name + description +
  arguments). The LLM cannot execute it — it can only ask for it.

- Function Calling / Tool Calling: instead of replying with plain text,
  the LLM replies with structured JSON like:
      {"tool": "search_company", "args": {"company_name": "Tesla"}}
  LangChain reads that JSON, RUNS the real Python function, and gives
  the function's return value back to the LLM as a new message.

- Agent: the loop that ties this together. It repeatedly asks the LLM
  "given the conversation so far, what do you want to do next — call a
  tool, or give a final answer?" until the LLM says "final answer".
  The Agent is what DECIDES which tool(s) to use and in what order —
  not LangChain, not FastAPI, not React.

- AgentExecutor: LangChain's helper that actually runs this loop for you.
"""

import os
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.callbacks import BaseCallbackHandler

from tools import ALL_TOOLS

load_dotenv()

SYSTEM_PROMPT = """You are a Market Research AI Agent.

Your job: given a company or market name, produce a market research report.

Rules:
- If the user mentions a COMPANY, call search_company.
- If the user mentions a MARKET/INDUSTRY (or the company's market is
  relevant), call search_market.
- If numbers are given (or growth needs estimating from the market data),
  call calculate_growth.
- You may call multiple tools if needed, then combine everything.
- After gathering tool results, write a clear final report using EXACTLY
  this markdown format (one "## " heading per section, in this order):

  ## Company Overview
  ## Market Overview
  ## Competitors
  ## Market Trends
  ## Opportunities
  ## Risks
  ## Key Findings
  ## Conclusion

  If a section has no data (e.g. no company was mentioned), write "N/A"
  under that heading. Keep the report concise, factual, and beginner-readable.
"""

llm = ChatGroq(
    model="llama-3.3-70b-versatile",   # free tier, strong tool-calling support
    temperature=0.3,
    api_key=os.getenv("GROQ_API_KEY"),
)

prompt = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    ("human", "{input}"),
    MessagesPlaceholder(variable_name="agent_scratchpad"),
])

# STEP 4: create_tool_calling_agent wires the LLM + tools + prompt so the
# LLM can emit tool-calling JSON that LangChain understands.
agent = create_tool_calling_agent(llm=llm, tools=ALL_TOOLS, prompt=prompt)

# STEP 5: AgentExecutor runs the "ask LLM -> maybe call tool -> ask LLM
# again" loop until a final answer is produced.
agent_executor = AgentExecutor(
    agent=agent,
    tools=ALL_TOOLS,
    verbose=True,       # prints the agent's steps to your terminal — great for learning
    max_iterations=6,
)


class ActivityLogger(BaseCallbackHandler):
    """Captures which tools were called and in what order, so the React UI
    can show safe 'Agent Activity' status updates WITHOUT exposing the
    model's raw internal reasoning (chain-of-thought)."""

    def __init__(self):
        self.events: list[dict] = []

    def on_tool_start(self, serialized, input_str, **kwargs):
        self.events.append({
            "step": serialized.get("name", "tool"),
            "status": "started",
            "detail": str(input_str),
        })

    def on_tool_end(self, output, **kwargs):
        if self.events:
            self.events[-1]["status"] = "completed"


def run_agent(user_query: str) -> dict:
    """Runs the agent for one user query and returns the final report
    plus a safe activity log for the UI."""

    logger = ActivityLogger()
    result = agent_executor.invoke(
        {"input": user_query},
        config={"callbacks": [logger]},
    )

    return {
        "report": result["output"],
        "activity": logger.events,
    }
