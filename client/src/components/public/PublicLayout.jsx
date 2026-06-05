import { Outlet, Link } from 'react-router-dom'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line sticky top-0 bg-paper z-50">
        <div className="max-w-6xl mx-auto px-6 h-[60px] flex items-center justify-between">
          <Link to="/" className="font-serif text-2xl text-ink">Inkwell</Link>
          <nav className="flex items-center gap-6 md:gap-8">
            <Link to="/" className="hidden md:block text-sm font-sans text-mist hover:text-ink transition-colors">Home</Link>
            <a href="#contact" className="hidden md:block text-sm font-sans text-mist hover:text-ink transition-colors">Write for us</a>
            <Link to="/login" className="text-sm font-sans bg-ink text-paper px-4 py-2 hover:bg-rust transition-colors">Sign in</Link>
          </nav>
        </div>
      </header>

      <main><Outlet /></main>

      <footer className="bg-ink border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-2">
              <p className="font-serif text-2xl text-paper mb-3">Inkwell</p>
              <p className="text-sm text-mist font-sans leading-relaxed max-w-xs">
                A journal of ideas for people who build things. Technology, design, freelancing, and the future of work.
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-mist font-sans mb-4">Navigate</p>
              <div className="space-y-2">
                {[
                  { label: 'Home', to: '/' },
                  { label: 'Sign in', to: '/login' },
                  { label: 'Admin', to: '/admin' },
                ].map(l => (
                  <Link key={l.label} to={l.to} className="block text-sm font-sans text-mist hover:text-paper transition-colors">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-mist font-sans mb-4">Topics</p>
              <div className="space-y-2">
                {['Technology', 'Design', 'Freelancing', 'Career'].map(t => (
                  <p key={t} className="text-sm font-sans text-mist">{t}</p>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs font-sans text-mist">© {new Date().getFullYear()} Inkwell. All rights reserved.</p>
            <p className="text-xs font-sans text-mist">Built with MERN Stack</p>
          </div>
        </div>
      </footer>
    </div>
  )
}