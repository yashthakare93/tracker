/**
 * utils/format.js
 * Number and date formatting helpers used throughout the app.
 */

/** Format with Indian locale (lakhs / crores commas) */
export const fmtIN = (n) =>
  Number(n || 0).toLocaleString('en-IN')

/** Compact crore/lakh display */
export const fmtCrore = (n) => {
  n = Number(n) || 0
  if (n >= 10_000_000) return (n / 10_000_000).toFixed(2) + ' Cr'
  if (n >= 100_000)    return (n / 100_000).toFixed(2) + ' L'
  return fmtIN(n)
}

/** "12 Jan 2025" style */
export const fmtDateLong = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })

/** "Mon, 12 Jan" */
export const fmtDateMed = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short',
  })

/** "Jan '25" for chart axis */
export const fmtMonthShort = (isoMonth) =>
  new Date(isoMonth + '-01').toLocaleDateString('en', { month: 'short', year: '2-digit' })

/** Build chart data for the last N days */
export const buildDailyChart = (entries, malaDivider, days = 30) => {
  const result = []
  const now = new Date()
  const entryMap = Object.fromEntries(entries.map(e => [e.date, e]))
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const ds = d.toISOString().split('T')[0]
    const e  = entryMap[ds]
    result.push({
      date:   ds,
      label:  d.toLocaleDateString('en', { day: 'numeric', month: 'short' }),
      malas:  e ? (e.malas || 0) : 0,
      chants: e ? (e.malas || 0) * malaDivider : 0,
    })
  }
  return result
}

/** Build monthly aggregation */
export const buildMonthlyChart = (entries, malaDivider) => {
  const months = {}
  entries.forEach(e => {
    const m = e.date.slice(0, 7)
    months[m] = (months[m] || 0) + (e.malas || 0)
  })
  return Object.entries(months)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([m, v]) => ({
      date:   m,
      label:  fmtMonthShort(m),
      malas:  v,
      chants: v * malaDivider,
    }))
}
