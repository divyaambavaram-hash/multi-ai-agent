export default function Sidebar({
  history,
  onHistorySelect,
  onNewSearch,
  onClearHistory,
}) {
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">

        <div className="sidebar-logo-icon">
          ⌁
        </div>

        <div>
          <strong>Market AI</strong>
          <span>Research Agent</span>
        </div>

      </div>

      <button
        className="new-search-button"
        onClick={onNewSearch}
      >
        <span>+</span>
        New Research
      </button>

      <div className="sidebar-section">

        <div className="sidebar-section-header">
          <span>SEARCH HISTORY</span>

          {history.length > 0 && (
            <button
              className="clear-history"
              onClick={onClearHistory}
            >
              Clear
            </button>
          )}
        </div>

        <div className="history-list">

          {history.length === 0 ? (

            <div className="empty-history">

              <div className="empty-history-icon">
                ◷
              </div>

              <p>No research history</p>

              <span>
                Your previous searches will appear here.
              </span>

            </div>

          ) : (

            history.map((item) => (

              <button
                key={item.id}
                className="history-item"
                onClick={() => onHistorySelect(item)}
              >

                <span className="history-icon">
                  ◈
                </span>

                <span className="history-text">

                  <strong>
                    {item.query}
                  </strong>

                  <small>
                    {item.date}
                  </small>

                </span>

              </button>

            ))

          )}

        </div>

      </div>

      <div className="sidebar-bottom">

        <div className="agent-status">

          <span className="agent-status-dot"></span>

          <div>
            <strong>AI Agent Online</strong>
            <small>Ready for research</small>
          </div>

        </div>

        <div className="sidebar-version">
          Market AI v1.0
        </div>

      </div>

    </aside>
  )
}