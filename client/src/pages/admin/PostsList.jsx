import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../../api/axios'
import toast from 'react-hot-toast'

export default function PostsList() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = async () => {
    try {
const { data } = await API.get('/posts/admin/all')
      setPosts(data.posts)
    } catch {
      toast.error('Failed to fetch posts')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return
    try {
      await API.delete(`/posts/${id}`)
      toast.success('Deleted')
      fetchPosts()
    } catch {
      toast.error('Delete failed')
    }
  }

  useEffect(() => { fetchPosts() }, [])

  if (loading) return <p className="text-mist font-sans">Loading...</p>

  return (
    <div>
      <div className="flex justify-between items-end mb-10">
        <div>
          <p className="text-mist text-xs uppercase tracking-widest mb-1 font-sans">Manage</p>
          <h2 className="font-serif text-4xl text-ink">Posts</h2>
        </div>
        <Link
          to="/admin/posts/create"
          className="bg-rust text-white text-sm px-5 py-2.5 font-sans hover:bg-rust-dark transition-colors"
        >
          + New Post
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="border border-line px-8 py-16 text-center">
          <p className="text-mist font-sans">No posts yet. Create your first one.</p>
        </div>
      ) : (
        <div className="border border-line">
          {/* Table Header */}
          <div className="grid grid-cols-12 px-6 py-3 border-b border-line bg-bone">
            <span className="col-span-6 text-xs uppercase tracking-widest text-mist font-sans">Title</span>
            <span className="col-span-2 text-xs uppercase tracking-widest text-mist font-sans">Status</span>
            <span className="col-span-2 text-xs uppercase tracking-widest text-mist font-sans">Date</span>
            <span className="col-span-2 text-xs uppercase tracking-widest text-mist font-sans">Actions</span>
          </div>

          {posts.map((post, i) => (
            <div
              key={post._id}
              className={`grid grid-cols-12 px-6 py-4 items-center ${
                i < posts.length - 1 ? 'border-b border-line' : ''
              } hover:bg-bone transition-colors`}
            >
              <span className="col-span-6 font-sans text-sm text-ink font-medium truncate pr-4">
                {post.title}
              </span>
              <span className="col-span-2">
                <span className={`text-xs font-sans uppercase tracking-wide px-2 py-1 ${
                  post.status === 'published'
                    ? 'bg-ink text-paper'
                    : 'bg-bone text-mist border border-line'
                }`}>
                  {post.status}
                </span>
              </span>
              <span className="col-span-2 text-sm text-mist font-sans">
                {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <div className="col-span-2 flex gap-4">
                <Link
                  to={`/admin/posts/edit/${post._id}`}
                  className="text-sm font-sans text-rust hover:underline"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(post._id)}
                  className="text-sm font-sans text-mist hover:text-ink transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}