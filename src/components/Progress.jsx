import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Progress({ coachId }) {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    const { data: pl } = await supabase
      .from('players')
      .select(`*, program_assignments(program_id, programs(id, name, exercises(id, videos(title))))`)
      .eq('coach_id', coachId)
      .order('full_name')

    if (pl) {
      const today = new Date().toISOString().split('T')[0]
      const playerData = await Promise.all(pl.map(async p => {
        const { data: ci } = await supabase
          .from('checkins')
          .select('exercise_id, checked_at')
          .eq('player_id', p.id)
          .gte('checked_at', today)
        return { ...p, checkins: ci || [] }
      }))
      setPlayers(playerData)
    }
    setLoading(false)
  }

  const initials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)

  if (loading) return <div className="loading-inline">Loading...</div>

  return (
    <div>
      <h2 className="section-title">Player progress</h2>
      {players.length === 0 && <div className="empty-state">📊<br/>No players yet.</div>}
      {players.map(p => {
        const allExercises = p.program_assignments?.flatMap(a => a.programs?.exercises || []) || []
        const done = p.checkins.length
        const total = allExercises.length
        const pct = total ? Math.round((done / total) * 100) : 0

        return (
          <div key={p.id} className="card">
            <div className="progress-header">
              <div className="avatar">{initials(p.full_name)}</div>
              <div style={{flex:1}}>
                <div className="player-name">{p.full_name}</div>
                <div className="player-meta">{done}/{total} exercises done today</div>
              </div>
              <div className="pct" style={{color: pct >= 70 ? '#1D9E75' : '#D85A30'}}>{pct}%</div>
            </div>
            <div className="progress-bar-wrap"><div className="progress-bar" style={{width:`${pct}%`}}></div></div>
            {allExercises.length > 0 && (
              <>
                <div className="divider"></div>
                {allExercises.map(ex => {
                  const checked = p.checkins.some(c => c.exercise_id === ex.id)
                  return (
                    <div key={ex.id} className="check-item">
                      <div className={`check-circle ${checked?'done':''}`}>{checked && '✓'}</div>
                      <div className={`check-label ${checked?'done':''}`}>{ex.videos?.title || 'Exercise'}</div>
                      <div className="check-date">{checked ? 'Done today' : 'Not done'}</div>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}
