/**
 * components/SettingsTab.jsx
 * App settings: goal, mala multiplier, theme, data import/export/clear.
 */
import { useState } from 'react'
import { useApp, DEFAULT_SETTINGS } from '../context/AppContext'
import { fmtIN, fmtCrore } from '../utils/format'
import { Card, Field, Input, Button, Toast } from './ui'

// ── Section heading ───────────────────────────────────────────────────────
function SettingsSection({ title, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        fontSize: 10, fontWeight: 800, letterSpacing: '0.10em', textTransform: 'uppercase',
        color: 'var(--indigo)', marginBottom: 12, paddingBottom: 6,
        borderBottom: '1px solid var(--border)',
      }}>
        {title}
      </div>
      {children}
    </div>
  )
}

// ── Setting row (label + control) ─────────────────────────────────────────
function SettingRow({ label, desc, children }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '12px 0', borderBottom: '1px solid var(--border)',
    }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{label}</div>
        {desc && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>}
      </div>
      <div>{children}</div>
    </div>
  )
}

// ── Toggle switch ─────────────────────────────────────────────────────────
function Toggle({ checked, onChange }) {
  return (
    <label className="toggle-switch">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <div className="toggle-track" />
    </label>
  )
}

export default function SettingsTab() {
  const { settings, updateSettings, entries, importData, clearAllData } = useApp()

  const [goalInput, setGoalInput]     = useState(String(settings.goal))
  const [malaInput, setMalaInput]     = useState(String(settings.malaDivider))
  const [mantraInput, setMantraInput] = useState(settings.mantraName || 'Shree Radha')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const saveGoalSettings = () => {
    const g = parseInt(goalInput)
    const m = parseInt(malaInput)
    if (!g || g < 1 || !m || m < 1) {
      showToast('Please enter valid positive numbers.', 'error')
      return
    }
    updateSettings({ goal: g, malaDivider: m, mantraName: mantraInput.trim() || 'Shree Radha' })
    showToast('Settings saved!')
  }

  // ── Export ──────────────────────────────────────────────────────────────
  const handleExport = () => {
    const data   = { entries, settings, exportedAt: new Date().toISOString(), version: 1 }
    const blob   = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url    = URL.createObjectURL(blob)
    const a      = document.createElement('a')
    a.href       = url
    a.download   = `namjap_backup_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('Data exported successfully!')
  }

  // ── Import ──────────────────────────────────────────────────────────────
  const handleImport = () => {
    const input    = document.createElement('input')
    input.type     = 'file'
    input.accept   = '.json'
    input.onchange = e => {
      const file = e.target.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = ev => {
        try {
          const data = JSON.parse(ev.target.result)
          if (!data?.entries || !Array.isArray(data.entries)) throw new Error('Invalid format')
          importData(data)
          showToast(`Imported ${data.entries.length} entries successfully!`)
        } catch {
          showToast('Could not parse file. Make sure it is a valid Nam Jap export.', 'error')
        }
      }
      reader.readAsText(file)
    }
    document.body.appendChild(input)
    input.click()
    document.body.removeChild(input)
  }

  // ── Clear ───────────────────────────────────────────────────────────────
  const handleClear = () => {
    if (!confirm('⚠️ This will permanently delete ALL your practice data.\n\nAre you sure?')) return
    if (!confirm('Final confirmation: your entire history will be erased. Continue?')) return
    clearAllData()
    showToast('All data cleared.', 'info')
  }

  // Storage usage estimate
  const storageSize = (() => {
    try {
      const raw = localStorage.getItem('namjap_tracker_v1') || ''
      return (raw.length / 1024).toFixed(1)
    } catch { return '?' }
  })()

  return (
    <div className="stagger">
      {toast && <Toast type={toast.type}>{toast.msg}</Toast>}

      {/* Goal & Practice */}
      <Card>
        <SettingsSection title="🎯 Goal & Practice">
          <Field
            label="Total Chant Goal"
            hint={`Currently: ${fmtCrore(parseInt(goalInput) || 0)} chants`}
          >
            <Input
              type="number"
              value={goalInput}
              onChange={e => setGoalInput(e.target.value)}
              placeholder="70000000"
            />
          </Field>

          <Field
            label="Chants Per Mala"
            hint="Traditional Japa Mala has 108 beads"
          >
            <Input
              type="number"
              value={malaInput}
              onChange={e => setMalaInput(e.target.value)}
              placeholder="108"
            />
          </Field>

          <Field label="Mantra Name" hint="Label shown throughout the app">
            <Input
              type="text"
              value={mantraInput}
              onChange={e => setMantraInput(e.target.value)}
              placeholder="Shree Radha"
              maxLength={40}
            />
          </Field>

          <Button onClick={saveGoalSettings} style={{ width: '100%', marginTop: 4 }}>
            Save Settings
          </Button>
        </SettingsSection>
      </Card>

      {/* Appearance */}
      <Card>
        <SettingsSection title="🌓 Appearance">
          <SettingRow label="Dark Mode" desc="Softer palette for evening practice">
            <Toggle
              checked={settings.darkMode}
              onChange={v => updateSettings({ darkMode: v })}
            />
          </SettingRow>
        </SettingsSection>
      </Card>

      {/* Data Management */}
      <Card>
        <SettingsSection title="💾 Data Management">
          <div style={{
            background: 'var(--warm)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '10px 14px',
            fontSize: 12, color: 'var(--text-muted)',
            marginBottom: 14, lineHeight: 1.6,
          }}>
            <strong style={{ color: 'var(--text)' }}>{entries.length} entries</strong> stored ·{' '}
            <strong style={{ color: 'var(--text)' }}>{storageSize} KB</strong> used of ~5 MB limit
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <Button variant="secondary" onClick={handleExport}>⬇️ Export JSON</Button>
            <Button variant="secondary" onClick={handleImport}>⬆️ Import JSON</Button>
            <Button variant="danger"    onClick={handleClear}>🗑️ Clear All Data</Button>
          </div>

          <div style={{
            background: 'var(--indigo-pale)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '12px 14px',
            fontSize: 12, color: 'var(--text-mid)', lineHeight: 1.7,
          }}>
            <strong>💡 Tips:</strong><br />
            • Export regularly to keep a backup on your device.<br />
            • Import lets you restore or migrate data across browsers.<br />
            • localStorage is cleared if you clear browser site data.<br />
            • For long-term storage, export to Google Drive or email.
          </div>
        </SettingsSection>
      </Card>

      {/* About */}
      <Card style={{ textAlign: 'center', padding: 32, background: 'linear-gradient(135deg, var(--saffron-light), var(--card))', border: '1px solid var(--saffron)' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🪷</div>
        <div style={{
          fontFamily: "'Crimson Pro',serif",
          fontSize: 22, fontStyle: 'italic', fontWeight: 600,
          color: 'var(--indigo)', marginBottom: 8, lineHeight: 1.4,
        }}>
          "Radhe Radhe Shyam Mila De"
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-mid)', marginBottom: 20, fontWeight: 500 }}>
          Surrender completely to the Divine Love.
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Digital Vrindavan · v1.0
        </div>
      </Card>
    </div>
  )
}
