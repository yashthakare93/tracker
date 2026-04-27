/**
 * components/Header.jsx
 * Top app bar with logo, theme toggle, and logout.
 */
import { useApp } from '../context/AppContext'
import { supabase } from '../utils/supabase'

export function Header() {
  const { settings, updateSettings } = useApp()

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '18px 0 14px',
      borderBottom: '1px solid var(--border)',
      marginBottom: 18,
      position: 'sticky', top: 0,
      background: 'var(--cream)',
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
        <div style={{
          width: 42, height: 42,
          background: 'linear-gradient(135deg, var(--saffron), var(--indigo))',
          borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, boxShadow: '0 3px 12px var(--saffron-glow)',
        }}>
          🪷
        </div>
        <div>
          <h1 style={{
            fontFamily: "'Crimson Pro', serif",
            fontSize: 22, fontWeight: 600,
            color: 'var(--indigo)', lineHeight: 1,
          }}>
            Shree Radha
          </h1>
          <p style={{
            fontSize: 10.5, color: 'var(--text-muted)',
            fontStyle: 'italic', marginTop: 1, letterSpacing: '0.04em',
          }}>
            Divine Love & Practice Tracker
          </p>
        </div>
      </div>

      {/* Controls row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Theme toggle */}
        <button
          onClick={() => updateSettings({ darkMode: !settings.darkMode })}
          title={settings.darkMode ? 'Switch to Light' : 'Switch to Dark'}
          style={{
            background: 'var(--warm)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 17, cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--saffron)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
        >
          {settings.darkMode ? '☀️' : '🌙'}
        </button>

        {/* Logout */}
        <button
          title="Lock — return to sacred gate"
          onClick={async () => { await supabase.auth.signOut() }}
          style={{
            background: 'var(--warm)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 16, cursor: 'pointer',
            transition: 'all 0.2s',
            color: 'var(--text-muted)',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--saffron)'; e.currentTarget.style.color = 'var(--saffron)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)' }}
        >
          🔒
        </button>
      </div>
    </header>
  )
}

/**
 * components/Nav.jsx
 * Bottom-style tab navigation.
 */
const TABS = [
  { id: 'log',       icon: '📿', label: 'Log'       },
  { id: 'progress',  icon: '🎯', label: 'Progress'  },
  { id: 'analytics', icon: '📊', label: 'Analytics' },
  { id: 'notes',     icon: '📖', label: 'Journal'   },
  { id: 'settings',  icon: '⚙️', label: 'Settings'  },
]

export function Nav({ active, onChange }) {
  return (
    <nav style={{
      display: 'flex', gap: 4,
      background: 'var(--warm)',
      border: '1px solid var(--border)',
      borderRadius: 14, padding: 4,
      marginBottom: 20,
    }}>
      {TABS.map(tab => {
        const isActive = active === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            style={{
              flex: 1,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              padding: '9px 4px',
              border: 'none', borderRadius: 10, cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 11, fontWeight: isActive ? 700 : 500,
              color: isActive ? 'var(--indigo)' : 'var(--text-muted)',
              background: isActive ? 'var(--card)' : 'transparent',
              boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            <span style={{ fontSize: 17 }}>{tab.icon}</span>
            {tab.label}
          </button>
        )
      })}
    </nav>
  )
}
