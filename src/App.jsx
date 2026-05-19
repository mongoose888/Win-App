import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import CoachLogin from './pages/CoachLogin'
import PlayerLogin from './pages/PlayerLogin'
import CoachDashboard from './pages/CoachDashboard'
import PlayerDashboard from './pages/PlayerDashboard'
import './App.css'

export default function App() {
  const [session, setSession] = useState(null)
  const [playerSession, setPlayerSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('home')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    const ps = localStorage.getItem('win_player')
    if (ps) setPlayerSession(JSON.parse(ps))
    return () => subscription.unsubscribe()
  }, [])

  const handlePlayerLogin = (player) => {
    setPlayerSession(player)
    localStorage.setItem('win_player', JSON.stringify(player))
  }

  const handlePlayerLogout = () => {
    setPlayerSession(null)
    localStorage.removeItem('win_player')
    setView('home')
  }

  const handleCoachLogout = async () => {
    await supabase.auth.signOut()
    setView('home')
  }

  if (loading) return <div className="loading"><div className="spinner"></div></div>
  if (session) return <CoachDashboard session={session} onLogout={handleCoachLogout} />
  if (playerSession) return <PlayerDashboard player={playerSession} onLogout={handlePlayerLogout} />
  if (view === 'coach-login') return <CoachLogin onBack={() => setView('home')} />
  if (view === 'player-login') return <PlayerLogin onLogin={handlePlayerLogin} onBack={() => setView('home')} />

  return (
    <div className="home-screen">
      <div className="home-inner">
        <div className="home-logo">
          <span className="logo-ball">⚽</span>
          <h1><span className="green">W</span>IN</h1>
        </div>
        <p className="home-tagline">Train smarter. Track progress. Win.</p>
        <div className="home-buttons">
          <button className="btn btn-primary btn-lg" onClick={() => setView('coach-login')}>Coach login</button>
          <button className="btn btn-outline btn-lg" onClick={() => setView('player-login')}>Player login</button>
        </div>
      </div>
    </div>
  )
}
