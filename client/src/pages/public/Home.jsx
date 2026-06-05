import emailjs from '@emailjs/browser'
import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import API from '../../api/axios'
import PostCard from '../../components/public/PostCard'
import Sidebar from '../../components/public/Sidebar'
import Pagination from '../../components/public/Pagination'

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export default function Home() {
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [featured, setFeatured] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [email, setEmail] = useState('')
  const [contactForm, setContactForm] = useState({ name: '', email: '', topic: '', message: '' })
  const [contactSent, setContactSent] = useState(false)

  const debouncedSearch = useDebounce(search, 400)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: currentPage, limit: 5 })
      if (debouncedSearch) params.append('search', debouncedSearch)
      if (selectedCategory) params.append('category', selectedCategory)
      if (selectedTag) params.append('tag', selectedTag)
      const { data } = await API.get(`/posts?${params}`)
      setPosts(data.posts)
      setTotalPages(data.totalPages)
      setTotal(data.total)
      if (data.posts.length > 0 && !selectedCategory && !selectedTag && !debouncedSearch) {
        setFeatured(data.posts[0])
      }
    } catch { setPosts([]) }
    finally { setLoading(false) }
  }, [currentPage, debouncedSearch, selectedCategory, selectedTag])

  useEffect(() => {
    Promise.all([API.get('/categories'), API.get('/tags')]).then(([c, t]) => {
      setCategories(c.data)
      setTags(t.data)
    }).catch(() => {})
  }, [])

  useEffect(() => { fetchPosts() }, [fetchPosts])
  useEffect(() => { setCurrentPage(1) }, [debouncedSearch, selectedCategory, selectedTag])

  const handleClear = () => { setSelectedCategory(''); setSelectedTag(''); setSearch(''); setCurrentPage(1) }

