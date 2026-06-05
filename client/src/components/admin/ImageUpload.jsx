import { useState } from 'react'
import API from '../../api/axios'
import toast from 'react-hot-toast'

export default function ImageUpload({ onUpload, currentImage }) {
  const [preview, setPreview] = useState(currentImage || null)
  const [loading, setLoading] = useState(false)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // local preview
    const reader = new FileReader()
    reader.onloadend = () => setPreview(reader.result)
    reader.readAsDataURL(file)

    // upload to cloudinary via backend
    const formData = new FormData()
    formData.append('image', file)

    setLoading(true)
    try {
      const { data } = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      onUpload(data.url)
      toast.success('Image uploaded!')
    } catch (err) {
      toast.error('Upload failed')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Cover Image
      </label>

      {/* Preview */}
      {preview && (
        <div className="relative w-full h-48 rounded-lg overflow-hidden border border-gray-200">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          {loading && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white text-sm font-medium">Uploading...</span>
            </div>
          )}
        </div>
      )}

      {/* File Input */}
      <div className="flex items-center gap-3">
        <label className="cursor-pointer bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
          {loading ? 'Uploading...' : preview ? 'Change Image' : 'Choose Image'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={loading}
          />
        </label>
        {preview && !loading && (
          <button
            onClick={() => { setPreview(null); onUpload('') }}
            className="text-sm text-red-500 hover:text-red-700"
          >
            Remove
          </button>
        )}
      </div>

      <p className="text-xs text-gray-400">PNG, JPG, WebP — max 5MB</p>
    </div>
  )
}