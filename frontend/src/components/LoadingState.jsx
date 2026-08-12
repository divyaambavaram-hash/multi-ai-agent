export default function LoadingState() {
  return (
    <div className="loading-card">
      <div className="loading-animation">
        <span></span>
        <span></span>
        <span></span>
      </div>

      <div>
        <strong>AI Agent is researching...</strong>

        <p>
          Searching company information, market data, and analyzing results.
        </p>
      </div>
    </div>
  )
}