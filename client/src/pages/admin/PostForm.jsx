import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import API from '../../api/axios'
import toast from 'react-hot-toast'
import ImageUpload from '../../components/admin/ImageUpload'

const MenuBar = ({ editor }) => {
  if (!editor) return null
  return (
    <div className="flex flex-wrap gap-1 p-2 border-b border-gray-200 bg-gray-50">
      {[
        { action: () => editor.chain().focus().toggleBold().run(), label: 'B', active: 'bold' },
        { action: () => editor.chain().focus().toggleItalic().run(), label: 'I', active: 'italic' },
        { action: () => editor.chain().focus().toggleStrike().run(), label: 'S', active: 'strike' },
        { action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), label: 'H2', active: 'heading' },
        { action: () => editor.chain().focus().toggleBulletList().run(), label: 'UL', active: 'bulletList' },
        { action: () => editor.chain().focus().toggleOrderedList().run(), label: 'OL', active: 'orderedList' },
        { action: () => editor.chain().focus().toggleCodeBlock().run(), label: '</>', active: 'codeBlock' },
      ].map((btn) => (
        <button
          key={btn.label}
          type="button"
          onClick={btn.action}
          className={`px-3 py-1 rounded text-sm font-medium transition ${
            editor.isActive(btn.active)
              ? 'bg-purple-600 text-white'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
        >
          {btn.label}
        </button>
      ))}
    </div>
  )
}

const DRAFT_KEY = 'post_draft'

export default function PostForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    title: '',
    coverImage: '',
    status: 'draft',
    scheduledAt: '',
    categories: [],
    tags: [],
  })
  const [allCategories, setAllCategories] = useState([])
  const [allTags, setAllTags] = useState([])
  const [loading, setLoading] = useState(false)
  const [draftSaved, setDraftSaved] = useState(false)

  const editor = useEditor({
    extensions: [StarterKit],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose max-w-none p-4 min-h-[300px] focus:outline-none',
      },
    },
  })

  // Load categories & tags
  useEffect(() => {
    const fetchMeta = async () => {
      const [catRes, tagRes] = await Promise.all([
        API.get('/categories'),
        API.get('/tags'),
      ])
      setAllCategories(catRes.data)
      setAllTags(tagRes.data)
    }
    fetchMeta()
  }, [])

  // Load post if editing
  useEffect(() => {
    if (isEdit && editor) {
      const fetchPost = async () => {
        try {
       const { data } = await API.get(`/posts/admin/${id}`)
          setForm({
            title: data.title,
            coverImage: data.coverImage || '',
            status: data.status,
            scheduledAt: data.scheduledAt
              ? new Date(data.scheduledAt).toISOString().slice(0, 16)
              : '',
            categories: data.categories.map((c) => c._id),
            tags: data.tags.map((t) => t._id),
          })
          setTimeout(() => editor.commands.setContent(data.body), 100)
        } catch {
          toast.error('Failed to load post')
        }
      }
      fetchPost()
    }
  }, [isEdit, editor, id])

  // Load draft from localStorage (only for new posts)
  useEffect(() => {
    if (!isEdit && editor) {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) {
        try {
          const draft = JSON.parse(saved)
          setForm({
            title: draft.title || '',
            coverImage: draft.coverImage || '',
            status: draft.status || 'draft',
            scheduledAt: draft.scheduledAt || '',
            categories: draft.categories || [],
            tags: draft.tags || [],
          })
          setTimeout(() => editor.commands.setContent(draft.body || ''), 100)
          toast('Draft restored ✍️', { icon: '📝' })
        } catch {}
      }
    }
  }, [editor, isEdit])

  // Auto-save draft every 10 seconds
  useEffect(() => {
    if (isEdit || !editor) return
    const interval = setInterval(() => {
      const body = editor.getHTML()
      if (form.title || body !== '<p></p>') {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...form, body }))
        setDraftSaved(true)
        setTimeout(() => setDraftSaved(false), 2000)
      }
    }, 10000)
    return () => clearInterval(interval)
  }, [form, editor, isEdit])

  const toggleItem = (key, itemId) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(itemId)
        ? prev[key].filter((i) => i !== itemId)
        : [...prev[key], itemId],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title) return toast.error('Title required')
    const body = editor?.getHTML()
    if (!body || body === '<p></p>') return toast.error('Content required')

    setLoading(true)
    try {
      const payload = {
        ...form,
        body,
        scheduledAt: form.scheduledAt || null,
      }

      if (isEdit) {
        await API.put(`/posts/${id}`, payload)
        toast.success('Post updated!')
      } else {
        await API.post('/posts', payload)
        toast.success('Post created!')
        localStorage.removeItem(DRAFT_KEY)
      }
      navigate('/admin/posts')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save post')
    } finally {
      setLoading(false)
    }
  }

  const handleClearDraft = () => {
    localStorage.removeItem(DRAFT_KEY)
    setForm({ title: '', coverImage: '', status: 'draft', scheduledAt: '', categories: [], tags: [] })
    editor?.commands.clearContent()
    toast.success('Draft cleared')
  }

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? 'Edit Post' : 'Create Post'}
        </h2>
        <div className="flex items-center gap-3">
          {draftSaved && (
            <span className="text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full">
              ✓ Draft saved
            </span>
          )}
          {!isEdit && (
            <button
              type="button"
              onClick={handleClearDraft}
              className="text-sm text-gray-400 hover:text-red-500"
            >
              Clear draft
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Post title..."
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Cover Image */}
        <ImageUpload
          currentImage={form.coverImage}
          onUpload={(url) => setForm({ ...form, coverImage: url })}
        />

        {/* Rich Text Editor */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
          <div className="border border-gray-300 rounded-lg overflow-hidden">
            <MenuBar editor={editor} />
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Categories */}
        {allCategories.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categories</label>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => toggleItem('categories', cat._id)}
                  className={`px-3 py-1 rounded-full text-sm border transition ${
                    form.categories.includes(cat._id)
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-purple-400'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {allTags.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <button
                  key={tag._id}
                  type="button"
                  onClick={() => toggleItem('tags', tag._id)}
                  className={`px-3 py-1 rounded-full text-sm border transition ${
                    form.tags.includes(tag._id)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status + Schedule */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="draft">📝 Draft</option>
              <option value="published">✅ Published</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Schedule Publish Date
              <span className="text-gray-400 font-normal ml-1">(optional)</span>
            </label>
            <input
              type="datetime-local"
              value={form.scheduledAt}
              onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {form.scheduledAt && (
              <p className="text-xs text-blue-600 mt-1">
                📅 Will publish on {new Date(form.scheduledAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Post' : form.status === 'published' ? '🚀 Publish Post' : '💾 Save Draft'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/posts')}
            className="bg-gray-200 text-gray-700 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}