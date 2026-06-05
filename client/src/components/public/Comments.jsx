import { useEffect, useState } from 'react'
import API from '../../api/axios'
import useAuthStore from '../../store/useAuthStore'
import toast from 'react-hot-toast'

function timeAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date)) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function Comments({ postId }) {
  const { user } = useAuthStore()
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [body, setBody] = useState('')
  const [guestName, setGuestName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchComments = async () => {
    try {
      const { data } = await API.get(`/comments/${postId}`)
      setComments(data)
    } catch {
      setComments([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchComments() }, [postId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!body.trim()) return toast.error('Write something first')
    if (!user && !guestName.trim()) return toast.error('Please enter your name')

    setSubmitting(true)
    try {
      const { data } = await API.post(`/comments/${postId}`, {
        body,
        guestName: user ? '' : guestName,
      })
      setComments([data, ...comments])
      setBody('')
      setGuestName('')
      toast.success('Comment posted!')
    } catch {
      toast.error('Failed to post comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment?')) return
    try {
      await API.delete(`/comments/${id}`)
      setComments(comments.filter(c => c._id !== id))
      toast.success('Deleted')
    } catch {
      toast.error('Failed')
    }
  }

  const displayName = (comment) => {
    if (comment.user?.name) return comment.user.name
    if (comment.guestName) return comment.guestName
    return 'Anonymous'
  }

  return (
    <div className="mt-16 border-t border-line pt-12">

      {/* Header */}
      <div className="flex items-baseline justify-between mb-10 pb-3 border-b border-line">
        <h3 className="font-serif text-2xl text-ink">
          {comments.length > 0 ? `${comments.length} Comment${comments.length > 1 ? 's' : ''}` : 'Comments'}
        </h3>
      </div>

      {/* Comment Form */}
      <div className="mb-12">
        <p className="text-xs uppercase tracking-widest text-mist font-sans mb-6">
          {user ? `Commenting as ${user.name}` : 'Leave a comment'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Guest name — only if not logged in */}
          {!user && (
            <div>
              <label className="block text-xs uppercase tracking-widest text-mist font-sans mb-2">
                Your name *
              </label>
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Ahmed Raza"
                className="w-full max-w-xs border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest text-mist font-sans mb-2">
              Comment *
            </label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share your thoughts..."
              className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-ink text-paper text-sm font-sans px-6 py-3 hover:bg-rust transition-colors disabled:opacity-50"
          >
            {submitting ? 'Posting...' : 'Post comment →'}
          </button>
        </form>
      </div>

      {/* Comments List */}
      {loading ? (
        <div className="space-y-6">
          {[1, 2].map(i => (
            <div key={i} className="animate-pulse border-b border-line pb-6">
              <div className="h-3 w-24 bg-bone mb-3" />
              <div className="h-4 w-full bg-bone mb-2" />
              <div className="h-4 w-2/3 bg-bone" />
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="py-10 border border-line text-center">
          <p className="font-serif text-xl text-ink mb-2">No comments yet</p>
          <p className="text-sm text-mist font-sans">Be the first to share your thoughts.</p>
        </div>
      ) : (
        <div className="space-y-0">
          {comments.map((comment, i) => (
            <div
              key={comment._id}
              className={`py-6 ${i < comments.length - 1 ? 'border-b border-line' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Author + time */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-7 h-7 bg-ink flex items-center justify-center shrink-0">
                      <span className="text-paper text-xs font-sans font-medium">
                        {displayName(comment).charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-sans font-medium text-ink">
                        {displayName(comment)}
                      </span>
                      {comment.user?.name && (
                        <span className="ml-2 text-xs font-sans text-rust uppercase tracking-wide">Member</span>
                      )}
                    </div>
                    <span className="text-xs text-mist font-sans">
                      {timeAgo(comment.createdAt)}
                    </span>
                  </div>

                  {/* Body */}
                  <p className="text-sm font-sans text-ink leading-relaxed pl-10">
                    {comment.body}
                  </p>
                </div>

                {/* Admin delete */}
                {user?.role === 'admin' && (
                  <button
                    onClick={() => handleDelete(comment._id)}
                    className="text-xs font-sans text-mist hover:text-rust transition-colors shrink-0 mt-1"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}