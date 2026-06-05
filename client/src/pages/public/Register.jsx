import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import API from '../../api/axios'
import useAuthStore from '../../store/useAuthStore'
import toast from 'react-hot-toast'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await API.post('/auth/register', form)
      setAuth(data.user, data.token)
      toast.success('Account created!')
      navigate(data.user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
  <div className="min-h-screen bg-paper flex">
    <div className="hidden lg:flex w-1/2 bg-ink flex-col justify-between p-16">
      <p className="font-serif text-white text-2xl">Inkwell</p>
      <div>
        <p className="font-serif text-white/20 text-6xl leading-tight">
          Your ideas<br />deserve a home.
        </p>
      </div>
      <p className="text-white/30 text-xs font-sans">© Inkwell CMS</p>
    </div>

    <div className="flex-1 flex items-center justify-center px-8">
      <div className="w-full max-w-sm">
        <p className="text-mist text-xs uppercase tracking-widest mb-2 font-sans">Get started</p>
        <h2 className="font-serif text-3xl text-ink mb-8">Create account</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name" placeholder="Full name" value={form.name}
            onChange={handleChange} required
            className="w-full border border-line bg-white px-4 py-3 text-sm font-sans text-ink placeholder:text-mist focus:outline-none focus:border-ink transition-colors"
          />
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
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-xs text-mist mt-6 font-sans">
          Already have an account?{' '}
          <Link to="/login" className="text-rust hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  </div>
)
}