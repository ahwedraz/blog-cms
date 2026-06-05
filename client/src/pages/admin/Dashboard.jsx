import { useEffect, useState } from 'react'
import API from '../../api/axios'

export default function Dashboard() {
  const [stats, setStats] = useState({ posts: 0, categories: 0, tags: 0 })

  useEffect(() => {
    const fetch = async () => {
      try {
        const [p, c, t] = await Promise.all([
          API.get('/posts?limit=1&status=all'),
          API.get('/categories'),
          API.get('/tags'),
        ])
        setStats({
          posts: p.data.total,
          categories: c.data.length,
          tags: t.data.length,
        })
      } catch {}
    }
    fetch()
  }, [])

  return (
    <div>
      <p className="text-mist text-sm uppercase tracking-widest mb-2 font-sans">Overview</p>
      <h2 className="font-serif text-4xl text-ink mb-10">Dashboard</h2>

      <div className="grid grid-cols-3 gap-0 border border-line">
        {[
          { label: 'Total Posts', value: stats.posts },
          { label: 'Categories', value: stats.categories },
          { label: 'Tags', value: stats.tags },
        ].map((card, i) => (
          <div
            key={card.label}
            className={`px-8 py-8 ${i < 2 ? 'border-r border-line' : ''}`}
          >
            <p className="text-mist text-xs uppercase tracking-widest font-sans mb-3">{card.label}</p>
            <p className="font-serif text-5xl text-ink">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}