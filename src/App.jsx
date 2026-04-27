/**
 * App.jsx — Root component
 * Gated by a divine login page — personal use only, no signup.
 */
import { useState, useEffect } from 'react'
import { supabase } from './utils/supabase'
import { AppProvider, useApp } from './context/AppContext'
import { Header, Nav }  from './components/Header'
import LogTab       from './components/LogTab'
import ProgressTab  from './components/ProgressTab'
import AnalyticsTab from './components/AnalyticsTab'
import NotesTab     from './components/NotesTab'
import SettingsTab  from './components/SettingsTab'
import { Spinner }  from './components/ui'
import LoginPage    from './components/LoginPage'

function Shell() {
  const { hydrated } = useApp()
  const [tab, setTab] = useState('log')

  if (!hydrated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner />
      </div>
    )
  }

  const tabs = {
    log:       <LogTab />,
    progress:  <ProgressTab />,
    analytics: <AnalyticsTab />,
    notes:     <NotesTab />,
    settings:  <SettingsTab />,
  }

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '0 16px 60px' }}>
      <Header />
      <Nav active={tab} onChange={setTab} />
      <main key={tab} className="animate-fade-in">
        {tabs[tab]}
      </main>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner />
      </div>
    )
  }

  if (!session) {
    return <LoginPage />
  }

  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
