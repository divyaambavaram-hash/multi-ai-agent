import { useState } from 'react'

import Sidebar from './components/Sidebar'
import Header from './components/Header'
import SearchBox from './components/SearchBox'
import AgentActivity from './components/AgentActivity'
import ResearchReport from './components/ResearchReport'
import LoadingState from './components/LoadingState'

import { parseReport } from './utils/reportParser'

const API_URL = 'http://localhost:8000'

export default function App() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activity, setActivity] = useState([])
  const [report, setReport] = useState(null)
  const [history, setHistory] = useState([])

  async function startResearch(customQuery = null) {
    const researchQuery = customQuery ?? query

    if (!researchQuery.trim() || loading) return

    setQuery(researchQuery)
    setLoading(true)
    setError('')
    setReport(null)

    setActivity([
      {
        step: 'Understanding request',
        status: 'completed',
      },
    ])

    try {
      const res = await fetch(`${API_URL}/research`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: researchQuery.trim(),
        }),
      })

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`)
      }

      const data = await res.json()

      const newActivity = data.activity || []

      setActivity([
        {
          step: 'Understanding request',
          status: 'completed',
        },
        ...newActivity,
        {
          step: 'Report generated',
          status: 'completed',
        },
      ])

      const parsedReport = parseReport(data.report || '')

      setReport(parsedReport)

      // Add search to history
      const historyItem = {
        id: Date.now(),
        query: researchQuery.trim(),
        report: parsedReport,
        date: new Date().toLocaleString(),
      }

      setHistory((prev) => {
        const updated = [
          historyItem,
          ...prev.filter(
            (item) =>
              item.query.toLowerCase() !==
              researchQuery.trim().toLowerCase()
          ),
        ]

        return updated.slice(0, 10)
      })
    } catch (err) {
      setError(
        err.message ||
          'Something went wrong. Please make sure the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  function loadHistory(item) {
    setQuery(item.query)
    setReport(item.report)
    setError('')

    setActivity([
      {
        step: 'Previous research loaded',
        status: 'completed',
      },
    ])
  }

  function newSearch() {
    setQuery('')
    setReport(null)
    setActivity([])
    setError('')
  }

  function clearHistory() {
    setHistory([])
  }

  return (
    <div className="app-layout">

      <Sidebar
        history={history}
        onHistorySelect={loadHistory}
        onNewSearch={newSearch}
        onClearHistory={clearHistory}
      />

      <div className="main-area">

        <Header />

        <main className="main-content">

          <SearchBox
            query={query}
            setQuery={setQuery}
            onSearch={() => startResearch()}
            onClear={newSearch}
            loading={loading}
          />

          {loading && <LoadingState />}

          {error && (
            <div className="error-card">

              <div className="error-icon">
                !
              </div>

              <div>
                <strong>Research failed</strong>

                <p>{error}</p>
              </div>

            </div>
          )}

          {activity.length > 0 && (
            <AgentActivity
              activity={activity}
              loading={loading}
            />
          )}

          {report && (
            <ResearchReport
              report={report}
              query={query}
            />
          )}

        </main>

        <footer className="footer">
          <span>Market Research AI Agent</span>
          <span>AI-powered research workspace</span>
        </footer>

      </div>

    </div>
  )
}