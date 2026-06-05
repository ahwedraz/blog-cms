import { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import API from '../../api/axios'
import Comments from '../../components/public/Comments'

export default function PostPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  const goHome = useCallback(() => navigate('/'), [navigate])

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const { data } = await API.get(`/posts/${slug}`)
        setPost(data)
      } catch (err) {
        console.log('error:', err)
        goHome()
      } finally {
        setLoading(false)
      }
    }
    fetchPost()
  }, [slug])

  if (loading) return (
    <div className="max-w-2xl mx-auto py-16 animate-pulse space-y-4">
      <div className="h-4 w-32 bg-bone" />
      <div className="h-10 w-3/4 bg-bone" />
      <div className="h-4 w-full bg-bone" />
    </div>
  )

  if (!post) return null

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-xs font-sans text-mist hover:text-ink transition-colors mb-10 uppercase tracking-widest">
        ← All articles
      </Link>

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        {post.categories?.map((cat) => (
          <span key={cat._id} className="text-xs font-sans uppercase tracking-widest text-rust">{cat.name}</span>
        ))}
        <span className="text-xs text-mist font-sans">
          {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </span>
        <span className="text-xs text-mist font-sans">· {post.author?.name}</span>
      </div>

      <h1 className="font-serif text-5xl text-ink leading-tight mb-6">{post.title}</h1>

      {post.tags?.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-8">
          {post.tags.map((tag) => (
            <span key={tag._id} className="text-xs font-sans border border-line px-2.5 py-1 text-mist">{tag.name}</span>
          ))}
        </div>
      )}

      {post.coverImage && (
        <div className="w-full h-72 overflow-hidden mb-10">
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="border-t border-line mb-10" />

      <div
        className="prose prose-lg max-w-none font-sans
          prose-headings:font-serif prose-headings:text-ink
          prose-p:text-ink prose-p:leading-relaxed
          prose-a:text-rust prose-a:no-underline hover:prose-a:underline
          prose-strong:text-ink
          prose-code:bg-bone prose-code:px-1.5 prose-code:py-0.5 prose-code:text-sm prose-code:rounded-none
          prose-blockquote:border-l-rust prose-blockquote:text-mist
          prose-img:rounded-none"
        dangerouslySetInnerHTML={{ __html: post.body }}
      />

      <Comments postId={post._id} />

      <div className="border-t border-line mt-16 pt-8">
        <Link to="/" className="text-xs font-sans text-mist hover:text-ink transition-colors uppercase tracking-widest">
          ← Back to all articles
        </Link>
      </div>
    </div>
  )
}