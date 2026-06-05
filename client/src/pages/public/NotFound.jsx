import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-paper flex items-center justify-center">
      <div className="text-center">
        <p className="font-serif text-8xl text-line mb-4">404</p>
        <h1 className="font-serif text-3xl text-ink mb-3">Page not found</h1>
        <p className="text-mist font-sans text-sm mb-8">
          The article you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="text-sm font-sans text-rust hover:underline"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  )
}