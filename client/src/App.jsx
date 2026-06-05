import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import PublicLayout from './components/public/PublicLayout'
import Home from './pages/public/Home'
import PostPage from './pages/public/PostPage'
import NotFound from './pages/public/NotFound'
import Login from './pages/public/Login'
import Register from './pages/public/Register'

import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/admin/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import PostsList from './pages/admin/PostsList'
import PostForm from './pages/admin/PostForm'
import Categories from './pages/admin/Categories'
import Tags from './pages/admin/Tags'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            borderRadius: '0',
            border: '1px solid #D8D4CE',
            background: '#F7F4EF',
            color: '#0D0D0D',
          },
        }}
      />
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/post/:slug" element={<PostPage />} />
        </Route>

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="posts" element={<PostsList />} />
          <Route path="posts/create" element={<PostForm />} />
          <Route path="posts/edit/:id" element={<PostForm />} />
          <Route path="categories" element={<Categories />} />
          <Route path="tags" element={<Tags />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}