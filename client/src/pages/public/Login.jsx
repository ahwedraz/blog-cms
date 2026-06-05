import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import API from '../../api/axios'
import useAuthStore from '../../store/useAuthStore'
import toast from 'react-hot-toast'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await API.post('/auth/login', form)
      setAuth(data.user, data.token)
      toast.success('Welcome back!')
      navigate(data.user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
  <div className="min-h-screen bg-paper flex">
    {/* Left — branding */}
    <div className="hidden lg:flex w-1/2 bg-ink flex-col justify-between p-16">
      <p className="font-serif text-white text-2xl">Inkwell</p>
      <div>
        <p className="font-serif text-white/20 text-6xl leading-tight">
          Write once.<br />Publish everywhere.
        </p>
      </div>
      <p className="text-white/30 text-xs font-sans">© Inkwell CMS</p>
    </div>

    {/* Right — form */}
    <div className="flex-1 flex items-center justify-center px-8">
      <div className="w-full max-w-sm">
        <p className="text-mist text-xs uppercase tracking-widest mb-2 font-sans">Welcome back</p>
        <h2 className="font-serif text-3xl text-ink mb-8">Sign in</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="email" type="email" placeholder="Email address" value={form.email}
            onChange={handleChange} required
            className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors"
          />
          <input
            name="password" type="password" placeholder="Password" value={form.password}
            onChange={handleChange} required
            className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors"
          />
          <button
            type="submit" disabled={loading}
            className="w-full bg-ink text-white py-3 text-sm font-sans hover:bg-rust transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-xs text-mist mt-6 font-sans">
          No account?{' '}
          <Link to="/register" className="text-rust hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  </div>
)
}