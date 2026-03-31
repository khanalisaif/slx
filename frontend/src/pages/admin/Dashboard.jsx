import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../utils/api'
import Loader from '../../components/common/Loader'
import toast from 'react-hot-toast'

const IconUsers = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
)
const IconStore = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
)
const IconClock = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
)
const IconCheck = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
)
const IconApprove = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
)
const IconReject = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
)

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getDashboard()
        setData(res.data)
      } catch { toast.error('Failed to load dashboard') }
      finally { setLoading(false) }
    }
    fetch()
  }, [])

  const handleApprove = async (id) => {
    try {
      await adminAPI.approveProduct(id)
      toast.success('Product approved!')
      setData(d => ({
        ...d,
        recentProducts: d.recentProducts.map(p => p._id === id ? { ...p, status: 'approved' } : p),
        stats: { ...d.stats, pendingProducts: d.stats.pendingProducts - 1, approvedProducts: d.stats.approvedProducts + 1 }
      }))
    } catch { toast.error('Failed') }
  }

  const handleReject = async (id) => {
    const reason = window.prompt('Rejection reason (optional):') ?? 'Does not meet guidelines'
    try {
      await adminAPI.rejectProduct(id, { reason })
      toast.success('Product rejected')
      setData(d => ({
        ...d,
        recentProducts: d.recentProducts.map(p => p._id === id ? { ...p, status: 'rejected' } : p),
        stats: { ...d.stats, pendingProducts: d.stats.pendingProducts - 1, rejectedProducts: d.stats.rejectedProducts + 1 }
      }))
    } catch { toast.error('Failed') }
  }

  if (loading) return <Loader />

  const { stats, recentProducts, recentUsers } = data || {}

  const statCards = [
    {
      label: 'Total Users',
      value: stats?.totalUsers ?? 0,
      icon: <IconUsers />,
      color: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
    },
    {
      label: 'Total Sellers',
      value: stats?.totalSellers ?? 0,
      icon: <IconStore />,
      color: 'from-violet-500 to-violet-600',
      bg: 'bg-violet-50',
      text: 'text-violet-600',
    },
    {
      label: 'Pending Approval',
      value: stats?.pendingProducts ?? 0,
      icon: <IconClock />,
      color: 'from-amber-500 to-orange-500',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      alert: true,
    },
    {
      label: 'Live Products',
      value: stats?.approvedProducts ?? 0,
      icon: <IconCheck />,
      color: 'from-emerald-500 to-green-600',
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
  ]

  return (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Welcome back — here's what's happening today.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-white px-3 py-2 rounded-xl border border-gray-100 shadow-sm">
          <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /></svg>
          System Online
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(card => (
          <div key={card.label} className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md transition-all duration-200 relative overflow-hidden ${card.alert && card.value > 0 ? 'ring-1 ring-amber-400 border-amber-200' : 'border-gray-100'}`}>
            {card.alert && card.value > 0 && (
              <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full animate-ping" />
            )}
            <div className={`w-12 h-12 rounded-xl ${card.bg} ${card.text} flex items-center justify-center mb-4`}>
              {card.icon}
            </div>
            <p className="text-3xl font-black text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-amber-400 rounded-full" />
              <h2 className="font-bold text-gray-800 text-sm">Pending Approval</h2>
              {stats?.pendingProducts > 0 && (
                <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full">{stats.pendingProducts} waiting</span>
              )}
            </div>
            <Link to="/admin/products?status=pending" className="text-xs text-[#002f34] font-bold hover:underline flex items-center gap-1">
              View All
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentProducts?.filter(p => p.status === 'pending').length === 0 ? (
              <div className="py-14 text-center">
                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <svg className="w-7 h-7 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="font-semibold text-gray-700 text-sm">All caught up!</p>
                <p className="text-xs text-gray-400 mt-1">No products pending review.</p>
              </div>
            ) : (
              recentProducts?.filter(p => p.status === 'pending').map(product => (
                <div key={product._id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50/70 transition-colors">
                  <img
                    src={product.images?.[0] || 'https://placehold.co/50x50?text=N'}
                    alt=""
                    className="w-11 h-11 rounded-xl object-cover bg-gray-100 flex-shrink-0 border border-gray-100"
                    onError={e => { e.target.src = 'https://placehold.co/50x50?text=N' }}
                  />
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${product._id}`}>
                      <p className="font-semibold text-gray-800 text-sm truncate hover:text-[#002f34]">{product.title}</p>
                    </Link>
                    <p className="text-xs text-gray-400">by {product.seller?.name} · ₹{Number(product.price).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => handleApprove(product._id)}
                      className="w-8 h-8 flex items-center justify-center bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors shadow-sm shadow-emerald-200"
                      title="Approve">
                      <IconApprove />
                    </button>
                    <button onClick={() => handleReject(product._id)}
                      className="w-8 h-8 flex items-center justify-center bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm shadow-red-200"
                      title="Reject">
                      <IconReject />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full" />
              <h2 className="font-bold text-gray-800 text-sm">Recent Members</h2>
            </div>
            <Link to="/admin/users" className="text-xs text-[#002f34] font-bold hover:underline flex items-center gap-1">
              View All
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentUsers?.slice(0, 5).map(u => (
              <div key={u._id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50/70 transition-colors">
                <img
                  src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=23e5db&color=002f34`}
                  alt={u.name}
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0 border-2 border-gray-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 truncate">{u.email}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wide ${u.role === 'seller' ? 'bg-violet-100 text-violet-700' : 'bg-blue-100 text-blue-700'}`}>
                    {u.role}
                  </span>
                  {u.isBlocked && <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-red-100 text-red-700">Blocked</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
