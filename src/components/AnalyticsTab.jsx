/**
 * components/AnalyticsTab.jsx
 * Interactive charts (bar / area) with monthly / all-time views.
 */
import { useState, useMemo } from 'react'
import {
  BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { buildDailyChart, buildMonthlyChart, fmtIN, fmtCrore } from '../utils/format'
import { Card, SectionTitle, SegmentedToggle, EmptyState, StatBox, Badge } from './ui'

const TOOLTIP_STYLE = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '10px 14px',
  fontFamily: "'DM Sans',sans-serif",
  fontSize: 12,
  boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
}

export default function AnalyticsTab() {
  const { entries, settings, stats } = useApp()
  const [period, setPeriod]       = useState('30d')
  const [chartType, setChartType] = useState('bar')

  const chartData = useMemo(() => {
    if (period === '7d')  return buildDailyChart(entries, settings.malaDivider, 7)
    if (period === '30d') return buildDailyChart(entries, settings.malaDivider, 30)
    return buildMonthlyChart(entries, settings.malaDivider)
  }, [entries, settings.malaDivider, period])

  const emoStats = useMemo(() => {
    const last7 = entries.slice(-7)
    let restless = 0, numb = 0, practicedAnyway = 0, positive = 0
    const emoCount = {}

    last7.forEach(e => {
      if (e.feelings?.includes('restless')) restless++
      if (e.feelings?.includes('numb')) numb++
      if (e.feelings?.includes('focused') || e.feelings?.includes('calm')) positive++
      if (e.practicedAnyway) practicedAnyway++
      if (e.emotions) {
        e.emotions.forEach(emo => {
          emoCount[emo] = (emoCount[emo] || 0) + 1
        })
      }
    })

    const topEmotions = Object.entries(emoCount)
      .sort((a, b) => b[1] - a[1])
      .map(([emo, count]) => ({ emo, count }))

    return { restless, numb, practicedAnyway, positive, topEmotions, days: last7.length }
  }, [entries])

  const hasData    = chartData.some(d => d.malas > 0)
  const xInterval  = period === '7d' ? 0 : period === '30d' ? 4 : 0
  const labelAngle = period === 'all' ? -30 : -45

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    const d = payload[0]?.payload
    return (
      <div style={TOOLTIP_STYLE}>
        <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{label}</div>
        <div style={{ color: 'var(--saffron)' }}>📿 {fmtIN(d?.malas)} malas</div>
        <div style={{ color: 'var(--indigo-mid)', marginTop: 2 }}>🕉️ {fmtIN(d?.chants)} chants</div>
      </div>
    )
  }

  return (
    <div className="stagger">
      {/* Summary grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10, marginBottom: 14 }}>
        {[
          { value: fmtIN(stats.totalMalas),     label: 'Total Malas' },
          { value: fmtCrore(stats.totalChants), label: 'Total Chants' },
          { value: stats.avg7.toFixed(1),       label: '7-Day Daily Avg' },
          { value: stats.best,                  label: 'Best Day (malas)' },
        ].map((s, i) => (
          <div key={i} className="animate-fade-in" style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 13, padding: '16px 14px',
            boxShadow: 'var(--shadow-sm)',
            animationDelay: `${i * 0.07}s`,
          }}>
            <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 28, fontWeight: 600, color: 'var(--indigo)' }}>
              {s.value}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontWeight: 500 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Chart card */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <SectionTitle icon="📊">Malas Over Time</SectionTitle>
          <SegmentedToggle
            value={chartType}
            onChange={setChartType}
            options={[{ value: 'bar', label: '▐ Bar' }, { value: 'area', label: '⌇ Area' }]}
          />
        </div>

        <div style={{ marginBottom: 14 }}>
          <SegmentedToggle
            value={period}
            onChange={setPeriod}
            options={[
              { value: '7d',  label: '7 Days'   },
              { value: '30d', label: '30 Days'  },
              { value: 'all', label: 'All Time' },
            ]}
          />
        </div>

        {!hasData ? (
          <EmptyState icon="📊" title="No data yet" subtitle="Log some practice sessions to see your chart here." />
        ) : (
          <div style={{ height: 230, marginTop: 8 }}>
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={chartData} margin={{ top: 4, right: 4, left: -22, bottom: 24 }}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--saffron)" />
                      <stop offset="100%" stopColor="var(--indigo)" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
                    angle={labelAngle}
                    textAnchor="end"
                    interval={xInterval}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--indigo-pale)' }} />
                  <Bar dataKey="malas" fill="url(#barGrad)" radius={[5, 5, 0, 0]} maxBarSize={32} />
                </BarChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -22, bottom: 24 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="var(--saffron)" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="var(--indigo)" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
                    angle={labelAngle}
                    textAnchor="end"
                    interval={xInterval}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="malas"
                    stroke="var(--saffron)"
                    strokeWidth={2.5}
                    fill="url(#areaGrad)"
                    dot={false}
                    activeDot={{ r: 5, fill: 'var(--saffron)' }}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Streak insight */}
      <Card>
        <SectionTitle icon="🔥">Streak & Consistency</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          <StatBox value={`${stats.streak}🔥`} label="Current Streak" />
          <StatBox value={`${stats.longest}🏆`} label="Best Streak" />
          <StatBox value={stats.avg30.toFixed(1)} label="30-Day Avg" />
        </div>
      </Card>

      {/* Weekly Emotional Insights */}
      <Card>
        <SectionTitle icon="💧">Weekly Emotional Insights (Last 7 Days)</SectionTitle>
        {emoStats.days === 0 ? (
          <EmptyState icon="🧘" title="No practice logged" subtitle="Log your feelings after practice to see insights." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              <StatBox value={`${emoStats.practicedAnyway}/${emoStats.days}`} label="Pushed Through" icon="💪" />
              <StatBox value={emoStats.positive} label="Focused / Calm" icon="✨" />
              <StatBox value={emoStats.restless} label="Restless Days" icon="🌪️" />
              <StatBox value={emoStats.numb} label="Numb Days" icon="🧊" />
            </div>

            {emoStats.topEmotions.length > 0 && (
              <div style={{ background: 'var(--warm)', borderRadius: 12, padding: 14, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>
                  Dominant Emotions
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {emoStats.topEmotions.map(({ emo, count }) => (
                    <Badge key={emo} color="indigo">
                      {emo} <span style={{ opacity: 0.7, marginLeft: 4 }}>×{count}</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
