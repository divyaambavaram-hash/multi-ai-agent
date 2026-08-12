export default function ReportSection({ title, icon, content }) {
  return (
    <article className="report-section">
      <div className="report-section-title">
        <span className="section-icon">{icon}</span>

        <h3>{title}</h3>
      </div>

      <p>{content}</p>
    </article>
  )
}