import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { productAPI } from '../../utils/api'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'

const CATEGORIES = ['Electronics', 'Mobiles', 'Cars', 'Bikes', 'Furniture', 'Fashion', 'Books', 'Sports', 'Home Appliances', 'Other']
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor']

export default function AddProduct() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '', condition: 'Good', location: '' })
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleImages = (e) => {
    const files = Array.from(e.target.files)
    const availableSlots = 2 - images.length
    if (availableSlots <= 0) {
      toast.error('You can only upload up to 2 images')
      return
    }

    const filesToAdd = files.slice(0, availableSlots)
    filesToAdd.forEach(file => {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit per image
        toast.error(`File ${file.name} exceeds 2MB limit`)
        return
      }
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result])
        setPreviews(prev => [...prev, reader.result])
      }
    })
  }

  const removeImage = (i) => {
    setImages(prev => prev.filter((_, idx) => idx !== i))
    setPreviews(prev => prev.filter((_, idx) => idx !== i))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.price || !form.category || !form.location) {
      toast.error('Please fill all required fields')
      return
    }
    setLoading(true)
    try {
      const payload = { ...form, images }
      await productAPI.create(payload)
      toast.success('Product posted! Waiting for admin approval 🎉')
      navigate('/seller/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-8 w-full sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-[#002f34]">Post a New Ad</h1>
          <p className="text-gray-500 text-sm mt-1">Fill in the details below. Your ad will be reviewed by admin before going live.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="card p-5">
            <h2 className="font-bold text-gray-800 mb-3">📷 Photos (up to 2)</h2>
            <div className="flex gap-3 flex-wrap">
              {previews.map((src, i) => (
                <div key={i} className="relative w-24 h-24">
                  <img src={src} alt="" className="w-full h-full object-cover rounded-xl border" />
                  <button type="button" onClick={() => removeImage(i)}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600">
                    ×
                  </button>
                </div>
              ))}
              {previews.length < 2 && (
                <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#23e5db] transition-colors bg-gray-50">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="text-xs text-gray-400 mt-1">Add Photo</span>
                  <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="font-bold text-gray-800">📝 Basic Information</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
              <input type="text" name="title" value={form.title} onChange={handleChange}
                placeholder="e.g. iPhone 13 Pro Max 256GB" className="input-field" maxLength={100} required />
              <p className="text-xs text-gray-400 mt-1">{form.title.length}/100</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={5} placeholder="Describe your product in detail..." className="input-field resize-none" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Price (₹) *</label>
                <input type="number" name="price" value={form.price} onChange={handleChange}
                  placeholder="0" className="input-field" min={0} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Condition</label>
                <select name="condition" value={form.condition} onChange={handleChange} className="input-field">
                  {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="font-bold text-gray-800">📍 Category & Location</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {CATEGORIES.map(cat => (
                  <button key={cat} type="button" onClick={() => setForm(f => ({ ...f, category: cat }))}
                    className={`p-2 border-2 rounded-xl text-xs font-semibold transition-all text-center
                      ${form.category === cat ? 'border-[#23e5db] bg-[#23e5db]/10 text-[#002f34]' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Location *</label>
              <input type="text" name="location" value={form.location} onChange={handleChange}
                placeholder="e.g. Mumbai, Maharashtra" className="input-field" required />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Posting your ad...
              </span>
            ) : '🚀 Post Ad for Review'}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  )
}
