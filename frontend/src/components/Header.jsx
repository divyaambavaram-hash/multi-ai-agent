export default function Header() {
  return (
    <header className="app-header">
      <div className="brand-icon">
        <span>⌁</span>
      </div>

      <div>
        <h1>Market Research AI Agent</h1>

        <p>
          AI-powered market research using intelligent tools and agents
        </p>
      </div>

      <div className="status-badge">
        <span className="status-dot"></span>
        AI Agent Ready
      </div>
    </header>
  )
}