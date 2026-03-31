import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { adminAPI } from '../../utils/api'
import Loader from '../../components/common/Loader'

const ROLE_TABS = ['all', 'user', 'seller']

const IconDelete = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)
const IconBlock = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
  </svg>
)
const IconUnblock = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)
const IconSwitch = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
  </svg>
)

export default function AdminUsers() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [actionLoading, setActionLoading] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggest, setShowSuggest] = useState(false)
  const debounceRef = useRef(null)
  const suggestRef = useRef(null)

  const role = searchParams.get('role') || 'all'
  const page = parseInt(searchParams.get('page') || '1')

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10 }
      if (role !== 'all') params.role = role
      if (search) params.search = search
      const { data } = await adminAPI.getAllUsers(params)
      setUsers(data.users)
      setTotal(data.total)
      setPages(data.pages)
    } catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }, [role, page, search])

  useEffect(() => {
    if (searchInput.length < 3) { setSuggestions([]); setShowSuggest(false); return }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await adminAPI.getAllUsers({ limit: 5, search: searchInput })
        setSuggestions(data.users || [])
        setShowSuggest(true)
      } catch { setSuggestions([]) }
    }, 300)
    return () => clearTimeout(debounceRef.current)
  }, [searchInput])

  useEffect(() => {
    const handler = (e) => { if (suggestRef.current && !suggestRef.current.contains(e.target)) setShowSuggest(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const setRole = (r) => {
    const sp = new URLSearchParams()
    if (r !== 'all') sp.set('role', r)
    sp.set('page', '1')
    setSearchParams(sp)
  }

  const setPage = (p) => {
    const sp = new URLSearchParams(searchParams)
    sp.set('page', p)
    setSearchParams(sp)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput)
    setShowSuggest(false)
    const sp = new URLSearchParams(searchParams)
    sp.set('page', '1')
    setSearchParams(sp)
  }

  const applySuggestion = (name) => {
    setSearchInput(name)
    setSearch(name)
    setShowSuggest(false)
    const sp = new URLSearchParams(searchParams)
    sp.set('page', '1')
    setSearchParams(sp)
  }

  const handleToggleBlock = async (id, isBlocked) => {
    setActionLoading(id + 'block')
    try {
      await adminAPI.toggleBlockUser(id)
      toast.success(isBlocked ? 'User unblocked' : 'User blocked')
      setUsers(u => u.map(x => x._id === id ? { ...x, isBlocked: !x.isBlocked } : x))
    } catch { toast.error('Failed') }
    finally { setActionLoading(null) }
  }

  const handleChangeRole = async (id, currentRole) => {
    const newRole = currentRole === 'user' ? 'seller' : 'user'
    if (!window.confirm(`Change role to ${newRole}?`)) return
    setActionLoading(id + 'role')
    try {
      await adminAPI.changeUserRole(id, { role: newRole })
      toast.success(`Role changed to ${newRole}`)
      setUsers(u => u.map(x => x._id === id ? { ...x, role: newRole } : x))
    } catch { toast.error('Failed') }
    finally { setActionLoading(null) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user and all their products? This cannot be undone.')) return
    setActionLoading(id + 'del')
    try {
      await adminAPI.deleteUser(id)
      toast.success('User deleted')
      setUsers(u => u.filter(x => x._id !== id))
      setTotal(t => t - 1)
    } catch { toast.error('Failed') }
    finally { setActionLoading(null) }
  }

  return (
    <div className="space-y-5">
      
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <p className="text-sm text-gray-500">{total} registered members</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative" ref={suggestRef}>
            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input type="text" value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onFocus={() => { if (suggestions.length > 0) setShowSuggest(true) }}
              placeholder="Search by name or email..."
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm w-52 sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#002f34]/10 focus:border-[#002f34]/40" />
            {showSuggest && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden">
                {suggestions.map(u => (
                  <div key={u._id}
                    onMouseDown={() => applySuggestion(u.name)}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors">
                    <img
                      src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=23e5db&color=002f34`}
                      className="w-7 h-7 rounded-full flex-shrink-0" alt={u.name} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{u.name}</p>
                      <p className="text-xs text-gray-400 truncate">{u.email}</p>
                    </div>
                    <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0 ${u.role === 'seller' ? 'bg-violet-100 text-violet-600' : 'bg-blue-100 text-blue-600'}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button type="submit" className="px-4 py-2 bg-[#002f34] text-white text-sm font-semibold rounded-xl hover:bg-[#001f24] transition-colors">Search</button>
        </form>
      </div>

      <div className="flex gap-1.5 bg-white border border-gray-200 rounded-xl p-1 w-fit">
        {ROLE_TABS.map(r => (
          <button key={r} onClick={() => setRole(r)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-all ${role === r ? 'bg-[#002f34] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}>
            {r === 'all' ? 'All' : r === 'user' ? 'Buyers' : 'Sellers'}
          </button>
        ))}
      </div>

      {loading ? <Loader /> : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-gray-100">
          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
            <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          </div>
          <p className="font-semibold text-gray-600">No users found</p>
        </div>
      ) : (
        <>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {users.map(u => (
              <div key={u._id}
                className={`bg-white rounded-2xl border p-4 shadow-sm hover:shadow-md transition-all ${u.isBlocked ? 'border-red-200 bg-red-50/20' : 'border-gray-100'}`}>
                
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=23e5db&color=002f34`}
                    alt={u.name}
                    className="w-12 h-12 rounded-full object-cover flex-shrink-0 border-2 border-gray-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-gray-900 text-sm">{u.name}</p>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${u.role === 'seller' ? 'bg-violet-100 text-violet-700' : u.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                        {u.role}
                      </span>
                      {u.isBlocked && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-600">Blocked</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{u.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 mb-3 pb-3 border-b border-gray-50">
                  <span className="flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    {u.phone || '—'}
                  </span>
                  {u.city && (
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      {u.city}
                    </span>
                  )}
                  <span className="ml-auto flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    {new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                {u.role !== 'admin' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleBlock(u._id, u.isBlocked)}
                      disabled={!!actionLoading}
                      className={`flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg text-xs font-semibold transition-colors ${u.isBlocked
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100'}`}>
                      {u.isBlocked ? <><IconUnblock /> Unblock</> : <><IconBlock /> Block</>}
                    </button>
                    <button
                      onClick={() => handleChangeRole(u._id, u.role)}
                      disabled={!!actionLoading}
                      title={`Switch to ${u.role === 'user' ? 'Seller' : 'User'}`}
                      className="flex items-center justify-center gap-1.5 px-3 h-8 bg-violet-50 text-violet-700 border border-violet-100 rounded-lg text-xs font-semibold hover:bg-violet-100 transition-colors">
                      <IconSwitch />
                      {u.role === 'user' ? 'To Seller' : 'To Buyer'}
                    </button>
                    <button
                      onClick={() => handleDelete(u._id)}
                      disabled={!!actionLoading}
                      title="Delete User"
                      className="w-8 h-8 flex items-center justify-center bg-gray-50 text-gray-400 border border-gray-200 rounded-lg hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-colors">
                      <IconDelete />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {pages > 1 && (
            <div className="flex justify-center gap-2 pt-2">
              <button onClick={() => setPage(page - 1)} disabled={page === 1}
                className="h-9 px-4 flex items-center gap-1 bg-white border border-gray-200 rounded-xl text-sm font-semibold disabled:opacity-40 hover:bg-gray-50">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg> Prev
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-xl text-sm font-semibold ${page === p ? 'bg-[#002f34] text-white' : 'bg-white border border-gray-200 hover:bg-gray-50'}`}>{p}</button>
              ))}
              <button onClick={() => setPage(page + 1)} disabled={page === pages}
                className="h-9 px-4 flex items-center gap-1 bg-white border border-gray-200 rounded-xl text-sm font-semibold disabled:opacity-40 hover:bg-gray-50">
                Next <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
