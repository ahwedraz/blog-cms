import { useEffect, useState } from 'react'
import API from '../../api/axios'
import toast from 'react-hot-toast'

export default function Tags() {
  const [tags, setTags] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchTags = async () => {
    const { data } = await API.get('/tags')
    setTags(data)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    try {
      await API.post('/tags', { name })
      setName('')
      toast.success('Tag added')
      fetchTags()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return
    try {
      await API.delete(`/tags/${id}`)
      toast.success('Deleted')
      fetchTags()
    } catch {
      toast.error('Failed')
    }
  }

  useEffect(() => { fetchTags() }, [])

  return (
    <div className="max-w-lg">
      <p className="text-mist text-xs uppercase tracking-widest mb-1 font-sans">Manage</p>
      <h2 className="font-serif text-4xl text-ink mb-10">Tags</h2>

      <form onSubmit={handleCreate} className="flex gap-0 mb-8 border border-line">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tag name"
          className="flex-1 px-4 py-3 bg-white text-sm font-sans text-ink placeholder:text-mist focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-ink text-white text-sm font-sans hover:bg-rust transition-colors disabled:opacity-50"
        >
          Add
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {tags.length === 0 && (
          <p className="text-mist text-sm font-sans">No tags yet.</p>
        )}
        {tags.map((tag) => (
          <div
            key={tag._id}
            className="flex items-center gap-2 border border-line px-3 py-1.5 bg-white"
          >
            <span className="text-xs font-sans text-ink">{tag.name}</span>
            <button
              onClick={() => handleDelete(tag._id)}
              className="text-mist hover:text-rust text-xs transition-colors"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}