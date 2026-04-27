/**
 * LoginPage.jsx
 * Clean, minimal login gate powered by Supabase Auth.
 */
import { useState, useRef } from 'react'
import { supabase } from '../utils/supabase'

/* ── Main login component ───────────────────────────────────────────────── */
export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [shake, setShake]       = useState(false)
  const [reveal, setReveal]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const passwordRef = useRef(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }

    setLoading(true)
    setError('')
    
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password
    })

    if (authError) {
      setLoading(false)
      setError(authError.message || 'Incorrect credentials. Please try again.')
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setPassword('')
      passwordRef.current?.focus()
    }
    // On success, App.jsx's onAuthStateChange listener picks it up automatically.
  }

  return (
    <div style={styles.root}>
      {/* Subtle background */}
      <div style={styles.bg} />

      {/* Card */}
      <div style={{ ...styles.card, animation: 'cardFadeIn 0.5s ease both' }}>

        {/* Lotus icon */}
        <div style={styles.iconWrap}>
          <span style={styles.iconText}>🪷</span>
        </div>

        {/* Title */}
        <h1 style={styles.title}>Shree Radha</h1>
        <p style={styles.subtitle}>Enter the Divine Realm of Shree Radha</p>

        <hr style={styles.hr} />

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ width: '100%', marginTop: 20 }} noValidate>
          
          {/* Email */}
          <label style={styles.label} htmlFor="nj-email">Email</label>
          <div style={{ ...styles.inputWrap, marginBottom: 16 }}>
            <input
              id="nj-email"
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              placeholder="Enter your email"
              autoComplete="email"
              style={styles.input}
              disabled={loading}
            />
          </div>

          {/* Password */}
          <label style={styles.label} htmlFor="nj-password">Password</label>
          <div
            style={{
              ...styles.inputWrap,
              ...(shake ? { animation: 'shake 0.45s ease' } : {}),
            }}
          >
            <input
              id="nj-password"
              ref={passwordRef}
              type={reveal ? 'text' : 'password'}
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              placeholder="Enter your password"
              autoComplete="current-password"
              style={styles.input}
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setReveal(r => !r)}
              style={styles.revealBtn}
              tabIndex={-1}
              aria-label={reveal ? 'Hide password' : 'Show password'}
            >
              {reveal ? '🙈' : '👁️'}
            </button>
          </div>

          {error && (
            <p style={styles.errorMsg}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.75 : 1,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Verifying…' : 'Radhe Radhe 🙏'}
          </button>
        </form>

        <p style={styles.footer}>Personal devotional space · secure access</p>
      </div>

      <style>{`
        @keyframes cardFadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%      { transform: translateX(-7px); }
          40%      { transform: translateX(7px); }
          60%      { transform: translateX(-4px); }
          80%      { transform: translateX(4px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        input:focus {
          outline: none;
          border-color: var(--saffron-dark);
          box-shadow: 0 0 0 3px var(--saffron-glow);
        }
      `}</style>
    </div>
  )
}

/* ── Styles ─────────────────────────────────────────────────────────────── */
const styles = {
  root: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    background: 'var(--cream)',
    fontFamily: "'DM Sans', sans-serif",
  },
  bg: {
    position: 'absolute', inset: 0,
    background: 'radial-gradient(circle at top right, var(--saffron-light) 0%, transparent 40%), radial-gradient(circle at bottom left, var(--indigo-pale) 0%, transparent 40%)',
    opacity: 0.6, pointerEvents: 'none'
  },
  card: {
    position: 'relative', zIndex: 10,
    background: 'var(--card)', padding: '40px 32px',
    borderRadius: 24, width: '100%', maxWidth: 360,
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
  },
  iconWrap: {
    width: 64, height: 64, borderRadius: '50%',
    background: 'var(--saffron-light)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, boxShadow: 'inset 0 2px 4px rgba(244,160,35,0.2)'
  },
  iconText: { fontSize: 32 },
  title: {
    fontFamily: "'Crimson Pro', serif", fontSize: 28, fontWeight: 700,
    color: 'var(--text)', margin: '0 0 6px 0', letterSpacing: '-0.02em',
  },
  subtitle: {
    fontSize: 13, color: 'var(--text-mid)', margin: 0, textAlign: 'center'
  },
  hr: {
    width: 40, height: 2, background: 'var(--saffron)',
    border: 'none', borderRadius: 2, margin: '24px 0 0 0', opacity: 0.5
  },
  label: {
    display: 'block', fontSize: 12, fontWeight: 600,
    color: 'var(--text-mid)', marginBottom: 8, textAlign: 'left',
  },
  inputWrap: {
    position: 'relative', width: '100%', marginBottom: 20,
  },
  input: {
    width: '100%', padding: '14px 44px 14px 16px',
    fontSize: 15, color: 'var(--text)', background: 'var(--bg)',
    border: '1.5px solid var(--border)', borderRadius: 12,
    transition: 'all 0.2s ease', boxSizing: 'border-box'
  },
  revealBtn: {
    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', padding: 4, cursor: 'pointer',
    fontSize: 16, opacity: 0.6,
  },
  errorMsg: {
    color: 'var(--danger)', fontSize: 13, fontWeight: 500,
    margin: '-8px 0 16px 0', textAlign: 'center',
  },
  submitBtn: {
    width: '100%', padding: '14px', borderRadius: 12,
    background: 'var(--saffron)', color: '#fff',
    border: 'none', fontSize: 16, fontWeight: 600,
    boxShadow: '0 4px 12px rgba(244,160,35,0.25)', transition: 'all 0.2s',
  },
  footer: {
    fontSize: 11, color: 'var(--text-muted)', marginTop: 24,
    textTransform: 'uppercase', letterSpacing: '0.05em',
  }
}
