/**
 * AppContext.jsx
 * Centralized state management using Supabase for cloud persistence.
 * Timer state remains in localStorage to prevent excessive network requests.
 */
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { supabase } from '../utils/supabase'

// ── Helpers ───────────────────────────────────────────────────────────────
export const todayISO = () => new Date().toISOString().split('T')[0]

// ── Constants ─────────────────────────────────────────────────────────────
export const DEFAULT_SETTINGS = {
  goal: 70_000_000,
  malaDivider: 108,
  darkMode: false,
  mantraName: 'Shree Radha',
}

export const DEFAULT_TIMER = {
  date: todayISO(),
  elapsedSeconds: 0,
  isRunning: false,
  lastStarted: null,
}

// Timer is local-only
function loadLocalTimer() {
  try {
    const raw = localStorage.getItem('namjap_timer_v1')
    if (!raw) return { ...DEFAULT_TIMER }
    let timer = JSON.parse(raw)
    if (timer.date !== todayISO()) {
      timer = { ...DEFAULT_TIMER, date: todayISO() }
    }
    return timer
  } catch {
    return { ...DEFAULT_TIMER }
  }
}

function saveLocalTimer(timer) {
  try {
    localStorage.setItem('namjap_timer_v1', JSON.stringify(timer))
  } catch (e) {
    console.error('Local storage full', e)
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [entries, setEntries] = useState([])
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS })
  const [timerState, setTimerState] = useState(loadLocalTimer())
  const [hydrated, setHydrated] = useState(false)

  // ── Load from Supabase ──────────────────────────────────────────────────
  useEffect(() => {
    async function fetchData() {
      try {
        const [entriesRes, settingsRes] = await Promise.all([
          supabase.from('entries').select('*').order('date', { ascending: true }),
          supabase.from('settings').select('*').eq('id', 'user_settings').maybeSingle()
        ])

        if (entriesRes.data) {
          // Convert snake_case from DB to camelCase for frontend
          const formattedEntries = entriesRes.data.map(e => ({
            date: e.date,
            malas: e.malas,
            note: e.note,
            feelings: e.feelings || [],
            emotions: e.emotions || [],
            practicedAnyway: e.practiced_anyway,
            createdAt: new Date(e.created_at).getTime(),
            updatedAt: new Date(e.updated_at).getTime()
          }))
          setEntries(formattedEntries)
        }

        if (settingsRes.data) {
          setSettings({
            goal: parseInt(settingsRes.data.goal),
            malaDivider: settingsRes.data.mala_divider,
            darkMode: settingsRes.data.dark_mode,
            mantraName: settingsRes.data.mantra_name || 'Shree Radha'
          })
        } else {
          // Initialize settings in DB if missing
          supabase.from('settings').insert({
            id: 'user_settings',
            goal: DEFAULT_SETTINGS.goal,
            mala_divider: DEFAULT_SETTINGS.malaDivider,
            dark_mode: DEFAULT_SETTINGS.darkMode,
            mantra_name: DEFAULT_SETTINGS.mantraName
          }).then()
        }
      } catch (err) {
        console.error("Error fetching from Supabase:", err)
      } finally {
        setHydrated(true)
      }
    }
    fetchData()
  }, [])

  // Persist timer locally
  useEffect(() => {
    saveLocalTimer(timerState)
  }, [timerState])

  // Dark mode class on <body>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode)
  }, [settings.darkMode])

  // ── Entry CRUD ───────────────────────────────────────────────────────
  const upsertEntry = useCallback(async (entry) => {
    // Optimistic UI update
    setEntries(prev => {
      const idx = prev.findIndex(e => e.date === entry.date)
      const updated = idx >= 0
        ? prev.map((e, i) => (i === idx ? { ...e, ...entry, updatedAt: Date.now() } : e))
        : [...prev, { ...entry, createdAt: Date.now() }]
      return updated.sort((a, b) => a.date.localeCompare(b.date))
    })

    // Supabase update
    const dbPayload = {
      date: entry.date,
      malas: entry.malas,
      note: entry.note || null,
      feelings: entry.feelings || [],
      emotions: entry.emotions || [],
      practiced_anyway: entry.practicedAnyway || false,
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase.from('entries').upsert(dbPayload)
    if (error) console.error("Error upserting entry:", error)
  }, [])

  const deleteEntry = useCallback(async (date) => {
    // Optimistic UI update
    setEntries(prev => prev.filter(e => e.date !== date))

    // Supabase update
    const { error } = await supabase.from('entries').delete().eq('date', date)
    if (error) console.error("Error deleting entry:", error)
  }, [])

  // ── Settings & Timer ──────────────────────────────────────────────────
  const updateSettings = useCallback(async (patch) => {
    const newSettings = { ...settings, ...patch }
    // Optimistic UI
    setSettings(newSettings)

    // Supabase update
    const dbPayload = {
      id: 'user_settings',
      goal: newSettings.goal,
      mala_divider: newSettings.malaDivider,
      dark_mode: newSettings.darkMode,
      mantra_name: newSettings.mantraName
    }

    const { error } = await supabase.from('settings').upsert(dbPayload)
    if (error) console.error("Error updating settings:", error)
  }, [settings])

  const updateTimer = useCallback((patch) => {
    setTimerState(prev => ({ ...prev, ...patch }))
  }, [])

  // ── Bulk operations ──────────────────────────────────────────────────
  const importData = useCallback(async (data) => {
    if (data?.entries && Array.isArray(data.entries)) {
      alert("Cloud Import not fully supported yet in this version.")
    }
  }, [])

  const clearAllData = useCallback(async () => {
    if (!confirm('This will wipe all data from your cloud database. Proceed?')) return
    
    // Clear state
    setEntries([])
    setTimerState({ ...DEFAULT_TIMER })
    setSettings(prev => ({ ...DEFAULT_SETTINGS, darkMode: prev.darkMode }))
    
    // Clear Supabase
    await supabase.from('entries').delete().neq('date', '0')
    await supabase.from('settings').delete().eq('id', 'user_settings')
  }, [])

  // ── Computed stats (memoised) ────────────────────────────────────────
  const stats = useMemo(() => {
    const malaDivider = settings.malaDivider
    const goal = settings.goal

    const totalMalas  = entries.reduce((s, e) => s + (e.malas || 0), 0)
    const totalChants = totalMalas * malaDivider
    const pct         = goal > 0 ? Math.min(100, (totalChants / goal) * 100) : 0
    const remaining   = Math.max(0, goal - totalChants)

    // Rolling averages
    const last7  = entries.slice(-7)
    const last30 = entries.slice(-30)
    const avg7   = last7.length  ? last7.reduce((s, e)  => s + (e.malas || 0), 0) / last7.length  : 0
    const avg30  = last30.length ? last30.reduce((s, e) => s + (e.malas || 0), 0) / last30.length : 0

    // ETA
    const remainingMalas = remaining / malaDivider
    const eta7  = avg7  > 0 ? Math.ceil(remainingMalas / avg7)  : null
    const eta30 = avg30 > 0 ? Math.ceil(remainingMalas / avg30) : null

    const best = entries.reduce((m, e) => Math.max(m, e.malas || 0), 0)

    // Daily average across all logged days
    const dailyAvg = entries.length > 0 ? totalMalas / entries.length : 0

    // Streaks
    const dateSet = new Set(entries.map(e => e.date))
    let streak = 0
    const d = new Date()
    // check today then go backwards
    while (true) {
      const ds = d.toISOString().split('T')[0]
      if (dateSet.has(ds)) { streak++; d.setDate(d.getDate() - 1) }
      else if (streak === 0 && ds === todayISO()) { d.setDate(d.getDate() - 1) } // if today not logged, check yesterday
      else break
    }

    let longest = 0, current = 0
    const sortedDates = Array.from(dateSet).sort()
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) { current = 1; longest = 1; continue }
      const d1 = new Date(sortedDates[i - 1])
      const d2 = new Date(sortedDates[i])
      const diff = (d2 - d1) / (1000 * 60 * 60 * 24)
      if (diff === 1) { current++ } else { current = 1 }
      if (current > longest) longest = current
    }

    return { totalMalas, totalChants, pct, remaining, avg7, avg30, eta7, eta30, streak, longest, dailyAvg, best }
  }, [entries, settings])

  const value = {
    entries,
    settings,
    timerState,
    stats,
    hydrated,
    upsertEntry,
    deleteEntry,
    updateSettings,
    updateTimer,
    importData,
    clearAllData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
