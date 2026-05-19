import { useState } from 'react'
import { supabase } from '../supabase'

export default function PlayerLogin({ onLogin, onBack }) {
  const [pin, setPin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    const { data, error } = await supabase.from('players').select('*').eq('pin', pin).single()
    if (error || !data) {
      setError('Invalid PIN. Please try again.')
      setLoading(false)
      return
    }
    onLogin(data)
    setLoading(false)
  }

  const handlePinInput = (digit) => {
    if (pin.length < 4) setPin(prev => prev + digit)
  }

  const handleDelete = () => setPin(prev => prev.slice(0, -1))

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <div className="auth-logo"><span className="green">W</span>IN</div>
        <h2>Player login</h2>
        <p className="auth-sub">Enter your 4-digit PIN</p>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="pin-dots">
          {[0,1,2,3].map(i => <div key={i} className={`pin-dot ${pin.length > i ? 'filled' : ''}`}></div>)}
        </div>
        <div className="pin-pad">
          {[1,2,3,4,5,6,7,8,9].map(n => (
            <button key={n} className="pin-btn" onClick={() => handlePinInput(String(n))}>{n}</button>
          ))}
          <button className="pin-btn pin-btn-empty"></button>
          <button className="pin-btn" onClick={() => handlePinInput('0')}>0</button>
          <button className="pin-btn pin-btn-del" onClick={handleDelete}>⌫</button>
        </div>
        <button
          className="btn btn-primary btn-full"
          onClick={handleLogin}
          disabled={pin.length < 4 || loading}
        >
          {loading ? 'Checking...' : 'Enter'}
        </button>
      </div>
    </div>
  )
}
