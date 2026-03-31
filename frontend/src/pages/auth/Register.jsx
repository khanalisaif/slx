import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/common/Navbar'
import { authAPI } from '../../utils/api'
import {
  MdPerson, MdEmail, MdPhone, MdLocationCity,
  MdLock, MdVisibility, MdVisibilityOff, MdShoppingCart, MdStorefront
} from 'react-icons/md'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'user', city: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.phone) {
      toast.error('Please fill all required fields')
      return
    }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const res = await authAPI.register(form)
      const data = res.data
      localStorage.setItem('token', data.token)
      login(data)
      toast.success(`Welcome, ${data.name}! Account created 🎉`)
      if (data.role === 'seller') navigate('/seller/dashboard')
      else navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-10">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-[#002f34] to-[#004f57] px-8 py-8 text-center">
              <div className="bg-[#23e5db] text-[#002f34] font-black text-2xl px-4 py-2 rounded-xl inline-block mb-3">SLX</div>
              <h1 className="text-white text-2xl font-bold">Create Account</h1>
              <p className="text-gray-300 text-sm mt-1">Join millions of buyers and sellers</p>
            </div>

            <div className="px-8 py-8">
              <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                  <div className="relative">
                    <MdPerson className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input type="text" name="name" value={form.name} onChange={handleChange}
                      placeholder="Your full name" className="input-field pl-10" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address *</label>
                  <div className="relative">
                    <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input type="email" name="email" value={form.email} onChange={handleChange}
                      placeholder="you@example.com" className="input-field pl-10" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number *</label>
                  <div className="relative">
                    <MdPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                      placeholder="+91 98765 XXXXX" className="input-field pl-10" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                  <div className="relative">
                    <MdLocationCity className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input type="text" name="city" value={form.city} onChange={handleChange}
                      placeholder="Your city" className="input-field pl-10" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Account Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'user', label: 'Buyer', Icon: MdShoppingCart },
                      { key: 'seller', label: 'Seller', Icon: MdStorefront }
                    ].map(({ key, label, Icon }) => (
                      <label key={key}
                        className={`flex items-center justify-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all ${form.role === key ? 'border-[#23e5db] bg-[#23e5db]/10' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" name="role" value={key} checked={form.role === key}
                          onChange={handleChange} className="hidden" />
                        <Icon className="text-2xl text-[#002f34]" />
                        <span className="font-semibold text-sm">{label}</span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {form.role === 'seller' ? '✅ You can post ads and manage leads' : '✅ You can buy and contact sellers'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password *</label>
                  <div className="relative">
                    <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Min 6 characters"
                      className="input-field pl-10 pr-10"
                      required
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl">
                      {showPass ? <MdVisibilityOff /> : <MdVisibility />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 mt-2 bg-[#002f34] text-white font-bold rounded-xl hover:bg-[#001f23] transition-colors disabled:opacity-60">
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating account...
                    </span>
                  ) : 'Create Account'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-gray-500 text-sm">
                  Already have an account?{' '}
                  <Link to="/login" className="text-[#002f34] font-semibold hover:underline">Sign in</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
