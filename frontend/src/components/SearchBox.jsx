export default function SearchBox({
  query,
  setQuery,
  onSearch,
  onClear,
  loading,
}) {
  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      onSearch()
    }
  }

  return (
    <section className="search-card">
      <div className="search-card-header">
        <div>
          <h2>Start Market Research</h2>

          <p>
            Enter a company or market and let the AI agent research it for you.
          </p>
        </div>

        <div className="search-icon">⌕</div>
      </div>

      <div className="search-box">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. Research Microsoft and calculate software market growth"
          disabled={loading}
        />

        {query && !loading && (
          <button
            className="clear-button"
            onClick={onClear}
            type="button"
            title="Clear"
          >
            ×
          </button>
        )}

        <button
          className="research-button"
          onClick={onSearch}
          disabled={loading || !query.trim()}
        >
          {loading ? (
            <>
              <span className="button-spinner"></span>
              Researching...
            </>
          ) : (
            <>
              Start Research
              <span>→</span>
            </>
          )}
        </button>
      </div>

      <div className="example-prompts">
        <span>Try:</span>

        <button
          onClick={() =>
            setQuery(
              'Research Microsoft and calculate the software market growth'
            )
          }
          disabled={loading}
        >
          Microsoft software market
        </button>

        <button
          onClick={() =>
            setQuery(
              'Research Tesla and analyze its electric vehicle market'
            )
          }
          disabled={loading}
        >
          Tesla EV market
        </button>
      </div>
    </section>
  )
}