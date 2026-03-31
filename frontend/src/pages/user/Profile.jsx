import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'

export default function Profile() {
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('profile')
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '' })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [saving, setSaving] = useState(false)

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await authAPI.updateProfile(form)
      updateUser(data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirm) { toast.error('Passwords do not match'); return }
    if (passForm.newPassword.length < 6) { toast.error('Password too short'); return }
    setSaving(true)
    try {
      await authAPI.changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword })
      toast.success('Password changed! Please login again.')
      logout()
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  const avatar = user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=23e5db&color=002f34&size=128`

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-8 w-full sm:px-6">
        
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img src={avatar} alt={user?.name} className="w-20 h-20 rounded-full object-cover border-4 border-[#23e5db]" />
              <div className="absolute bottom-0 right-0 bg-[#002f34] text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">✏️</div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#002f34]">{user?.name}</h1>
              <p className="text-gray-500">{user?.email}</p>
              <span className="inline-block mt-1 bg-[#002f34] text-white text-xs px-2 py-0.5 rounded-full capitalize">{user?.role}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-1 mb-4 bg-white p-1 rounded-xl border">
          {[['profile', '👤 Profile'], ['password', '🔒 Password']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${tab === key ? 'bg-[#002f34] text-white' : 'text-gray-600 hover:text-gray-800'}`}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'profile' ? (
          <div className="card p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-5">Edit Profile</h2>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                <input type="text" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                  className="input-field" placeholder="Your city" />
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-3">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        ) : (
          <div className="card p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-5">Change Password</h2>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              {[['currentPassword', 'Current Password'], ['newPassword', 'New Password'], ['confirm', 'Confirm New Password']].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                  <input type="password" value={passForm[key]}
                    onChange={e => setPassForm(f => ({ ...f, [key]: e.target.value }))}
                    className="input-field" placeholder="••••••••" required />
                </div>
              ))}
              <button type="submit" disabled={saving} className="btn-primary w-full py-3">
                {saving ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
