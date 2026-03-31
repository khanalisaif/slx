import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { adminAPI } from '../../utils/api'
import Loader from '../../components/common/Loader'

const STATUS_TABS = ['all', 'pending', 'approved', 'rejected', 'sold']

const STATUS_CONFIG = {
  pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-700 border border-amber-200' },
  approved: { label: 'Live', cls: 'bg-emerald-100 text-emerald-700 border border-emerald-200' },
  rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-700 border border-red-200' },
  sold: { label: 'Sold', cls: 'bg-gray-100 text-gray-600 border border-gray-200' },
}

const IconDelete = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)
const IconStar = ({ filled }) => (
  <svg className="w-4 h-4" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
)
const IconApprove = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
)
const IconReject = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
)
const IconOpen = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
)

export default function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [actionLoading, setActionLoading] = useState(null)

  const status = searchParams.get('status') || 'all'
  const page = parseInt(searchParams.get('page') || '1')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10 }
      if (status !== 'all') params.status = status
      const { data } = await adminAPI.getAllProducts(params)
      setProducts(data.products)
      setTotal(data.total)
      setPages(data.pages)
    } catch { toast.error('Failed to load products') }
    finally { setLoading(false) }
  }, [status, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const setStatus = (s) => {
    const sp = new URLSearchParams()
    if (s !== 'all') sp.set('status', s)
    sp.set('page', '1')
    setSearchParams(sp)
  }

  const setPage = (p) => {
    const sp = new URLSearchParams(searchParams)
    sp.set('page', p)
    setSearchParams(sp)
  }

  const handleApprove = async (id) => {
    setActionLoading(id + 'approve')
    try {
      await adminAPI.approveProduct(id)
      toast.success('Approved!')
      setProducts(p => p.map(x => x._id === id ? { ...x, status: 'approved' } : x))
    } catch { toast.error('Failed') }
    finally { setActionLoading(null) }
  }

  const handleReject = async (id) => {
    const reason = window.prompt('Rejection reason:') ?? 'Does not meet guidelines'
    setActionLoading(id + 'reject')
    try {
      await adminAPI.rejectProduct(id, { reason })
      toast.success('Rejected')
      setProducts(p => p.map(x => x._id === id ? { ...x, status: 'rejected', adminNote: reason } : x))
    } catch { toast.error('Failed') }
    finally { setActionLoading(null) }
  }

  const handleToggleFeatured = async (id, current) => {
    setActionLoading(id + 'feat')
    try {
      await adminAPI.toggleFeatured(id)
      toast.success(current ? 'Unfeatured' : 'Featured!')
      setProducts(p => p.map(x => x._id === id ? { ...x, isFeatured: !x.isFeatured } : x))
    } catch { toast.error('Failed') }
    finally { setActionLoading(null) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this product?')) return
    setActionLoading(id + 'del')
    try {
      await adminAPI.deleteProduct(id)
      toast.success('Deleted')
      setProducts(p => p.filter(x => x._id !== id))
      setTotal(t => t - 1)
    } catch { toast.error('Failed') }
    finally { setActionLoading(null) }
  }

  const StatusBadge = ({ s }) => {
    const cfg = STATUS_CONFIG[s]
    if (!cfg) return null
    return <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${cfg.cls}`}>{cfg.label}</span>
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">{total} total listings</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap bg-white p-1.5 rounded-xl border border-gray-100 w-fit shadow-sm">
        {STATUS_TABS.map(s => (
          <button key={s} onClick={() => setStatus(s)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-all ${status === s ? 'bg-[#002f34] text-white shadow' : 'text-gray-500 hover:text-gray-800'}`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? <Loader /> : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
          </div>
          <p className="font-semibold text-gray-600">No products found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Seller</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map(product => (
                  <tr key={product._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images?.[0] || 'https://placehold.co/60x50?text=N'}
                          alt=""
                          className="w-12 h-10 rounded-xl object-cover bg-gray-100 flex-shrink-0 border border-gray-100"
                          onError={e => { e.target.src = 'https://placehold.co/60x50?text=N' }}
                        />
                        <div className="min-w-0">
                          <Link to={`/products/${product._id}`}
                            className="font-semibold text-gray-800 text-sm hover:text-[#002f34] truncate block max-w-44">
                            {product.title}
                          </Link>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-xs text-gray-400">{product.category}</span>
                            {product.isFeatured && (
                              <span className="text-[10px] text-amber-600 font-bold bg-amber-50 px-1.5 rounded-md">Featured</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-gray-700">{product.seller?.name}</p>
                      <p className="text-xs text-gray-400">{product.seller?.phone}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-bold text-gray-900">₹{Number(product.price).toLocaleString('en-IN')}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge s={product.status} />
                      {product.adminNote && product.status === 'rejected' && (
                        <p className="text-[10px] text-gray-400 mt-1 max-w-24 truncate" title={product.adminNote}>{product.adminNote}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs text-gray-400">{new Date(product.createdAt).toLocaleDateString('en-IN')}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        {product.status === 'pending' && (
                          <>
                            <button onClick={() => handleApprove(product._id)} disabled={!!actionLoading}
                              title="Approve"
                              className="h-8 px-3 flex items-center gap-1.5 bg-emerald-500 text-white text-xs rounded-lg font-semibold hover:bg-emerald-600 transition-colors shadow-sm">
                              <IconApprove /> Approve
                            </button>
                            <button onClick={() => handleReject(product._id)} disabled={!!actionLoading}
                              title="Reject"
                              className="h-8 px-3 flex items-center gap-1.5 bg-red-500 text-white text-xs rounded-lg font-semibold hover:bg-red-600 transition-colors shadow-sm">
                              <IconReject /> Reject
                            </button>
                          </>
                        )}
                        {product.status === 'rejected' && (
                          <button onClick={() => handleApprove(product._id)} disabled={!!actionLoading}
                            className="h-8 px-3 flex items-center gap-1.5 bg-blue-500 text-white text-xs rounded-lg font-semibold hover:bg-blue-600 transition-colors">
                            <IconApprove /> Re-approve
                          </button>
                        )}
                        {product.status === 'approved' && (
                          <button onClick={() => handleToggleFeatured(product._id, product.isFeatured)} disabled={!!actionLoading}
                            className={`h-8 px-3 flex items-center gap-1.5 text-xs rounded-lg font-semibold transition-colors ${product.isFeatured ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                            <IconStar filled={product.isFeatured} />
                            {product.isFeatured ? 'Unfeature' : 'Feature'}
                          </button>
                        )}
                        <Link to={`/products/${product._id}`}
                          className="h-8 w-8 flex items-center justify-center bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200 transition-colors"
                          title="View Product">
                          <IconOpen />
                        </Link>
                        <button onClick={() => handleDelete(product._id)} disabled={!!actionLoading}
                          title="Delete"
                          className="h-8 w-8 flex items-center justify-center bg-red-50 text-red-500 border border-red-100 rounded-lg hover:bg-red-100 transition-colors">
                          <IconDelete />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-gray-50">
            {products.map(product => (
              <div key={product._id} className="p-4 space-y-3">
                <div className="flex gap-3">
                  <img src={product.images?.[0] || 'https://placehold.co/60x50'} alt=""
                    className="w-16 h-14 rounded-xl object-cover bg-gray-100 flex-shrink-0"
                    onError={e => { e.target.src = 'https://placehold.co/60x50' }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 text-sm truncate">{product.title}</p>
                    <p className="text-sm font-bold text-[#002f34]">₹{Number(product.price).toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-500">by {product.seller?.name}</p>
                  </div>
                  <StatusBadge s={product.status} />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {product.status === 'pending' && (
                    <>
                      <button onClick={() => handleApprove(product._id)} className="flex-1 h-9 flex items-center justify-center gap-1.5 bg-emerald-500 text-white text-xs rounded-xl font-semibold"><IconApprove /> Approve</button>
                      <button onClick={() => handleReject(product._id)} className="flex-1 h-9 flex items-center justify-center gap-1.5 bg-red-500 text-white text-xs rounded-xl font-semibold"><IconReject /> Reject</button>
                    </>
                  )}
                  {product.status === 'approved' && (
                    <button onClick={() => handleToggleFeatured(product._id, product.isFeatured)}
                      className={`h-9 px-3 flex items-center gap-1.5 text-xs rounded-xl font-semibold ${product.isFeatured ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                      <IconStar filled={product.isFeatured} /> {product.isFeatured ? 'Unfeature' : 'Feature'}
                    </button>
                  )}
                  <button onClick={() => handleDelete(product._id)}
                    className="h-9 w-9 flex-shrink-0 flex items-center justify-center bg-red-50 text-red-500 border border-red-100 rounded-xl">
                    <IconDelete />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {pages > 1 && (
            <div className="flex justify-center gap-2 p-4 border-t border-gray-50">
              <button onClick={() => setPage(page - 1)} disabled={page === 1}
                className="h-9 px-4 flex items-center gap-1 border border-gray-200 rounded-xl text-sm font-semibold disabled:opacity-40 hover:bg-gray-50">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg> Prev
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-xl text-sm font-semibold ${page === p ? 'bg-[#002f34] text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{p}</button>
              ))}
              <button onClick={() => setPage(page + 1)} disabled={page === pages}
                className="h-9 px-4 flex items-center gap-1 border border-gray-200 rounded-xl text-sm font-semibold disabled:opacity-40 hover:bg-gray-50">
                Next <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
