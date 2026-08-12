export function parseReport(reportText) {
  const sections = {}

  if (!reportText) {
    return sections
  }

  const parts = reportText
    .split(/^##\s+/m)
    .map((part) => part.trim())
    .filter(Boolean)

  parts.forEach((part) => {
    const lines = part.split('\n')

    const heading = lines.shift()?.trim()

    if (heading) {
      sections[heading] = lines.join('\n').trim()
    }
  })

  return sections
}