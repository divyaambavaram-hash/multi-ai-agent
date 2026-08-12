export function downloadTXT(report, query) {
  const content = Object.entries(report)
    .map(([heading, text]) => {
      return `${heading}\n\n${text}\n`
    })
    .join('\n')

  const finalContent =
    `MARKET RESEARCH REPORT\n\n` +
    `Research Query: ${query}\n\n` +
    `${'='.repeat(60)}\n\n` +
    content

  const blob = new Blob([finalContent], {
    type: 'text/plain',
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = 'market-research-report.txt'

  link.click()

  URL.revokeObjectURL(url)
}


export function downloadJSON(report, query) {
  const data = {
    query,
    generatedAt: new Date().toISOString(),
    report,
  }

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    {
      type: 'application/json',
    }
  )

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = 'market-research-report.json'

  link.click()

  URL.revokeObjectURL(url)
}


export async function copyReport(report) {
  const content = Object.entries(report)
    .map(([heading, text]) => {
      return `${heading}\n${text}`
    })
    .join('\n\n')

  await navigator.clipboard.writeText(content)
}