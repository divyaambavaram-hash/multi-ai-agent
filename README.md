# Market Research AI Agent — POC

A beginner-friendly project to learn **AI Agents, Function Calling, and Tool
Calling** using Python, LangChain, OpenAI, FastAPI, and React.

You type a company or market (e.g. "Tesla", "AI Market"), and an AI Agent
decides which tools to call, runs them, and writes a research report.

---

## 1. Core Concepts (in plain English)

| Term | What it means here |
|---|---|
| **Python Function** | A normal function, e.g. `search_company(name)`. Does one job. |
| **Tool** | That same function, wrapped with LangChain's `@tool` decorator, plus a description telling the LLM *when* to use it. The LLM reads the description to decide relevance — it never sees your source code. |
| **Function/Tool Calling** | Instead of replying with plain text, the LLM replies with structured JSON: `{"tool": "search_company", "args": {"company_name": "Tesla"}}`. LangChain parses that JSON and actually runs your Python function. |
| **AI Agent** | The decision-maker. It's a loop: ask the LLM "call a tool or give final answer?" → if tool, run it and feed the result back to the LLM → repeat → until the LLM says "I'm done, here's the final report." |
| **How the tool returns results to the LLM** | The function's return value (a plain string) is appended to the conversation as a new message, tagged as coming from that tool. The LLM then reads it like any other message. |

**Who does what:**
- **React** → UI only (nothing "intelligent" happens here)
- **FastAPI** → backend bridge (HTTP in, JSON out)
- **LangChain** → the plumbing that builds the Agent and Tools
- **OpenAI** → the LLM (the "brain")
- **Python functions** → the Tools (the "hands")
- **The Agent** → the decision-maker (the actual "AI Agent" in this POC)

---

## 2. Project Structure

```
market-research-agent/
├── backend/
│   ├── main.py            # FastAPI app (HTTP endpoint)
│   ├── agent.py            # The Agent: LLM + tools + the agent loop
│   ├── tools.py             # The 3 tools (Python functions)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Search box, activity log, report display
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 3. Build It Step by Step

### Step 1 — Plain Python functions
`tools.py` starts as 3 ordinary functions: `search_company`,
`search_market`, `calculate_growth`. Nothing AI-related yet — just normal
Python. `search_company` and `search_market` call the **Tavily Search
API** to fetch real, live web results (Tavily is built specifically for
LLM agents — it returns clean summarized snippets instead of raw HTML).

### Step 2 — Convert functions into LangChain Tools
Add the `@tool` decorator from `langchain_core.tools` above each function,
and write a clear docstring. The docstring **is** the tool description —
it's literally what the LLM reads to decide when to call it. Bad
docstring = bad tool selection.

### Step 3 — Connect the OpenAI LLM
In `agent.py`:
```python
llm = ChatOpenAI(model="gpt-4o-mini", api_key=os.getenv("OPENAI_API_KEY"))
```
At this point the LLM can chat, but still can't use your tools.

### Step 4 — Implement Tool Calling
```python
agent = create_tool_calling_agent(llm=llm, tools=ALL_TOOLS, prompt=prompt)
```
This tells the LLM about your tools' names, descriptions, and expected
arguments, so it can emit valid "please call this tool" JSON.

### Step 5 — Create the Agent
```python
agent_executor = AgentExecutor(agent=agent, tools=ALL_TOOLS, verbose=True)
```
`AgentExecutor` is what actually **runs the loop**: call LLM → LLM asks
for a tool → LangChain executes the real Python function → result is
fed back to the LLM → LLM decides "call another tool" or "final answer."

Run `agent_executor.invoke({"input": "Research Tesla"})` and watch the
`verbose=True` output in your terminal — you'll literally see the agent
choosing tools one by one.

### Step 6 — Market Research workflow
The `SYSTEM_PROMPT` in `agent.py` tells the agent exactly what to do and
what report format to output (fixed `## Heading` sections), so the
frontend can reliably parse the response.

### Step 7 — FastAPI backend
`main.py` exposes one endpoint, `POST /research`, that takes
`{"query": "..."}` and returns `{"report": "...", "activity": [...]}`.
FastAPI's only job is translating HTTP ↔ Python function calls.

### Step 8 — React UI
`App.jsx` has a search box, a "Start Research" button, an Agent Activity
list (from the `activity` array — safe status updates, not raw
chain-of-thought), and a report grid parsed from the `## Heading`
markdown.

### Step 9 — Connect React → FastAPI → Agent
`App.jsx` calls `fetch("http://localhost:8000/research", ...)`. CORS is
enabled in `main.py` for `http://localhost:5173` (Vite's default port).

### Step 10 — Run and test
See the commands below.

---

## 4. Installed Packages

**Backend** (`backend/requirements.txt`):
```
fastapi==0.115.0
uvicorn[standard]==0.30.6
langchain==0.3.7
langchain-openai==0.2.6
langchain-core==0.3.15
python-dotenv==1.0.1
pydantic==2.9.2
tavily-python==0.5.0
```

**Frontend** (`frontend/package.json`): `react`, `react-dom`, `vite`,
`@vitejs/plugin-react` — a minimal Vite + React setup, no extra UI
libraries needed.

---

## 5. How to Run

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env
# Now open .env and paste TWO real keys:
#   OPENAI_API_KEY  -> https://platform.openai.com/api-keys
#   TAVILY_API_KEY  -> https://app.tavily.com (free tier: 1,000 searches/month)

uvicorn main:app --reload --port 8000
```
- Visit `http://localhost:8000` — you should see `{"status": "ok", ...}`.
- Test the API directly (optional):
  ```bash
  curl -X POST http://localhost:8000/research \
    -H "Content-Type: application/json" \
    -d '{"query": "Research Tesla and calculate market growth"}'
  ```

### Frontend (in a **second** terminal)
```bash
cd frontend
npm install
npm run dev
```
- Open the URL Vite prints (usually `http://localhost:5173`).
- Type e.g. `Research Tesla and calculate market growth`, click **Start
  Research**.

### Expected Output
- The **Agent Activity** panel fills in as tools run (e.g. `search_company`
  → `search_market` → `calculate_growth`).
- The **Research Report** panel shows the 8 sections (Company Overview,
  Market Overview, Competitors, Market Trends, Opportunities, Risks, Key
  Findings, Conclusion).
- Your backend terminal (because of `verbose=True`) prints the agent's
  step-by-step tool selection — the best place to *see* the concepts in
  action.

---

## 6. Try These Example Queries
- `Research Tesla`
- `Research the Electric Vehicle Market`
- `Research Tesla and calculate growth from 500000 to 650000 units sold`
- `Compare AI Market opportunities and risks`

## 7. Where to Go Next (once this works)
- Add a 4th tool (e.g. `get_stock_price`) to see how the agent adapts.
- Stream the agent's tool events to the frontend via WebSockets instead of
  waiting for the full response.
- Add memory so follow-up questions ("now compare it to Apple") work.





for backend :(venv) PS C:\Users\ICLAP-A05\Downloads\market-research-agent\market-research-agent\backend> uvicorn main:app --reload --port 8000
for frontend : npm run dev