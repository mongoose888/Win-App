import { useState } from 'react'
import Library from '../components/Library'
import Players from '../components/Players'
import Programs from '../components/Programs'
import Progress from '../components/Progress'
import Settings from '../components/Settings'

export default function CoachDashboard({ session, onLogout }) {
  const [tab, setTab] = useState('library')

  const tabs = [
    { id: 'library', label: 'Library', icon: '🎬' },
    { id: 'players', label: 'Players', icon: '👤' },
    { id: 'programs', label: 'Programs', icon: '📋' },
    { id: 'progress', label: 'Progress', icon: '📊' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ]

  return (
    <div className="app">
      <div className="topbar">
        <div className="topbar-logo"><span className="green">W</span>IN</div>
        <button className="btn btn-sm btn-outline" onClick={onLogout}>Log out</button>
      </div>
      <div className="nav">
        {tabs.map(t => (
          <div key={t.id} className={`nav-item ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            <span className="nav-icon">{t.icon}</span>{t.label}
          </div>
        ))}
      </div>
      <div className="content">
        {tab === 'library' && <Library coachId={session.user.id} />}
        {tab === 'players' && <Players coachId={session.user.id} />}
        {tab === 'programs' && <Programs coachId={session.user.id} />}
        {tab === 'progress' && <Progress coachId={session.user.id} />}
        {tab === 'settings' && <Settings coachId={session.user.id} />}
      </div>
    </div>
  )
}
