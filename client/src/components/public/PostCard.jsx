import { Link } from 'react-router-dom'

export default function PostCard({ post }) {
  return (
    <article className="border-b border-line py-8 group">
      <div className="flex gap-8 items-start">
        {/* Text */}
        <div className="flex-1">
          {/* Meta */}
          <div className="flex items-center gap-3 mb-3">
            {post.categories?.slice(0, 1).map((cat) => (
              <span key={cat._id} className="text-xs font-sans uppercase tracking-widest text-rust">
                {cat.name}
              </span>
            ))}
            <span className="text-xs font-sans text-mist">
              {new Date(post.createdAt).toLocaleDateString('en-US', {
                month: 'long', day: 'numeric', year: 'numeric'
              })}
            </span>
          </div>

          {/* Title */}
          <Link to={`/post/${post.slug}`}>
            <h2 className="font-serif text-2xl text-ink mb-2 group-hover:text-rust transition-colors leading-snug">
              {post.title}
            </h2>
          </Link>

          {/* Excerpt */}
          <p className="text-mist text-sm font-sans leading-relaxed line-clamp-2 mb-4">
            {post.body.replace(/<[^>]+>/g, '').slice(0, 160)}...
          </p>

          {/* Tags + Read more */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {post.tags?.slice(0, 3).map((tag) => (
                <span key={tag._id} className="text-xs font-sans text-mist border border-line px-2 py-0.5">
                  {tag.name}
                </span>
              ))}
            </div>
            <Link
              to={`/post/${post.slug}`}
              className="text-xs font-sans text-rust hover:underline"
            >
              Read more →
            </Link>
          </div>
        </div>

        {/* Cover Image */}
        {post.coverImage && (
          <div className="w-40 h-28 shrink-0 overflow-hidden">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
            />
          </div>
        )}
      </div>
    </article>
  )
}