import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function AdminRoute() {
  const { adminLogin, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  if (user?.role === 'admin') {
    navigate('/admin')
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await adminLogin(form.email, form.password)
      toast.success('Admin access granted')
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid admin credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#001a1e] flex items-center justify-center px-4">
      
      <div className="fixed inset-0 overflow-hidden opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 50px, rgba(35,229,219,0.1) 50px, rgba(35,229,219,0.1) 51px), repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(35,229,219,0.1) 50px, rgba(35,229,219,0.1) 51px)`
        }} />
      </div>

      <div className="relative w-full max-w-sm">
        
        <div className="absolute -inset-4 bg-[#23e5db]/5 rounded-3xl blur-xl" />

        <div className="relative bg-[#002a30] border border-[#23e5db]/20 rounded-2xl overflow-hidden shadow-2xl">
          
          <div className="bg-gradient-to-r from-[#002f34] to-[#001a20] px-8 py-8 text-center border-b border-[#23e5db]/10">
            <div className="w-16 h-16 bg-[#23e5db]/10 border-2 border-[#23e5db]/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-[#23e5db]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-white text-2xl font-black tracking-tight">Admin Control</h1>
            <p className="text-[#23e5db]/60 text-sm mt-1">Restricted Access Only</p>
          </div>

          <div className="px-8 py-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[#23e5db]/80 text-sm font-medium mb-1.5">Admin Email</label>
                <div className="relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#23e5db]/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="admin@example.com"
                    className="w-full bg-[#001a1e] border border-[#23e5db]/20 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-[#23e5db]/60 focus:ring-1 focus:ring-[#23e5db]/30 placeholder-gray-600"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#23e5db]/80 text-sm font-medium mb-1.5">Admin Password</label>
                <div className="relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#23e5db]/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="••••••••••"
                    className="w-full bg-[#001a1e] border border-[#23e5db]/20 rounded-xl pl-10 pr-10 py-3 text-white text-sm focus:outline-none focus:border-[#23e5db]/60 focus:ring-1 focus:ring-[#23e5db]/30 placeholder-gray-600"
                    required
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#23e5db]/40 hover:text-[#23e5db]/80 text-sm">
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-[#23e5db] text-[#002f34] py-3 rounded-xl font-black text-sm hover:bg-[#00bfb3] transition-colors disabled:opacity-50 mt-2">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-[#002f34]/30 border-t-[#002f34] rounded-full animate-spin" />
                    Verifying...
                  </span>
                ) : '🔐 Access Admin Panel'}
              </button>
            </form>

            <div className="mt-6 p-3 bg-[#001a1e]/80 rounded-xl border border-[#23e5db]/10">
              <p className="text-xs text-[#23e5db]/40 text-center">
                🔒 This is a secured admin area. Unauthorized access attempts are logged.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <a href="/" className="text-[#23e5db]/40 text-xs hover:text-[#23e5db]/70 transition-colors">
            ← Back to main site
          </a>
        </div>
      </div>
    </div>
  )
}
