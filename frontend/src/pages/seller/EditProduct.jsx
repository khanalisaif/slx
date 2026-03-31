import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { productAPI } from '../../utils/api'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import Loader from '../../components/common/Loader'

const CATEGORIES = ['Electronics', 'Mobiles', 'Cars', 'Bikes', 'Furniture', 'Fashion', 'Books', 'Sports', 'Home Appliances', 'Other']
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor']

export default function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await productAPI.getById(id)
        setForm({
          title: data.title, description: data.description, price: data.price,
          category: data.category, condition: data.condition, location: data.location,
        })
        setPreviews(data.images || [])
      } catch {
        toast.error('Product not found')
        navigate('/seller/dashboard')
      } finally { setLoading(false) }
    }
    fetch()
  }, [id])

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleImages = (e) => {
    const files = Array.from(e.target.files).slice(0, 2)
    
    setImages([])
    setPreviews([])

    files.forEach(file => {
      if (file.size > 2 * 1024 * 1024) {
        toast.error(`File ${file.name} exceeds 2MB limit`)
        return
      }
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result].slice(0, 2))
        setPreviews(prev => [...prev, reader.result].slice(0, 2))
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form }
      if (images.length > 0) {
        payload.images = images
      }
      await productAPI.update(id, payload)
      toast.success('Product updated! Re-submitted for approval.')
      navigate('/seller/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="min-h-screen flex flex-col"><Navbar /><Loader /></div>

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-8 w-full sm:px-6">
        <h1 className="text-2xl font-black text-[#002f34] mb-6">✏️ Edit Product</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="card p-5">
            <h2 className="font-bold text-gray-800 mb-3">📷 Photos</h2>
            <div className="flex gap-3 flex-wrap">
              {previews.map((src, i) => (
                <div key={i} className="relative w-24 h-24">
                  <img src={src} alt="" className="w-full h-full object-cover rounded-xl border" onError={e => { e.target.src = 'https://placehold.co/100x100' }} />
                </div>
              ))}
              {previews.length < 2 && (
                <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#23e5db] bg-gray-50 transition-colors">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-xs text-gray-400 mt-1">Change</span>
                <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
              )}
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="font-bold text-gray-800">📝 Details</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
              <input type="text" name="title" value={form.title} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={5} className="input-field resize-none" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Price (₹) *</label>
                <input type="number" name="price" value={form.price} onChange={handleChange} className="input-field" required />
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {CATEGORIES.map(cat => (
                  <button key={cat} type="button" onClick={() => setForm(f => ({ ...f, category: cat }))}
                    className={`p-2 border-2 rounded-xl text-xs font-semibold transition-all
                      ${form.category === cat ? 'border-[#23e5db] bg-[#23e5db]/10 text-[#002f34]' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Location *</label>
              <input type="text" name="location" value={form.location} onChange={handleChange} className="input-field" required />
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate('/seller/dashboard')}
              className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 btn-primary py-3">
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  )
}
