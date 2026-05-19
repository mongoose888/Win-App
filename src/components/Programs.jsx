import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Programs({ coachId }) {
  const [programs, setPrograms] = useState([])
  const [videos, setVideos] = useState([])
  const [players, setPlayers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [detailModal, setDetailModal] = useState(null)
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [exForm, setExForm] = useState({ video_id: '', sets: 3, reps: 10, frequency: 3, notes: '' })

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    const [{ data: pg }, { data: vids }, { data: pl }] = await Promise.all([
      supabase.from('programs').select('*, program_assignments(player_id)').eq('coach_id', coachId).order('created_at'),
      supabase.from('videos').select('id, title, categories(name)').order('title'),
      supabase.from('players').select('id, full_name').eq('coach_id', coachId)
    ])
    setPrograms(pg || [])
    setVideos(vids || [])
    setPlayers(pl || [])
    if (vids?.length) setExForm(f => ({ ...f, video_id: vids[0].id }))
    setLoading(false)
  }

  const addProgram = async () => {
    if (!newName) return
    await supabase.from('programs').insert({ name: newName, coach_id: coachId })
    setNewName('')
    setShowModal(false)
    loadData()
  }

  const openDetail = async (pg) => {
    setDetailModal(pg)
    const { data } = await supabase.from('exercises')
      .select('*, videos(id, title)')
      .eq('program_id', pg.id)
      .order('sort_order')
    setExercises(data || [])
    if (videos.length) setExForm(f => ({ ...f, video_id: videos[0].id }))
  }

  const addExercise = async () => {
    if (!exForm.video_id) return
    await supabase.from('exercises').insert({
      program_id: detailModal.id,
      video_id: exForm.video_id,
      sets: parseInt(exForm.sets),
      reps: parseInt(exForm.reps),
      frequency: parseInt(exForm.frequency),
      notes: exForm.notes,
      sort_order: exercises.length
    })
    const { data } = await supabase.from('exercises').select('*, videos(id, title)').eq('program_id', detailModal.id).order('sort_order')
    setExercises(data || [])
    setExForm({ video_id: videos[0]?.id || '', sets: 3, reps: 10, frequency: 3, notes: '' })
  }

  const deleteExercise = async (id) => {
    await supabase.from('exercises').delete().eq('id', id)
    setExercises(prev => prev.filter(e => e.id !== id))
  }

  const deleteProgram = async (id) => {
    if (!confirm('Delete this program?')) return
    await supabase.from('programs').delete().eq('id', id)
    setPrograms(prev => prev.filter(p => p.id !== id))
  }

  if (loading) return <div className="loading-inline">Loading...</div>

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Programs</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ New program</button>
      </div>
      {programs.length === 0 && <div className="empty-state">📋<br/>No programs yet.</div>}
      {programs.map(pg => (
        <div key={pg.id} className="card" style={{cursor:'pointer'}} onClick={() => openDetail(pg)}>
          <div className="program-row">
            <div>
              <div className="player-name">{pg.name}</div>
              <div className="player-meta">Assigned to {pg.program_assignments?.length || 0} player{pg.program_assignments?.length !== 1 ? 's' : ''}</div>
            </div>
            <div className="row-actions" onClick={e => e.stopPropagation()}>
              <button className="btn btn-sm btn-danger" onClick={() => deleteProgram(pg.id)}>🗑</button>
            </div>
          </div>
        </div>
      ))}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">New program <span className="modal-close" onClick={() => setShowModal(false)}>✕</span></div>
            <div className="form-group"><label>Program name</label><input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Pre-season Fitness" /></div>
            <button className="btn btn-primary btn-full" onClick={addProgram}>Create program</button>
          </div>
        </div>
      )}

      {detailModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setDetailModal(null)}>
          <div className="modal">
            <div className="modal-title">{detailModal.name} <span className="modal-close" onClick={() => setDetailModal(null)}>✕</span></div>
            {exercises.map((ex, i) => (
              <div key={ex.id} className="exercise-item">
                <div className="exercise-header">
                  <div className="exercise-num">{i+1}</div>
                  <div style={{flex:1,fontSize:13,fontWeight:500}}>{ex.videos?.title}</div>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteExercise(ex.id)}>🗑</button>
                </div>
                <div className="form-row-3">
                  <div><label className="form-label">Sets</label><input type="number" defaultValue={ex.sets} /></div>
                  <div><label className="form-label">Reps</label><input type="number" defaultValue={ex.reps} /></div>
                  <div><label className="form-label">Per week</label><input type="number" defaultValue={ex.frequency} /></div>
                </div>
                {ex.notes && <div className="coach-notes">💬 {ex.notes}</div>}
              </div>
            ))}
            <div className="divider"></div>
            <p style={{fontSize:13,fontWeight:500,marginBottom:8}}>Add exercise</p>
            <div className="form-group">
              <label>Select video</label>
              <select value={exForm.video_id} onChange={e => setExForm({...exForm, video_id: e.target.value})}>
                {videos.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
              </select>
            </div>
            <div className="form-row-3">
              <div><label className="form-label">Sets</label><input type="number" value={exForm.sets} onChange={e => setExForm({...exForm, sets: e.target.value})} /></div>
              <div><label className="form-label">Reps</label><input type="number" value={exForm.reps} onChange={e => setExForm({...exForm, reps: e.target.value})} /></div>
              <div><label className="form-label">Per week</label><input type="number" value={exForm.frequency} onChange={e => setExForm({...exForm, frequency: e.target.value})} /></div>
            </div>
            <div className="form-group">
              <label>Coach notes</label>
              <textarea value={exForm.notes} onChange={e => setExForm({...exForm, notes: e.target.value})} placeholder="Instructions for the player..."></textarea>
            </div>
            <button className="btn btn-primary btn-full" onClick={addExercise}>+ Add exercise</button>
          </div>
        </div>
      )}
    </div>
  )
}
