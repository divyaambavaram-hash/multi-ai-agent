import {
  downloadTXT,
  downloadJSON,
  copyReport,
} from '../utils/downloadReport'

export default function ReportActions({
  report,
  query,
}) {

  async function handleCopy() {
    try {
      await copyReport(report)

      alert('Report copied to clipboard!')
    } catch {
      alert('Unable to copy report.')
    }
  }

  return (
    <div className="report-actions">

      <button
        onClick={handleCopy}
        className="action-button"
      >
        <span>⧉</span>
        Copy
      </button>

      <button
        onClick={() => downloadTXT(report, query)}
        className="action-button"
      >
        <span>↓</span>
        TXT
      </button>

      <button
        onClick={() => downloadJSON(report, query)}
        className="action-button primary-action"
      >
        <span>↓</span>
        Download JSON
      </button>

    </div>
  )
}