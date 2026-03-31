import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { messageAPI } from '../../utils/api'

export default function Navbar() {
  const { user, logout, isSeller, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [unreadMsg, setUnreadMsg] = useState(0)
  const profileRef = useRef(null)

  useEffect(() => {
    if (!user) return
    const fetchCounts = async () => {
      try {
        const msgRes = await messageAPI.getUnreadCount()
        setUnreadMsg(msgRes.data.count)
      } catch {}
    }
    fetchCounts()
    const interval = setInterval(fetchCounts, 30000)
    return () => clearInterval(interval)
  }, [user])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setProfileOpen(false)
  }, [location])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const avatar = user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=23e5db&color=002f34`

  return (
    <header className="bg-[#002f34] sticky top-0 z-50 shadow-lg">
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-16">
          
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="bg-[#23e5db] text-[#002f34] font-black text-xl px-3 py-1 rounded-lg">
              SLX
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link to="/" className="text-gray-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">
              Home
            </Link>
            {isSeller && !isAdmin && (
              <>
                <Link to="/seller/dashboard" className="text-gray-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                  My Products
                </Link>
                <Link to="/sell" className="flex items-center gap-1 text-[#23e5db] hover:text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                  Sell
                </Link>
              </>
            )}
            {isAdmin && (
              <Link to="/admin" className="text-yellow-300 hover:text-yellow-100 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                Admin Panel
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                
                {!isAdmin && (
                  <Link to="/wishlist" className="relative p-2 text-gray-300 hover:text-white transition-colors" title="My Wishlist">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    {user?.wishlist?.length > 0 && (
                      <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                        {user.wishlist.length}
                      </span>
                    )}
                  </Link>
                )}

                <Link to="/messages" className="relative p-2 text-gray-300 hover:text-white transition-colors" title="Messages">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  {unreadMsg > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                      {unreadMsg}
                    </span>
                  )}
                </Link>

                <div className="relative" ref={profileRef}>
                  <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 p-1 rounded-full hover:opacity-80 transition-opacity">
                    <img src={avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover border-2 border-[#23e5db]" />
                    <span className="hidden sm:block text-white text-sm font-medium max-w-24 truncate">{user.name}</span>
                    <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                      <div className="px-4 py-3 bg-gray-50 border-b">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1 text-xs bg-[#002f34] text-white px-2 py-0.5 rounded-full capitalize">{user.role}</span>
                      </div>
                      <div className="py-1">
                        <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                          My Profile
                        </Link>
                        <Link to="/messages" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                          Messages
                          {unreadMsg > 0 && <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-1.5">{unreadMsg}</span>}
                        </Link>
                        <Link to="/wishlist" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                          My Wishlist
                        </Link>
                        {isSeller && !isAdmin && (
                          <>
                            <Link to="/seller/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                              My Products
                            </Link>
                            <Link to="/sell" className="flex items-center gap-2 px-4 py-2 text-sm text-[#002f34] font-semibold hover:bg-[#23e5db]/10 transition-colors">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                              Sell / Add Product
                            </Link>
                          </>
                        )}
                        {isAdmin && (
                          <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-yellow-700 hover:bg-yellow-50 transition-colors font-medium">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            Admin Panel
                          </Link>
                        )}
                        <hr className="my-1" />
                        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-white border border-white/30 px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="bg-[#23e5db] text-[#002f34] px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-[#00bfb3] transition-colors hidden sm:block">
                  Register
                </Link>
              </div>
            )}

            <button
              className="md:hidden p-2 text-gray-300 hover:text-white"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-white/10 py-3 space-y-1">
            <Link to="/" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg text-sm transition-colors">Home</Link>
            {user && (
              <Link to="/wishlist" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg text-sm transition-colors">My Wishlist</Link>
            )}
            {user && isSeller && !isAdmin && (
              <>
                <Link to="/seller/dashboard" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg text-sm transition-colors">My Products</Link>
                <Link to="/sell" className="block px-4 py-2 text-[#23e5db] hover:bg-white/10 rounded-lg text-sm font-semibold transition-colors">+ Sell / Add Product</Link>
              </>
            )}
            {isAdmin && (
              <Link to="/admin" className="block px-4 py-2 text-yellow-300 hover:bg-white/10 rounded-lg text-sm font-medium transition-colors">Admin Panel</Link>
            )}
            {!user && (
              <div className="flex gap-2 px-4 pt-2">
                <Link to="/login" className="flex-1 text-center text-white border border-white/30 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors">Login</Link>
                <Link to="/register" className="flex-1 text-center bg-[#23e5db] text-[#002f34] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#00bfb3] transition-colors">Register</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
