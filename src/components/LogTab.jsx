/**
 * components/LogTab.jsx
 * Daily mala logging form with validation, live chant preview, emotional logging, and roasts.
 */
import { useState, useEffect, useMemo } from 'react'
import { useApp, todayISO } from '../context/AppContext'
import { fmtIN, fmtCrore } from '../utils/format'
import { Card, SectionTitle, Field, Input, Textarea, Button, Toast, StatBox, Checkbox } from './ui'
import LiveTimer from './LiveTimer'

const ROASTS = [
  "Less than 40 malas? Maya is winning today, my friend. Pick up the beads!",
  "Are we chanting or just holding the bag? 40 is the minimum for the divine realm!",
  "Your mind is resting more than your beads are moving. Get back to it!",
  "Shree Radha is waiting... and you stopped before 40? Let's go!",
  "Did your fingers fall asleep? 40 malas or bust today!",
  "Even the peacocks of Vrindavan are chanting more than you today."
]

export default function LogTab() {
  const { entries, settings, stats, upsertEntry } = useApp()

  const [date, setDate] = useState(todayISO())
  const [malas, setMalas] = useState('')
  const [note, setNote] = useState('')
  
  // Emotional fields
  const [feelings, setFeelings] = useState([])
  const [practicedAnyway, setPracticedAnyway] = useState(false)
  const [emotions, setEmotions] = useState([])

  const [errors, setErrors] = useState({})
  const [toast, setToast] = useState(null)

  const chants = (parseFloat(malas) || 0) * settings.malaDivider
  const todayEntry = entries.find(e => e.date === todayISO())

  // Populate form if an entry for the selected date already exists
  useEffect(() => {
    // Only auto-populate if the user hasn't started typing a new unsaved entry
    // A simple approach is just loading it whenever date changes
    const existing = entries.find(e => e.date === date)
    if (existing) {
      setMalas(existing.malas?.toString() || '')
      setNote(existing.note || '')
      setFeelings(existing.feelings || [])
      setPracticedAnyway(!!existing.practicedAnyway)
      setEmotions(existing.emotions || [])
    } else {
      setMalas('')
      setNote('')
      setFeelings([])
      setPracticedAnyway(false)
      setEmotions([])
    }
    setErrors({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date])

  const toggleArray = (arr, setArr, val) => {
    if (arr.includes(val)) setArr(arr.filter(v => v !== val))
    else setArr([...arr, val])
  }

  const validate = () => {
    const e = {}
    const m = parseFloat(malas)
    if (!malas || isNaN(m) || m <= 0)  e.malas = 'Enter a valid number of malas (e.g. 5 or 2.5)'
    if (m > 10_000)                     e.malas = 'That seems too large. Please verify.'
    if (!date)                          e.date  = 'Please select a date'
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }

    const isUpdate = entries.some(en => en.date === date)
    upsertEntry({ 
      date, 
      malas: parseFloat(malas), 
      note,
      feelings,
      practicedAnyway,
      emotions
    })

    setToast({
      type: 'success',
      msg: isUpdate
        ? `Entry for ${date} updated — ${fmtIN(chants)} chants recorded.`
        : `${fmtIN(chants)} chants saved for ${date}! Keep going 🙏`,
    })
    setTimeout(() => setToast(null), 4000)
  }

  // Roast feature for < 40 malas today
  const todayTotalMalas = todayEntry?.malas || 0
  const showRoast = todayTotalMalas > 0 && todayTotalMalas < 40
  const todaysRoast = useMemo(() => {
    if (!showRoast) return null
    const day = new Date().getDate()
    return ROASTS[day % ROASTS.length]
  }, [showRoast])

  return (
    <div className="stagger">
      {toast && <Toast type={toast.type}>{toast.msg}</Toast>}

      {/* Live Session Timer */}
      <LiveTimer />

      {/* Roast Banner */}
      {showRoast && (
        <div className="animate-fade-in" style={{
          background: 'var(--danger-bg)', border: '1px solid rgba(211,47,47,0.3)',
          borderRadius: 12, padding: '14px 16px', marginBottom: 14,
          display: 'flex', gap: 12, alignItems: 'center',
          boxShadow: '0 4px 12px rgba(211,47,47,0.1)'
        }}>
          <div style={{ fontSize: 24 }}>🔥</div>
          <div style={{ fontSize: 14, fontWeight: 500, color: '#8B1A14', lineHeight: 1.4 }}>
            {todaysRoast}
          </div>
        </div>
      )}

      {/* Today's quick stat banner */}
      {todayEntry && (
        <Card style={{
          background: 'linear-gradient(135deg, var(--indigo-pale), var(--saffron-light))',
          border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>
                Today's Practice
              </div>
              <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 36, fontWeight: 300, color: 'var(--indigo)', lineHeight: 1 }}>
                {todayEntry.malas}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                malas · {fmtIN(todayEntry.malas * settings.malaDivider)} chants
              </div>
            </div>
            <div style={{ fontSize: 44, opacity: 0.75 }}>🪷</div>
          </div>
        </Card>
      )}

      {/* Log form */}
      <Card>
        <SectionTitle icon="🪷">Log Your Practice</SectionTitle>

        <Field label="Date" error={errors.date}>
          <Input
            type="date"
            value={date}
            max={todayISO()}
            onChange={e => { setDate(e.target.value); setErrors(p => ({ ...p, date: '' })) }}
          />
        </Field>

        <Field
          label="Malas Completed"
          hint={`1 mala = ${settings.malaDivider} chants (configurable in Settings)`}
          error={errors.malas}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 10, alignItems: 'end' }}>
            <Input
              type="number"
              placeholder="e.g. 5"
              value={malas}
              min="0"
              step="0.5"
              onChange={e => { setMalas(e.target.value); setErrors(p => ({ ...p, malas: '' })) }}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
            <span style={{ fontSize: 20, color: 'var(--text-muted)', textAlign: 'center', paddingBottom: 2 }}>×</span>
            <div style={{
              padding: '11px 14px',
              background: chants > 0 ? 'var(--indigo-pale)' : 'var(--warm)',
              border: `1.5px solid ${chants > 0 ? 'var(--indigo-light)' : 'var(--border)'}`,
              borderRadius: 10, textAlign: 'center',
              transition: 'all 0.3s',
            }}>
              <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 20, fontWeight: 600, color: 'var(--indigo)' }}>
                {chants > 0 ? fmtIN(chants) : settings.malaDivider}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>
                {chants > 0 ? 'chants' : 'per mala'}
              </div>
            </div>
          </div>
        </Field>

        {/* Extended Emotional Logging */}
        <div style={{ marginTop: 24, marginBottom: 24, padding: '16px', background: 'var(--warm)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--indigo)', marginBottom: 16 }}>
            🌸 How did you feel?
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            <Checkbox 
              label="Deeply connected / Focused" 
              checked={feelings.includes('focused')} 
              onChange={() => toggleArray(feelings, setFeelings, 'focused')} 
            />
            <Checkbox 
              label="Peaceful / Calm" 
              checked={feelings.includes('calm')} 
              onChange={() => toggleArray(feelings, setFeelings, 'calm')} 
            />
            <Checkbox 
              label="Restless / Distracted" 
              checked={feelings.includes('restless')} 
              onChange={() => toggleArray(feelings, setFeelings, 'restless')} 
            />
            <Checkbox 
              label='Numb / "Just going through the motions"' 
              checked={feelings.includes('numb')} 
              onChange={() => toggleArray(feelings, setFeelings, 'numb')} 
            />
          </div>

          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--indigo)', marginBottom: 12 }}>
            🙏 Did you practice anyway?
          </div>
          <div style={{ marginBottom: 20 }}>
            <Checkbox 
              label="Yes — I chanted even though I didn't feel like it" 
              checked={practicedAnyway} 
              onChange={setPracticedAnyway} 
            />
          </div>

          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--indigo)', marginBottom: 12 }}>
            💧 Emotions that arose:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px' }}>
            {['Tears', 'Joy', 'Frustration', 'Peace', 'Nothing notable'].map(emo => (
              <Checkbox 
                key={emo}
                label={emo} 
                checked={emotions.includes(emo)} 
                onChange={() => toggleArray(emotions, setEmotions, emo)} 
              />
            ))}
          </div>
        </div>

        <Field label="✍️ Notes" hint="Optional — deeper reflections from today's practice">
          <Textarea
            placeholder='e.g. "Mind was busy, but I kept returning to the mantra. By bead 80, a little softness returned..."'
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </Field>

        <Button
          onClick={handleSubmit}
          style={{ width: '100%', marginTop: 4, fontSize: 15, padding: '13px 22px' }}
        >
          Save Practice · Radhe Radhe 🙏
        </Button>
      </Card>

      {/* Quick stats */}
      <Card>
        <SectionTitle icon="✨">Practice Snapshot</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          <StatBox value={`${stats.streak}🔥`} label="Day Streak" />
          <StatBox value={stats.avg7.toFixed(1)} label="7-Day Avg" />
          <StatBox value={fmtCrore(stats.totalChants)} label="Total Chants" />
        </div>
        {stats.totalMalas === 0 && (
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 14, fontStyle: 'italic' }}>
            No practice logged yet. Begin your devotion 🪷
          </p>
        )}
      </Card>
    </div>
  )
}
