import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Library({ coachId }) {
  const [videos, setVideos] = useState([])
  const [categories, setCategories] = useState([])
  const [filter, setFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ title: '', category_id: '', source_type: 'youtube', url: '', duration: '' })

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    const [{ data: vids }, { data: cats }] = await Promise.all([
      supabase.from('videos').select('*, categories(name)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name')
    ])
    setVideos(vids || [])
    setCategories(cats || [])
    if (cats?.length && !form.category_id) setForm(f => ({ ...f, category_id: cats[0].id }))
    setLoading(false)
  }

  const addVideo = async () => {
    if (!form.title) return
    await supabase.from('videos').insert({ ...form, category_id: form.category_id || null })
    setShowModal(false)
    setForm({ title: '', category_id: categories[0]?.id || '', source_type: 'youtube', url: '', duration: '' })
    loadData()
  }

  const deleteVideo = async (id) => {
    if (!confirm('Delete this video?')) return
    await supabase.from('videos').delete().eq('id', id)
    setVideos(prev => prev.filter(v => v.id !== id))
  }

  const filtered = filter === 'all' ? videos : videos.filter(v => v.categories?.name === filter)

  if (loading) return <div className="loading-inline">Loading...</div>

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Video library</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Add video</button>
      </div>
      <div className="pill-tabs">
        <div className={`pill-tab ${filter==='all'?'active':''}`} onClick={() => setFilter('all')}>All</div>
        {categories.map(c => (
          <div key={c.id} className={`pill-tab ${filter===c.name?'active':''}`} onClick={() => setFilter(c.name)}>{c.name}</div>
        ))}
      </div>
      {filtered.length === 0 && <div className="empty-state">🎬<br/>No videos yet. Add your first one!</div>}
      {filtered.map(v => (
        <div key={v.id} className="card">
          <div className="video-row">
            <div className="video-thumb">{v.source_type === 'youtube' ? '▶' : '📁'}</div>
            <div className="video-info">
              <div className="video-title">{v.title}</div>
              <div className="video-meta">{v.duration && `${v.duration} · `}{v.source_type === 'youtube' ? 'YouTube link' : 'Uploaded'}</div>
              {v.categories && <span className="tag">{v.categories.name}</span>}
            </div>
            <button className="btn btn-sm btn-danger" onClick={() => deleteVideo(v.id)}>🗑</button>
          </div>
        </div>
      ))}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">Add video <span className="modal-close" onClick={() => setShowModal(false)}>✕</span></div>
            <div className="form-group"><label>Title</label><input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Cruyff Turn Drill" /></div>
            <div className="form-group"><label>Category</label>
              <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Source</label>
              <select value={form.source_type} onChange={e => setForm({...form, source_type: e.target.value})}>
                <option value="youtube">YouTube / Vimeo link</option>
                <option value="upload">Upload (URL)</option>
              </select>
            </div>
            <div className="form-group"><label>URL</label><input type="text" value={form.url} onChange={e => setForm({...form, url: e.target.value})} placeholder="https://youtube.com/watch?v=..." /></div>
            <div className="form-group"><label>Duration (e.g. 5:30)</label><input type="text" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} placeholder="0:00" /></div>
            <button className="btn btn-primary btn-full" onClick={addVideo}>Add to library</button>
          </div>
        </div>
      )}
    </div>
  )
}
