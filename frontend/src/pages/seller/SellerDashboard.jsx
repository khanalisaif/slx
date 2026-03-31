import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { productAPI } from '../../utils/api'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import Loader from '../../components/common/Loader'

const STATUS_TABS = ['all', 'pending', 'approved', 'rejected', 'sold']

export default function SellerDashboard() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [deleting, setDeleting] = useState(null)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {}
      const { data } = await productAPI.getMyProducts(params)
      setProducts(data)
    } catch { toast.error('Failed to load products') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchProducts() }, [activeTab])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    setDeleting(id)
    try {
      await productAPI.delete(id)
      setProducts(p => p.filter(x => x._id !== id))
      toast.success('Deleted!')
    } catch { toast.error('Delete failed') }
    finally { setDeleting(null) }
  }

  const handleMarkSold = async (id) => {
    try {
      await productAPI.markSold(id)
      setProducts(p => p.map(x => x._id === id ? { ...x, status: 'sold' } : x))
      toast.success('Marked as sold!')
    } catch { toast.error('Failed') }
  }

  const stats = {
    total: products.length,
    pending: products.filter(p => p.status === 'pending').length,
    approved: products.filter(p => p.status === 'approved').length,
    rejected: products.filter(p => p.status === 'rejected').length,
    sold: products.filter(p => p.status === 'sold').length,
  }

  const statusBadge = (s) => ({
    pending: <span className="badge-pending">⏳ Pending</span>,
    approved: <span className="badge-approved">✅ Live</span>,
    rejected: <span className="badge-rejected">❌ Rejected</span>,
    sold: <span className="badge-sold">🏷️ Sold</span>,
  }[s])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-[1440px] mx-auto px-4 sm:px-8 py-6 w-full">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-black text-[#002f34]">My Products</h1>

        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'bg-blue-50 text-blue-700' },
            { label: 'Live', value: stats.approved, color: 'bg-green-50 text-green-700' },
            { label: 'Pending', value: stats.pending, color: 'bg-yellow-50 text-yellow-700' },
            { label: 'Sold', value: stats.sold, color: 'bg-gray-50 text-gray-700' },
          ].map(s => (
            <div key={s.label} className={`card p-4 ${s.color}`}>
              <p className="text-3xl font-black">{s.value}</p>
              <p className="text-sm font-medium mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 mb-4 overflow-x-auto">
          {STATUS_TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all capitalize
                ${activeTab === tab ? 'bg-[#002f34] text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
              {tab}
            </button>
          ))}
        </div>

        {loading ? <Loader /> : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-3">📦</div>
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No products found</h3>

          </div>
        ) : (
          <div className="space-y-3">
            {products.map(product => (
              <div key={product._id} className="card p-4 flex gap-4 items-start flex-wrap sm:flex-nowrap">
                <img
                  src={product.images?.[0] || 'https://placehold.co/100x80?text=No+Img'}
                  alt={product.title}
                  className="w-24 h-20 rounded-lg object-cover flex-shrink-0 bg-gray-100"
                  onError={e => { e.target.src = 'https://placehold.co/100x80?text=No+Img' }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <Link to={`/products/${product._id}`} className="font-bold text-gray-800 hover:text-[#002f34] line-clamp-1">
                        {product.title}
                      </Link>
                      <p className="text-[#002f34] font-bold text-lg">₹ {Number(product.price).toLocaleString('en-IN')}</p>
                    </div>
                    {statusBadge(product.status)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{product.location} • {product.category}</p>
                  {product.status === 'rejected' && product.adminNote && (
                    <p className="text-xs text-red-600 mt-1">Note: {product.adminNote}</p>
                  )}

                </div>
                <div className="flex gap-2 flex-wrap">
                  <Link to={`/seller/edit-product/${product._id}`}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                    Edit
                  </Link>
                  {product.status === 'approved' && (
                    <button onClick={() => handleMarkSold(product._id)}
                      className="px-3 py-1.5 bg-gray-700 text-white rounded-lg text-xs font-semibold hover:bg-gray-800 transition-colors">
                      Mark Sold
                    </button>
                  )}
                  <button onClick={() => handleDelete(product._id)} disabled={deleting === product._id}
                    className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors disabled:opacity-50">
                    {deleting === product._id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
