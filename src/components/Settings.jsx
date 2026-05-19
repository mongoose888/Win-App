import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Settings({ coachId }) {
  const [categories, setCategories] = useState([])
  const [newCat, setNewCat] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadCategories() }, [])

  const loadCategories = async () => {
    setLoading(true)
    const { data } = await supabase.from('categories').select('*').order('name')
    setCategories(data || [])
    setLoading(false)
  }

  const addCategory = async () => {
    const name = newCat.trim()
    if (!name || categories.some(c => c.name === name)) return
    await supabase.from('categories').insert({ name })
    setNewCat('')
    loadCategories()
  }

  const deleteCategory = async (cat) => {
    const { count } = await supabase.from('videos').select('id', { count: 'exact' }).eq('category_id', cat.id)
    if (count > 0) { alert(`"${cat.name}" is used by ${count} video(s). Reassign or delete those videos first.`); return }
    await supabase.from('categories').delete().eq('id', cat.id)
    setCategories(prev => prev.filter(c => c.id !== cat.id))
  }

  if (loading) return <div className="loading-inline">Loading...</div>

  return (
    <div>
      <h2 className="section-title">Settings</h2>
      <div className="settings-section-label">VIDEO CATEGORIES</div>
      <div className="card">
        <div className="cat-chips">
          {categories.map(cat => (
            <div key={cat.id} className="cat-chip">
              {cat.name}
              <span className="cat-del" onClick={() => deleteCategory(cat)}>✕</span>
            </div>
          ))}
          {categories.length === 0 && <p style={{fontSize:12,color:'var(--text-secondary)'}}>No categories yet.</p>}
        </div>
        <div className="add-row">
          <input type="text" value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="New category name..." maxLength={30} onKeyDown={e => e.key==='Enter' && addCategory()} />
          <button className="btn btn-primary btn-sm" onClick={addCategory}>+ Add</button>
        </div>
      </div>

      <div className="settings-section-label" style={{marginTop:20}}>ABOUT</div>
      <div className="card">
        <p style={{fontSize:13,color:'var(--text-secondary)',lineHeight:1.6}}>
          <strong style={{color:'var(--text-primary)'}}>WIN</strong> — Phase 2<br/>
          Soccer training platform. Build your video library, assign programs to players, and track their progress.
        </p>
      </div>
    </div>
  )
}
