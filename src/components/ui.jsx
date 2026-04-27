/**
 * components/ui.jsx
 * Reusable, styled UI primitives — Card, Button, Input, Badge, Toast, etc.
 */

// ── Card ─────────────────────────────────────────────────────────────────
export function Card({ children, className = '', style = {}, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '20px',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: 14,
        ...style,
      }}
      className={`animate-fade-in ${className}`}
    >
      {children}
    </div>
  )
}

// ── Section Title inside a card ──────────────────────────────────────────
export function SectionTitle({ icon, children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.07em',
      textTransform: 'uppercase', color: 'var(--text-muted)',
      marginBottom: 16,
    }}>
      {icon && <span>{icon}</span>}
      {children}
    </div>
  )
}

// ── Button ────────────────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', onClick, disabled, style = {}, small }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 600,
    fontSize: small ? 12 : 14,
    padding: small ? '7px 14px' : '12px 22px',
    borderRadius: small ? 8 : 11,
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s',
    opacity: disabled ? 0.5 : 1,
    ...style,
  }
  const variants = {
    primary: {
      background: 'linear-gradient(135deg, var(--saffron) 0%, var(--saffron-dark) 100%)',
      color: '#fff',
      boxShadow: '0 3px 14px var(--saffron-glow)',
    },
    secondary: {
      background: 'var(--warm)',
      color: 'var(--text)',
      border: '1px solid var(--border)',
    },
    indigo: {
      background: 'linear-gradient(135deg, var(--indigo), var(--indigo-mid))',
      color: '#fff',
      boxShadow: '0 3px 14px rgba(0,77,64,0.25)', // Using vrindavan green shadow equivalent
    },
    danger: { background: 'var(--danger)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)' },
  }
  return (
    <button
      onClick={disabled ? undefined : onClick}
      style={{ ...base, ...variants[variant] }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {children}
    </button>
  )
}

// ── Form field ────────────────────────────────────────────────────────────
export function Field({ label, hint, error, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label style={{
          display: 'block', marginBottom: 6,
          fontSize: 11, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.06em',
          color: 'var(--text-muted)',
        }}>
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p style={{ marginTop: 4, fontSize: 11, color: 'var(--text-muted)' }}>{hint}</p>}
      {error && <p style={{ marginTop: 4, fontSize: 12, color: 'var(--danger)' }}>⚠ {error}</p>}
    </div>
  )
}

const inputBase = {
  width: '100%', padding: '11px 14px',
  border: '1.5px solid var(--border)',
  borderRadius: 10,
  background: 'var(--warm)',
  color: 'var(--text)',
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 14,
  transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
}

export function Input(props) {
  return <input style={inputBase} {...props} />
}

export function Textarea({ rows = 4, ...props }) {
  return <textarea rows={rows} style={{ ...inputBase, resize: 'vertical', lineHeight: 1.6 }} {...props} />
}

// ── Badge ─────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'saffron', small }) {
  const colors = {
    saffron: { bg: 'var(--saffron)', text: '#fff' },
    indigo:  { bg: 'var(--indigo)',  text: '#fff' },
    green:   { bg: '#3D8F5F',        text: '#fff' },
    muted:   { bg: 'var(--warm)',    text: 'var(--text-muted)', border: '1px solid var(--border)' },
  }
  const c = colors[color] || colors.saffron
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: small ? '2px 8px' : '4px 12px',
      borderRadius: 99,
      fontSize: small ? 10 : 11,
      fontWeight: 700,
      background: c.bg,
      color: c.text,
      border: c.border,
      letterSpacing: '0.03em',
    }}>
      {children}
    </span>
  )
}

