/**
 * components/NotesTab.jsx
 * Searchable, expandable Practice Journal of all entries with emotional logging.
 */
import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { fmtIN, fmtDateMed } from '../utils/format'
import { Card, Input, Button, Field, Textarea, EmptyState, Badge, Toast } from './ui'

export default function NotesTab() {
  const { entries, settings, upsertEntry, deleteEntry } = useApp()

  const [search, setSearch]   = useState('')
  const [expanded, setExpanded] = useState(null)
  const [editing, setEditing]   = useState(null)
  const [editMalas, setEditMalas] = useState('')
  const [editNote, setEditNote]   = useState('')
  const [toast, setToast] = useState(null)

  // Filtered + reversed (newest first)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...entries]
      .reverse()
      .filter(e =>
        !q ||
        e.date.includes(q) ||
        (e.note || '').toLowerCase().includes(q) ||
        (e.emotions && e.emotions.some(emo => emo.toLowerCase().includes(q)))
      )
  }, [entries, search])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const startEdit = (entry) => {
    setEditing(entry.date)
    setEditMalas(String(entry.malas || ''))
    setEditNote(entry.note || '')
    setExpanded(null)
  }

  const saveEdit = (entry) => {
    const m = parseFloat(editMalas)
    if (!m || m <= 0) return
    // Note: emotional fields are preserved, only malas and notes are editable here
    upsertEntry({ ...entry, malas: m, note: editNote })
    setEditing(null)
    showToast('Entry updated successfully.')
  }

  const handleDelete = (date) => {
    if (!confirm(`Delete entry for ${date}? This cannot be undone.`)) return
    deleteEntry(date)
    setExpanded(null)
    showToast('Entry deleted.', 'info')
  }

  return (
    <div>
      {toast && <Toast type={toast.type}>{toast.msg}</Toast>}

      {/* Search */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <Input
          placeholder="🔍  Search journal by date, keyword, or emotion…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        {search && (
          <Button variant="ghost" small onClick={() => setSearch('')} style={{ padding: '11px 14px' }}>
            ✕
          </Button>
        )}
      </div>

      {/* Count */}
      {entries.length > 0 && (
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 500 }}>
          {filtered.length} of {entries.length} entries in your Journal
        </div>
      )}

      {/* Empty states */}
      {entries.length === 0 && (
        <Card>
          <EmptyState
            icon="📖"
            title="Your Journal is Empty"
            subtitle="Start logging your practice — your spiritual journey will unfold here."
          />
        </Card>
      )}

      {entries.length > 0 && filtered.length === 0 && (
        <Card>
          <EmptyState icon="🔍" title="No results" subtitle="Try searching for a different keyword or feeling." />
        </Card>
      )}

      {/* Entry list */}
      <div className="stagger">
        {filtered.map(entry => {
          const isExpanded = expanded === entry.date
          const isEditing  = editing  === entry.date
          const chants     = (entry.malas || 0) * settings.malaDivider
          
          const hasEmotions = entry.emotions && entry.emotions.length > 0
          const hasFeelings = entry.feelings && entry.feelings.length > 0

          // Editing view
          if (isEditing) {
            return (
              <Card key={entry.date} style={{ border: '1.5px solid var(--indigo-light)', background: 'var(--indigo-pale)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--indigo)', marginBottom: 14 }}>
                  ✏️ Editing — {entry.date}
                </div>
                <Field label="Malas">
                  <Input
                    type="number"
                    value={editMalas}
                    min="0"
                    step="0.5"
                    onChange={e => setEditMalas(e.target.value)}
                  />
                </Field>
                <Field label="Notes">
                  <Textarea
                    rows={3}
                    value={editNote}
                    onChange={e => setEditNote(e.target.value)}
                    placeholder="Update your notes…"
                  />
                </Field>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <Button onClick={() => saveEdit(entry)} style={{ flex: 1 }}>Save Changes</Button>
                  <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              </Card>
            )
          }

          // Expanded view
          if (isExpanded) {
            return (
              <Card key={entry.date} style={{ border: '1.5px solid var(--saffron)', background: 'var(--saffron-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontFamily: "'Crimson Pro',serif", fontSize: 18, color: 'var(--text)', fontWeight: 600 }}>
                      {fmtDateMed(entry.date)}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {entry.date}
                    </div>
                  </div>
                  <Badge color="saffron">📿 {entry.malas} malas</Badge>
                </div>

                {/* Emotional Insights Block */}
                { (hasEmotions || hasFeelings || entry.practicedAnyway) && (
                  <div style={{
                    marginBottom: 14, padding: '12px 14px', background: 'var(--card)',
                    borderRadius: 10, border: '1px solid var(--saffron-glow)'
                  }}>
                    {entry.practicedAnyway && (
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)', marginBottom: 8 }}>
                        💪 Practiced through resistance
                      </div>
                    )}
                    
                    {hasFeelings && (
                      <div style={{ fontSize: 12, color: 'var(--text-mid)', marginBottom: hasEmotions ? 10 : 0 }}>
                        <span style={{ fontWeight: 700, color: 'var(--saffron)' }}>State:</span> {
                          entry.feelings.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(' / ')
                        }
                      </div>
                    )}
                    
                    {hasEmotions && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {entry.emotions.map(emo => (
                          <Badge key={emo} color="indigo" small>{emo}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Journal Note */}
                <div style={{
                  fontSize: 13, color: 'var(--text)', lineHeight: 1.75,
                  background: 'var(--card)', borderRadius: 10, padding: '14px 16px',
                  border: '1px solid var(--border)', minHeight: 48,
                }}>
                  {entry.note
                    ? entry.note
                    : <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No journal entry for this session.</span>
                  }
                </div>

                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12 }}>
                  🪷 {fmtIN(chants)} chants ·{' '}
                  {entry.updatedAt ? `Updated ${new Date(entry.updatedAt).toLocaleDateString()}` : `Saved ${new Date(entry.createdAt || 0).toLocaleDateString()}`}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  <Button variant="secondary" small onClick={() => startEdit(entry)}>✏️ Edit</Button>
                  <Button variant="danger"    small onClick={() => handleDelete(entry.date)}>🗑️ Delete</Button>
                  <Button variant="ghost"     small onClick={() => setExpanded(null)} style={{ marginLeft: 'auto' }}>✕ Close</Button>
                </div>
              </Card>
            )
          }

          // Collapsed row
          return (
            <div
              key={entry.date}
              onClick={() => setExpanded(entry.date)}
              className="animate-fade-in"
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 13, padding: '14px 16px',
                marginBottom: 10, cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--saffron)'
                e.currentTarget.style.background  = 'var(--saffron-light)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border)'
                e.currentTarget.style.background  = 'var(--card)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)' }}>
                  {fmtDateMed(entry.date)}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {hasEmotions && (
                    <div style={{ display: 'flex', gap: 4 }}>
                      {entry.emotions.slice(0, 2).map(emo => (
                        <span key={emo} style={{ 
                          fontSize: 10, background: 'var(--indigo-pale)', color: 'var(--indigo)', 
                          padding: '2px 8px', borderRadius: 6, fontWeight: 600 
                        }}>
                          {emo}
                        </span>
                      ))}
                      {entry.emotions.length > 2 && (
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>
                          +{entry.emotions.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                  <Badge color="saffron" small>📿 {entry.malas}</Badge>
                </div>
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-mid)', lineHeight: 1.5 }}>
                {entry.note
                  ? entry.note.slice(0, 130) + (entry.note.length > 130 ? '…' : '')
                  : <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No journal entry — tap to view details</span>
                }
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>
                  {fmtIN(chants)} chants
                </div>
                {entry.practicedAnyway && (
                  <div style={{ fontSize: 12, opacity: 0.8 }} title="Pushed through resistance">💪</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
