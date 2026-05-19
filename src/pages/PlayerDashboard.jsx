import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function PlayerDashboard({ player, onLogout }) {
  const [programs, setPrograms] = useState([])
  const [checkins, setCheckins] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('week') // week | full

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    // Load assigned programs with exercises and videos
    const { data: assignments } = await supabase
      .from('program_assignments')
      .select(`program_id, programs(id, name, exercises(id, sets, reps, frequency, notes, sort_order, videos(id, title, source_type, url, duration)))`)
      .eq('player_id', player.id)

    if (assignments) {
      const progs = assignments.map(a => a.programs).filter(Boolean)
      setPrograms(progs)
    }

    // Load today's checkins
    const today = new Date().toISOString().split('T')[0]
    const { data: ci } = await supabase
      .from('checkins')
      .select('*')
      .eq('player_id', player.id)
      .gte('checked_at', today)

    if (ci) setCheckins(ci)
    setLoading(false)
  }

  const toggleCheckin = async (exerciseId) => {
    const existing = checkins.find(c => c.exercise_id === exerciseId)
    if (existing) {
      await supabase.from('checkins').delete().eq('id', existing.id)
      setCheckins(prev => prev.filter(c => c.id !== existing.id))
    } else {
      const { data } = await supabase.from('checkins').insert({ player_id: player.id, exercise_id: exerciseId }).select().single()
      if (data) setCheckins(prev => [...prev, data])
    }
  }

  const isChecked = (exerciseId) => checkins.some(c => c.exercise_id === exerciseId)

  const getEmbedUrl = (video) => {
    if (video.source_type === 'youtube' && video.url) {
      const match = video.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)
      return match ? `https://www.youtube.com/embed/${match[1]}` : null
    }
    return video.url || null
  }

  const days = ['M','T','W','T','F','S','S']
  const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1

  if (loading) return <div className="loading"><div className="spinner"></div></div>

  return (
    <div className="app">
      <div className="topbar">
        <div className="topbar-logo"><span className="green">W</span>IN</div>
        <button className="btn btn-sm btn-outline" onClick={onLogout}>Log out</button>
      </div>
      <div className="player-header">
        <h2>Hi, {player.full_name.split(' ')[0]} 👋</h2>
        <p>Your training program</p>
      </div>
      <div className="content">
        <div className="pill-tabs">
          <div className={`pill-tab ${view==='week'?'active':''}`} onClick={() => setView('week')}>This week</div>
          <div className={`pill-tab ${view==='full'?'active':''}`} onClick={() => setView('full')}>Full program</div>
        </div>

        {view === 'week' && (
          <div className="week-grid">
            {days.map((d,i) => (
              <div key={i} className={`day-cell ${i===todayIdx?'today':''}`}>
                <span className="day-letter">{d}</span>
                <div className="day-dot"></div>
              </div>
            ))}
          </div>
        )}

        {programs.length === 0 && (
          <div className="empty-state">📋<br/>No programs assigned yet.<br/>Check back soon!</div>
        )}

        {programs.map(program => (
          <div key={program.id}>
            <div className="program-label">{program.name}</div>
            {(program.exercises || []).sort((a,b) => a.sort_order - b.sort_order).map((ex, i) => {
              const video = ex.videos
              const checked = isChecked(ex.id)
              const embedUrl = video ? getEmbedUrl(video) : null
              return (
                <div key={ex.id} className="card exercise-card">
                  <div className="exercise-header">
                    <div className="exercise-num">{i+1}</div>
                    <div className="exercise-info">
                      <div className="exercise-title">{video?.title || 'Exercise'}</div>
                      <div className="exercise-meta">{ex.sets} sets · {ex.reps} reps · {ex.frequency}x/week</div>
                    </div>
                    <div className={`check-circle ${checked?'done':''}`} onClick={() => toggleCheckin(ex.id)}>
                      {checked && '✓'}
                    </div>
                  </div>
                  {embedUrl ? (
                    <div className="video-embed">
                      <iframe src={embedUrl} frameBorder="0" allowFullScreen title={video.title}></iframe>
                    </div>
                  ) : (
                    <div className="video-placeholder">▶ Video</div>
                  )}
                  {ex.notes && <div className="coach-notes">💬 {ex.notes}</div>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
