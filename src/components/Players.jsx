import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Players({ coachId }) {
  const [players, setPlayers] = useState([])
  const [programs, setPrograms] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [assignModal, setAssignModal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ full_name: '', age: '', pin: '', email: '' })

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    const [{ data: pl }, { data: pg }] = await Promise.all([
      supabase.from('players').select('*, program_assignments(program_id)').eq('coach_id', coachId).order('full_name'),
      supabase.from('programs').select('id, name').eq('coach_id', coachId)
    ])
    setPlayers(pl || [])
    setPrograms(pg || [])
    setLoading(false)
  }

  const addPlayer = async () => {
    if (!form.full_name || !form.pin) return
    await supabase.from('players').insert({ ...form, age: parseInt(form.age) || null, coach_id: coachId })
    setShowModal(false)
    setForm({ full_name: '', age: '', pin: '', email: '' })
    loadData()
  }

  const deletePlayer = async (id) => {
    if (!confirm('Delete this player?')) return
    await supabase.from('players').delete().eq('id', id)
    setPlayers(prev => prev.filter(p => p.id !== id))
  }

  const toggleAssign = async (playerId, programId) => {
    const player = players.find(p => p.id === playerId)
    const assigned = player.program_assignments?.some(a => a.program_id === programId)
    if (assigned) {
      await supabase.from('program_assignments').delete().eq('player_id', playerId).eq('program_id', programId)
    } else {
      await supabase.from('program_assignments').insert({ player_id: playerId, program_id: programId })
    }
    loadData()
  }

  const initials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)

  if (loading) return <div className="loading-inline">Loading...</div>

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Players</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Add player</button>
      </div>
      {players.length === 0 && <div className="empty-state">👤<br/>No players yet. Add your first one!</div>}
      {players.map(p => (
        <div key={p.id} className="card">
          <div className="player-row">
            <div className="avatar">{initials(p.full_name)}</div>
            <div className="player-info">
              <div className="player-name">{p.full_name}</div>
              <div className="player-meta">
                {p.age ? `Age ${p.age} · ` : ''}PIN: {p.pin} · {p.program_assignments?.length || 0} program{p.program_assignments?.length !== 1 ? 's' : ''}
              </div>
            </div>
            <div className="row-actions">
              <button className="btn btn-sm" onClick={() => setAssignModal(p)}>📋</button>
              <button className="btn btn-sm btn-danger" onClick={() => deletePlayer(p.id)}>🗑</button>
            </div>
          </div>
        </div>
      ))}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">Add player <span className="modal-close" onClick={() => setShowModal(false)}>✕</span></div>
            <div className="form-group"><label>Full name</label><input type="text" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} placeholder="Player name" /></div>
            <div className="form-group"><label>Age</label><input type="number" value={form.age} onChange={e => setForm({...form, age: e.target.value})} placeholder="15" /></div>
            <div className="form-group"><label>PIN (4 digits)</label><input type="text" value={form.pin} onChange={e => setForm({...form, pin: e.target.value})} placeholder="1234" maxLength={4} /></div>
            <div className="form-group"><label>Email (optional — for notifications)</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="player@example.com" /></div>
            <button className="btn btn-primary btn-full" onClick={addPlayer}>Create profile</button>
          </div>
        </div>
      )}

      {assignModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setAssignModal(null)}>
          <div className="modal">
            <div className="modal-title">Assign programs — {assignModal.full_name} <span className="modal-close" onClick={() => setAssignModal(null)}>✕</span></div>
            {programs.length === 0 && <div className="empty-state" style={{padding:'16px 0'}}>No programs yet.</div>}
            {programs.map(pg => {
              const assigned = assignModal.program_assignments?.some(a => a.program_id === pg.id)
              return (
                <div key={pg.id} className={`card assign-card ${assigned?'assigned':''}`} onClick={() => toggleAssign(assignModal.id, pg.id)}>
                  <div className="assign-row">
                    <div className={`check-circle ${assigned?'done':''}`}>{assigned && '✓'}</div>
                    <div className="player-name">{pg.name}</div>
                  </div>
                </div>
              )
            })}
            <button className="btn btn-full" style={{marginTop:8}} onClick={() => { setAssignModal(null); loadData() }}>Done</button>
          </div>
        </div>
      )}
    </div>
  )
}
