/**
 * components/LiveTimer.jsx
 * A persistent session timer for tracking active chanting time.
 */
import { useState, useEffect } from 'react'
import { useApp, todayISO } from '../context/AppContext'
import { Card, Button } from './ui'

function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  
  const pad = (num) => num.toString().padStart(2, '0')
  
  if (h > 0) {
    return `${pad(h)}:${pad(m)}:${pad(s)}`
  }
  return `${pad(m)}:${pad(s)}`
}

export default function LiveTimer() {
  const { timerState, updateTimer } = useApp()
  const [liveSeconds, setLiveSeconds] = useState(timerState?.elapsedSeconds || 0)

  useEffect(() => {
    let interval = null
    
    if (!timerState) return

    // Safety check: if date changed, reset the timer silently
    if (timerState.date !== todayISO()) {
      updateTimer({ date: todayISO(), elapsedSeconds: 0, isRunning: false, lastStarted: null })
      setLiveSeconds(0)
      return
    }

    if (timerState.isRunning && timerState.lastStarted) {
      // Immediate update
      setLiveSeconds(timerState.elapsedSeconds + Math.floor((Date.now() - timerState.lastStarted) / 1000))
      
      interval = setInterval(() => {
        setLiveSeconds(timerState.elapsedSeconds + Math.floor((Date.now() - timerState.lastStarted) / 1000))
      }, 1000)
    } else {
      setLiveSeconds(timerState.elapsedSeconds)
    }

    return () => clearInterval(interval)
  }, [timerState, updateTimer])

  const handleStart = () => {
    updateTimer({ isRunning: true, lastStarted: Date.now(), date: todayISO() })
  }

  const handlePause = () => {
    if (!timerState?.isRunning) return
    const elapsedNow = timerState.elapsedSeconds + Math.floor((Date.now() - timerState.lastStarted) / 1000)
    updateTimer({
      isRunning: false,
      elapsedSeconds: elapsedNow,
      lastStarted: null
    })
  }

  const handleReset = () => {
    if (confirm('Reset your session timer to 00:00?')) {
      updateTimer({ date: todayISO(), elapsedSeconds: 0, isRunning: false, lastStarted: null })
    }
  }

  if (!timerState) return null

  return (
    <Card style={{ 
      background: 'linear-gradient(135deg, var(--saffron-light), var(--card))',
      border: '1px solid var(--saffron-glow)',
      textAlign: 'center',
      padding: '28px 16px',
      marginBottom: 20
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--saffron)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
        Live Session Timer
      </div>
      
      <div style={{ 
        fontFamily: "'DM Sans', sans-serif", 
        fontSize: 54, 
        fontWeight: 300, 
        color: timerState.isRunning ? 'var(--indigo)' : 'var(--text-mid)',
        lineHeight: 1,
        marginBottom: 24,
        fontVariantNumeric: 'tabular-nums'
      }}>
        {formatTime(liveSeconds)}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
        {!timerState.isRunning ? (
          <Button onClick={handleStart} style={{ padding: '12px 28px', fontSize: 16 }}>
            ▶ Start
          </Button>
        ) : (
          <Button variant="secondary" onClick={handlePause} style={{ padding: '12px 28px', fontSize: 16, borderColor: 'var(--saffron)', color: 'var(--indigo)' }}>
            ⏸ Pause
          </Button>
        )}
        
        {liveSeconds > 0 && !timerState.isRunning && (
          <Button variant="ghost" onClick={handleReset} style={{ padding: '12px 20px' }}>
            Reset
          </Button>
        )}
      </div>
    </Card>
  )
}