const handleContact = async (e) => {
  e.preventDefault()
  try {
    await emailjs.send(
      'service_7xgoglf',    // apna Service ID
      'template_ff0h3zp',   // apna Template ID
      {
        from_name: contactForm.name,
        from_email: contactForm.email,
        topic: contactForm.topic,
        message: contactForm.message,
      },
      'gPxhSwHQxORU3Gwlr'    // apna Public Key
    )
    setContactSent(true)
  } catch (err) {
    toast.error('Failed to send — try again')
  }
}

  return (
    <div>

      {/* ── HERO ── */}
      <section className="border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs uppercase tracking-widest text-mist font-sans mb-5">A journal of ideas</p>
            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl text-ink leading-[1.0] mb-6">
              Stories<br />worth your<br />time.
            </h1>
            <p className="text-mist font-sans text-base leading-relaxed mb-10 max-w-sm">
              In-depth articles on technology, design, freelancing, and the future of work.
            </p>
            <div className="flex border border-line max-w-sm">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                className="flex-1 px-4 py-3 bg-white text-sm font-sans text-ink placeholder:text-mist focus:outline-none"
              />
              <button className="px-5 py-3 bg-ink text-paper text-sm font-sans hover:bg-rust transition-colors">
                Search
              </button>
            </div>
          </div>

          {featured && (
            <div className="hidden lg:block border border-line">
              <div className="relative overflow-hidden">
                {featured.coverImage
                  ? <img src={featured.coverImage} alt={featured.title} className="w-full h-64 object-cover" />
                  : <div className="w-full h-64 bg-bone flex items-center justify-center">
                      <span className="font-serif text-mist text-sm">Featured article</span>
                    </div>
                }
                <span className="absolute top-0 left-0 bg-rust text-white text-xs px-3 py-1.5 uppercase tracking-wider font-sans">
                  Featured
                </span>
              </div>
              <div className="p-6">
                {featured.categories?.[0] && (
                  <p className="text-xs uppercase tracking-widest text-rust font-sans mb-2">
                    {featured.categories[0].name}
                  </p>
                )}
                <Link to={`/post/${featured.slug}`}>
                  <h3 className="font-serif text-xl text-ink hover:text-rust transition-colors leading-snug mb-2">
                    {featured.title}
                  </h3>
                </Link>
                <p className="text-sm text-mist font-sans line-clamp-2 mb-4">
                  {featured.body.replace(/<[^>]+>/g, '').slice(0, 120)}...
                </p>
                <Link to={`/post/${featured.slug}`} className="text-xs font-sans text-rust hover:underline">
                  Read article →
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="border-b border-line">
        <div className="max-w-6xl mx-auto grid grid-cols-3">
          {[
            { num: total, label: 'Articles published' },
            { num: categories.length, label: 'Topics covered' },
            { num: tags.length, label: 'Tags indexed' },
          ].map((s, i) => (
            <div key={s.label} className={`px-6 md:px-12 py-8 ${i < 2 ? 'border-r border-line' : ''}`}>
              <p className="font-serif text-4xl md:text-5xl text-ink">{s.num}</p>
              <p className="text-xs uppercase tracking-widest text-mist font-sans mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── LATEST ARTICLES + SIDEBAR ── */}
      <section className="max-w-6xl mx-auto px-6 py-14">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-line">
              <h2 className="font-serif text-3xl text-ink">Latest Articles</h2>
              {(selectedCategory || selectedTag || search) && (
                <button onClick={handleClear} className="text-xs font-sans text-rust hover:underline">Clear filters</button>
              )}
            </div>

            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="border-b border-line pb-6 animate-pulse">
                    <div className="h-3 w-20 bg-bone mb-3" />
                    <div className="h-5 w-3/4 bg-bone mb-2" />
                    <div className="h-4 w-full bg-bone" />
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="py-20 text-center border border-line">
                <p className="font-serif text-2xl text-ink mb-2">No articles found</p>
                <p className="text-sm text-mist font-sans mb-4">Try adjusting your filters</p>
                <button onClick={handleClear} className="text-sm font-sans text-rust hover:underline">Clear all</button>
              </div>
            ) : (
              <>
                {posts.map(post => <PostCard key={post._id} post={post} />)}
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(p) => { setCurrentPage(p); window.scrollTo(0, 0) }}
                />
              </>
            )}
          </div>

          {/* Sidebar desktop */}
          <div className="hidden lg:block w-56 shrink-0">
            <Sidebar
              categories={categories} tags={tags}
              selectedCategory={selectedCategory} selectedTag={selectedTag}
              onCategoryChange={setSelectedCategory} onTagChange={setSelectedTag}
              onClear={handleClear}
            />
            {/* Mini newsletter in sidebar */}
            <div className="mt-10 border border-line p-5 bg-bone">
              <p className="font-serif text-lg text-ink mb-2">Get updates</p>
              <p className="text-xs text-mist font-sans mb-4 leading-relaxed">Weekly digest, no spam.</p>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-line bg-white px-3 py-2 text-xs font-sans text-ink placeholder:text-mist focus:outline-none mb-2"
              />
              <button className="w-full bg-ink text-paper text-xs font-sans py-2 hover:bg-rust transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Mobile filters */}
        {categories.length > 0 && (
          <div className="lg:hidden mt-10 pt-8 border-t border-line">
            <p className="text-xs uppercase tracking-widest text-mist font-sans mb-3">Filter by topic</p>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat._id}
                  onClick={() => setSelectedCategory(selectedCategory === cat._id ? '' : cat._id)}
                  className={`text-xs font-sans px-3 py-1.5 border transition-colors ${
                    selectedCategory === cat._id ? 'bg-ink text-paper border-ink' : 'border-line text-mist hover:border-ink'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── TOPICS GRID ── */}
      {categories.length > 0 && (
        <section className="border-t border-line py-14 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-line">
              <h2 className="font-serif text-3xl text-ink">Browse by Topic</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" style={{ gap: '1px', background: '#D8D4CE', border: '1px solid #D8D4CE' }}>
              {categories.map(cat => (
                <button
                  key={cat._id}
                  onClick={() => { setSelectedCategory(cat._id); window.scrollTo(0, 500) }}
                  className="bg-paper hover:bg-bone transition-colors p-6 md:p-8 text-left"
                >
                  <p className="font-serif text-xl text-ink mb-1">{cat.name}</p>
                  <p className="text-xs text-mist font-sans uppercase tracking-wider">Browse →</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── WRITE FOR US ── */}
      <section className="border-t border-b border-line bg-bone py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs uppercase tracking-widest text-mist font-sans mb-4">Contribute</p>
            <h2 className="font-serif text-4xl md:text-5xl text-ink mb-5 leading-tight">
              Write for<br />Inkwell.
            </h2>
            <p className="text-sm text-mist font-sans leading-relaxed mb-8 max-w-sm">
              Have a story worth telling? We publish thoughtful articles on technology, design, freelancing, and the future of work. We review every pitch personally.
            </p>
            <a
              href="#contact"
              className="inline-block bg-ink text-paper text-sm font-sans px-6 py-3 hover:bg-rust transition-colors"
            >
              Submit a pitch →
            </a>
          </div>
          <div className="grid grid-cols-2 gap-px bg-line border border-line">
            {[
              { heading: 'Technology', sub: 'AI, tools, dev' },
              { heading: 'Design', sub: 'UI, systems, process' },
              { heading: 'Freelancing', sub: 'Clients, income, growth' },
              { heading: 'Career', sub: 'Remote, hiring, skills' },
            ].map(item => (
              <div key={item.heading} className="bg-paper p-6">
                <p className="font-serif text-lg text-ink mb-1">{item.heading}</p>
                <p className="text-xs text-mist font-sans">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ── */}
      <section className="bg-ink py-20 px-6">
        <div className="max-w-lg mx-auto text-center">
          <p className="text-xs uppercase tracking-widest text-mist font-sans mb-5">Stay updated</p>
          <h3 className="font-serif text-4xl md:text-5xl text-paper mb-4 leading-tight">
            Never miss<br />a story.
          </h3>
          <p className="text-sm text-mist font-sans mb-10 leading-relaxed">
            Join readers who get Inkwell's best articles delivered every week. No spam, unsubscribe anytime.
          </p>
          <div className="flex border border-white/10 max-w-sm mx-auto mb-4">
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 bg-transparent px-4 py-3 text-sm font-sans text-paper placeholder:text-mist focus:outline-none"
            />
            <button className="px-5 py-3 bg-rust text-white text-sm font-sans hover:bg-rust-dark transition-colors">
              Subscribe
            </button>
          </div>
          <p className="text-xs text-mist font-sans">No spam. Unsubscribe at any time.</p>
        </div>
      </section>

      {/* ── CONTACT FORM ── */}
      <section id="contact" className="border-t border-line py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <p className="text-xs uppercase tracking-widest text-mist font-sans mb-4">Get in touch</p>
            <h2 className="font-serif text-4xl md:text-5xl text-ink mb-5 leading-tight">
              Pitch us<br />your idea.
            </h2>
            <p className="text-sm text-mist font-sans leading-relaxed mb-8 max-w-sm">
              Want to write for Inkwell or collaborate? Fill out the form and we'll get back to you within 3–5 business days.
            </p>
            <div className="space-y-4">
              {[
                { icon: '✦', text: 'We read every submission' },
                { icon: '✦', text: 'Editorial feedback provided' },
                { icon: '✦', text: 'Revenue sharing for top writers' },
              ].map(item => (
                <div key={item.text} className="flex items-center gap-3">
                  <span className="text-rust text-xs">{item.icon}</span>
                  <span className="text-sm font-sans text-mist">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            {contactSent ? (
              <div className="border border-line p-12 text-center h-full flex flex-col items-center justify-center">
                <p className="font-serif text-3xl text-ink mb-3">We got it.</p>
                <p className="text-sm text-mist font-sans leading-relaxed mb-6 max-w-xs">
                  Thanks for reaching out. We'll review your pitch and get back to you soon.
                </p>
                <button
                  onClick={() => { setContactSent(false); setContactForm({ name: '', email: '', topic: '', message: '' }) }}
                  className="text-sm font-sans text-rust hover:underline"
                >
                  Submit another pitch
                </button>
              </div>
            ) : (
              <form onSubmit={handleContact} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mist font-sans mb-2">Full name *</label>
                    <input
                      required
                      value={contactForm.name}
                      onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Ahmed Raza"
                      className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-mist font-sans mb-2">Email address *</label>
                    <input
                      required
                      type="email"
                      value={contactForm.email}
                      onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-mist font-sans mb-2">Topic / Category</label>
                  <select
                    value={contactForm.topic}
                    onChange={e => setContactForm({ ...contactForm, topic: e.target.value })}
                    className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink focus:outline-none focus:border-ink transition-colors appearance-none"
                  >
                    <option value="">Select a topic...</option>
                    <option>Technology & AI</option>
                    <option>Design & UX</option>
                    <option>Freelancing & Business</option>
                    <option>Career & Remote Work</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-mist font-sans mb-2">Your pitch *</label>
                  <textarea
                    required
                    rows={6}
                    value={contactForm.message}
                    onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Tell us about your article idea — what's the angle, who's the audience, what's the key takeaway..."
                    className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-ink text-paper py-4 text-sm font-sans hover:bg-rust transition-colors"
                >
                  Send pitch →
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

    </div>
  )
}