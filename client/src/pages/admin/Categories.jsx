import { useEffect, useState } from 'react'
import API from '../../api/axios'
import toast from 'react-hot-toast'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchCategories = async () => {
    const { data } = await API.get('/categories')
    setCategories(data)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    try {
      await API.post('/categories', { name })
      setName('')
      toast.success('Category added')
      fetchCategories()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return
    try {
      await API.delete(`/categories/${id}`)
      toast.success('Deleted')
      fetchCategories()
    } catch {
      toast.error('Failed')
    }
  }

  useEffect(() => { fetchCategories() }, [])

  return (
    <div className="max-w-lg">
      <p className="text-mist text-xs uppercase tracking-widest mb-1 font-sans">Manage</p>
      <h2 className="font-serif text-4xl text-ink mb-10">Categories</h2>

      <form onSubmit={handleCreate} className="flex gap-0 mb-8 border border-line">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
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

      <div className="border border-line">
        {categories.length === 0 && (
          <p className="px-6 py-8 text-mist text-sm font-sans">No categories yet.</p>
        )}
        {categories.map((cat, i) => (
          <div
            key={cat._id}
            className={`flex items-center justify-between px-6 py-4 ${
              i < categories.length - 1 ? 'border-b border-line' : ''
            }`}
          >
            <span className="text-sm font-sans text-ink">{cat.name}</span>
            <button
              onClick={() => handleDelete(cat._id)}
              className="text-xs font-sans text-mist hover:text-rust transition-colors"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}