// ── Toast / Alert ─────────────────────────────────────────────────────────
export function Toast({ type = 'success', children }) {
  const cfg = {
    success: { bg: 'var(--success-bg)', border: '#3D8F5F44', color: '#2A6644', icon: '✅' },
    error:   { bg: 'var(--danger-bg)',  border: '#C0392B44', color: '#8B1A14', icon: '⚠️' },
    info:    { bg: 'var(--indigo-pale)', border: 'var(--border)', color: 'var(--indigo)', icon: 'ℹ️' },
  }
  const c = cfg[type]
  return (
    <div className="animate-slide-down" style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      background: c.bg, border: `1px solid ${c.border}`, borderRadius: 12,
      padding: '12px 16px', marginBottom: 14, fontSize: 13, color: c.color,
    }}>
      <span>{c.icon}</span>
      <span>{children}</span>
    </div>
  )
}

// ── Stat Box ──────────────────────────────────────────────────────────────
export function StatBox({ value, label, icon }) {
  return (
    <div style={{
      background: 'var(--warm)',
      border: '1px solid var(--border)',
      borderRadius: 13,
      padding: '14px 10px',
      textAlign: 'center',
    }}>
      {icon && <div style={{ fontSize: 18, marginBottom: 4 }}>{icon}</div>}
      <div style={{
        fontFamily: "'Crimson Pro', serif",
        fontSize: 24, fontWeight: 600,
        color: 'var(--indigo)', lineHeight: 1.1,
      }}>
        {value}
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3, fontWeight: 500 }}>
        {label}
      </div>
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────
export function EmptyState({ icon = '🪷', title, subtitle }) {
  return (
    <div style={{
      textAlign: 'center', padding: '44px 20px',
      color: 'var(--text-muted)',
    }}>
      <div style={{ fontSize: 44, marginBottom: 12, opacity: 0.6 }}>{icon}</div>
      {title && <p style={{ fontFamily: "'Crimson Pro',serif", fontSize: 20, color: 'var(--text-mid)', marginBottom: 6 }}>{title}</p>}
      {subtitle && <p style={{ fontSize: 13, lineHeight: 1.6 }}>{subtitle}</p>}
    </div>
  )
}

// ── Loading Spinner ───────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
      <div style={{
        width: 32, height: 32,
        border: '3px solid var(--border)',
        borderTop: '3px solid var(--saffron)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
    </div>
  )
}

// ── Progress Bar ──────────────────────────────────────────────────────────
export function ProgressBar({ pct, height = 12 }) {
  return (
    <div style={{
      background: 'var(--warm-deep)',
      border: '1px solid var(--border)',
      borderRadius: 99, height,
      overflow: 'hidden', marginTop: 10,
    }}>
      <div
        className="progress-fill"
        style={{
          height: '100%',
          width: `${Math.max(0.5, pct)}%`,
          background: 'linear-gradient(90deg, var(--saffron), var(--indigo-light))',
          borderRadius: 99,
          boxShadow: '0 0 8px var(--saffron-glow)',
        }}
      />
    </div>
  )
}

// ── Segmented Toggle ──────────────────────────────────────────────────────
export function SegmentedToggle({ options, value, onChange }) {
  return (
    <div style={{
      display: 'inline-flex',
      background: 'var(--warm)',
      border: '1px solid var(--border)',
      borderRadius: 10, padding: 3, gap: 2,
    }}>
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            padding: '6px 14px',
            borderRadius: 8, border: 'none', cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12, fontWeight: 600,
            transition: 'all 0.2s',
            background: value === opt.value ? 'var(--indigo)' : 'transparent',
            color: value === opt.value ? '#fff' : 'var(--text-muted)',
            boxShadow: value === opt.value ? 'var(--shadow-sm)' : 'none',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

// ── Checkbox ──────────────────────────────────────────────────────────────
export function Checkbox({ checked, onChange, label, disabled }) {
  return (
    <label style={{
      display: 'flex', alignItems: 'center', gap: 10,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.6 : 1,
      fontSize: 13, color: 'var(--text-mid)',
      userSelect: 'none',
    }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        disabled={disabled}
        style={{
          width: 18, height: 18,
          accentColor: 'var(--saffron)',
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      />
      {label}
    </label>
  )
}
