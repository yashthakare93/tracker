/**
 * components/ProgressTab.jsx
 * Goal progress bar, streak tracking, ETA calculator.
 */
import { useApp } from '../context/AppContext'
import { fmtIN, fmtCrore } from '../utils/format'
import { Card, SectionTitle, ProgressBar, StatBox, EmptyState, Badge } from './ui'

const MILESTONES = [
  { target: 10_000_000, label: "1 Crore", desc: "Body/mind purified of negative impressions, restlessness & inertia dissolved. Abiding in truth, calm, and harmony. Protection from future suffering. Courage to face present struggles." },
  { target: 30_000_000, label: "3 Crore", desc: "You can achieve anything in life. Sansar (the world) will love you. Heart becomes pure, kaam (lust) and krodh (anger) can be easily destroyed." },
  { target: 35_000_000, label: "3.5 Crore", badge: "Lifetime Minimum", desc: "A special marker indicating the minimum Nam Jap one should strive to complete in their lifetime." },
  { target: 80_000_000, label: "8 Crore", desc: "Death cannot scare you now. You become Brahm, free from all material attachments like the physical body." },
  { target: 120_000_000, label: "12 Crore", desc: "You have found the ultimate treasure. You can 'buy' God now; God runs after you and you become God's absolute favorite." },
  { target: 130_000_000, label: "13 Crore", desc: "Supreme state. You possess the power to grant Moksh (salvation) to anyone." }
]

function etaDate(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function ProgressTab() {
  const { stats, settings, entries } = useApp()
  const { totalChants, totalMalas, pct, remaining, avg7, avg30, eta7, eta30, streak, longest, dailyAvg, best } = stats

  return (
    <div className="stagger">
      {/* Main progress card */}
      <Card style={{ background: 'linear-gradient(160deg, var(--card) 60%, var(--indigo-pale))' }}>
        <SectionTitle icon="🎯">Sacred Goal Progress</SectionTitle>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 6 }}>
          <div>
            <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 42, fontWeight: 300, color: 'var(--indigo)', lineHeight: 1 }}>
              {fmtCrore(totalChants)}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
              of {fmtCrore(settings.goal)} chants
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 32, fontWeight: 600, color: 'var(--saffron)' }}>
              {pct.toFixed(3)}%
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>complete</div>
          </div>
        </div>

        <ProgressBar pct={pct} height={14} />

        <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
          {fmtCrore(remaining)} chants remaining ·{' '}
          {fmtIN(Math.ceil(remaining / settings.malaDivider))} malas to go
        </div>

        {pct >= 100 && (
          <div style={{
            marginTop: 16, padding: '14px 18px',
            background: 'linear-gradient(135deg, var(--saffron), var(--indigo))',
            borderRadius: 12, color: '#fff', textAlign: 'center',
            fontFamily: "'Crimson Pro',serif", fontSize: 20,
          }}>
            🏆 Radhe Radhe! Divine Goal Achieved! 🪷
          </div>
        )}
      </Card>

      {/* Streaks */}
      <Card>
        <SectionTitle icon="🔥">Streaks</SectionTitle>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <Badge color="saffron">🔥 {streak} Day Current Streak</Badge>
          <Badge color="indigo">🏆 {longest} Day Best Streak</Badge>
          <Badge color="green">📅 {entries.length} Days Logged</Badge>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          <StatBox value={fmtIN(totalMalas)} label="Total Malas" icon="📿" />
          <StatBox value={best} label="Best Day (Malas)" icon="⭐" />
          <StatBox value={dailyAvg.toFixed(1)} label="All-Time Avg" icon="📈" />
        </div>
      </Card>

      {/* ETA */}
      <Card>
        <SectionTitle icon="⏳">Estimated Completion</SectionTitle>
        {entries.length === 0 ? (
          <EmptyState icon="📊" title="No data yet" subtitle="Log your first practice to see ETA estimates." />
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10, marginBottom: 14 }}>
              <div style={{ background: 'var(--warm)', border: '1px solid var(--border)', borderRadius: 13, padding: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
                  At 7-Day Pace
                </div>
                <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 26, color: 'var(--indigo)', fontWeight: 600 }}>
                  {eta7 ? `${fmtIN(eta7)} days` : '—'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                  avg {avg7.toFixed(1)} malas/day
                </div>
              </div>
              <div style={{ background: 'var(--warm)', border: '1px solid var(--border)', borderRadius: 13, padding: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
                  At 30-Day Pace
                </div>
                <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 26, color: 'var(--indigo)', fontWeight: 600 }}>
                  {eta30 ? `${fmtIN(eta30)} days` : '—'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                  avg {avg30.toFixed(1)} malas/day
                </div>
              </div>
            </div>

            {eta7 && pct < 100 && (
              <div style={{
                padding: '12px 16px',
                background: 'var(--indigo-pale)',
                border: '1px solid var(--border)',
                borderRadius: 11, fontSize: 13, color: 'var(--indigo)', lineHeight: 1.6,
              }}>
                🌟 At your current 7-day pace, you'll complete the goal around{' '}
                <strong>{etaDate(eta7)}</strong>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Spiritual Milestones */}
      <Card>
        <SectionTitle icon="🪷">Spiritual Milestones</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {MILESTONES.map((m, i) => {
            const isUnlocked = totalChants >= m.target
            const progressPct = Math.min(100, (totalChants / m.target) * 100)
            
            return (
              <div key={i} style={{
                padding: '16px',
                borderRadius: '12px',
                border: isUnlocked ? '1.5px solid var(--saffron)' : '1px solid var(--border)',
                background: isUnlocked ? 'var(--saffron-light)' : 'var(--warm)',
                transition: 'all 0.3s ease',
                opacity: isUnlocked ? 1 : 0.75,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontSize: 20 }}>{isUnlocked ? '🪷' : '🔒'}</div>
                    <div style={{ 
                      fontFamily: "'Crimson Pro',serif", 
                      fontSize: 18, 
                      fontWeight: 700, 
                      color: isUnlocked ? 'var(--indigo)' : 'var(--text-muted)' 
                    }}>
                      {m.label}
                    </div>
                    {m.badge && (
                      <Badge color={isUnlocked ? "saffron" : "muted"} small>{m.badge}</Badge>
                    )}
                  </div>
                  {!isUnlocked && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                      {fmtCrore(totalChants)} / {fmtCrore(m.target)}
                    </div>
                  )}
                </div>
                
                <div style={{ 
                  fontSize: 13, 
                  lineHeight: 1.6, 
                  color: isUnlocked ? 'var(--text-mid)' : 'var(--text-muted)',
                  paddingLeft: 34
                }}>
                  {m.desc}
                </div>
                
                {!isUnlocked && (
                  <div style={{ paddingLeft: 34, marginTop: 10 }}>
                    <ProgressBar pct={progressPct} height={6} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
