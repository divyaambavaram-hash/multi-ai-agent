function getIcon(step) {
  const name = step.toLowerCase()

  if (name.includes('understanding')) return '✦'
  if (name.includes('company')) return '⌂'
  if (name.includes('market')) return '◈'
  if (name.includes('calculate')) return '%'
  if (name.includes('report')) return '✓'

  return '•'
}

export default function AgentActivity({ activity, loading }) {
  return (
    <section className="card activity-card">
      <div className="section-heading">
        <div>
          <h2>Agent Activity</h2>
          <p>Watch the AI agent complete the research workflow.</p>
        </div>

        {loading && (
          <span className="working-badge">
            <span className="working-dot"></span>
            Working
          </span>
        )}
      </div>

      <div className="activity-list">
        {activity.map((item, index) => {
          const isLast = index === activity.length - 1

          return (
            <div className="activity-row" key={`${item.step}-${index}`}>
              <div
                className={`activity-icon ${
                  item.status === 'completed' ? 'completed' : ''
                }`}
              >
                {getIcon(item.step)}
              </div>

              <div className="activity-content">
                <span className="activity-name">{item.step}</span>

                <span className="activity-status">
                  {item.status === 'completed'
                    ? 'Completed successfully'
                    : item.status}
                </span>
              </div>

              <div className="activity-check">
                {item.status === 'completed' ? '✓' : '…'}
              </div>

              {!isLast && <div className="activity-line"></div>}
            </div>
          )
        })}
      </div>
    </section>
  )
}