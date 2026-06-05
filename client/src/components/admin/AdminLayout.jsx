import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/useAuthStore'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/posts', label: 'Posts' },
  { to: '/admin/posts/create', label: 'New Post' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/tags', label: 'Tags' },
]

export default function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-paper">
      {/* Sidebar */}
      <aside className="w-56 bg-ink text-paper flex flex-col border-r border-ink shrink-0">
        {/* Brand */}
        <div className="px-8 py-7 border-b border-white/10">
          <p className="font-serif text-xl text-white tracking-tight">Inkwell</p>
          <p className="text-mist text-xs mt-0.5 font-sans">{user?.name}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-0.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block px-4 py-2.5 text-sm font-sans transition-colors ${
                  isActive
                    ? 'bg-rust text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-4 py-6 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="block w-full px-4 py-2.5 text-sm text-left text-white/40 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 px-12 py-10 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}