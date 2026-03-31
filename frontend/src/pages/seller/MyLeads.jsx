import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { leadAPI, messageAPI } from '../../utils/api'
import { useSocket } from '../../context/SocketContext'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import Loader from '../../components/common/Loader'

const STATUS_OPTIONS = ['new', 'contacted', 'closed', 'lost']
const TYPE_ICONS = { message: '💬', call: '📞', whatsapp: '📱' }
const STATUS_COLORS = {
  new: 'bg-blue-100 text-blue-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  closed: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
}

export default function MyLeads() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [selected, setSelected] = useState(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(null)
  const { socket } = useSocket()

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {}
      const { data } = await leadAPI.getSellerLeads(params)
      setLeads(data)
      await leadAPI.markAllRead()
    } catch { toast.error('Failed to load leads') }
    finally { setLoading(false) }
  }, [filterStatus])

  useEffect(() => { fetchLeads() }, [fetchLeads])

  useEffect(() => {
    if (!socket) return
    socket.on('new-lead', ({ lead }) => {
      setLeads(prev => [lead, ...prev])
      toast('🔔 New lead received!', { icon: '🎉' })
    })
    return () => socket.off('new-lead')
  }, [socket])

  const handleUpdateStatus = async (id, status) => {
    setSaving(id)
    try {
      const { data } = await leadAPI.updateStatus(id, { status, note })
      setLeads(prev => prev.map(l => l._id === id ? data : l))
      if (selected?._id === id) setSelected(data)
      toast.success('Updated!')
    } catch { toast.error('Failed') }
    finally { setSaving(null) }
  }

  const handleSaveNote = async () => {
    if (!selected) return
    setSaving(selected._id)
    try {
      const { data } = await leadAPI.updateStatus(selected._id, { note, status: selected.status })
      setLeads(prev => prev.map(l => l._id === data._id ? data : l))
      setSelected(data)
      toast.success('Note saved!')
    } catch { toast.error('Failed') }
    finally { setSaving(null) }
  }

  const filteredLeads = filterStatus === 'all' ? leads : leads.filter(l => l.status === filterStatus)

  const stats = {
    new: leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    closed: leads.filter(l => l.status === 'closed').length,
    total: leads.length,
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-[1440px] mx-auto px-4 sm:px-8 py-6 w-full">
        <h1 className="text-2xl font-black text-[#002f34] mb-6">My Leads</h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'bg-blue-50 text-blue-700' },
            { label: 'New', value: stats.new, color: 'bg-purple-50 text-purple-700' },
            { label: 'Contacted', value: stats.contacted, color: 'bg-yellow-50 text-yellow-700' },
            { label: 'Closed', value: stats.closed, color: 'bg-green-50 text-green-700' },
          ].map(s => (
            <div key={s.label} className={`card p-4 ${s.color}`}>
              <p className="text-3xl font-black">{s.value}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
          {['all', ...STATUS_OPTIONS].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all capitalize
                ${filterStatus === s ? 'bg-[#002f34] text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
              {s}
            </button>
          ))}
        </div>

        {loading ? <Loader /> : filteredLeads.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-gray-500">No leads found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredLeads.map(lead => (
              <div key={lead._id}
                className={`card p-4 cursor-pointer hover:shadow-md transition-all ${selected?._id === lead._id ? 'ring-2 ring-[#23e5db]' : ''} ${!lead.isRead ? 'border-l-4 border-l-blue-500' : ''}`}
                onClick={() => { setSelected(lead); setNote(lead.note || '') }}>
                <div className="flex gap-3 items-start">
                  <img
                    src={lead.buyer?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.buyer?.name || 'U')}&background=23e5db&color=002f34`}
                    alt={lead.buyer?.name}
                    className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="font-bold text-gray-800">{lead.buyer?.name}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{TYPE_ICONS[lead.type]}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[lead.status]}`}>
                          {lead.status}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 truncate">{lead.product?.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <a href={`tel:${lead.buyer?.phone}`} onClick={e => e.stopPropagation()}
                        className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium">
                        📞 {lead.buyer?.phone}
                      </a>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(lead.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {lead.note && <p className="text-xs text-gray-600 mt-1 italic">📝 {lead.note}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selected && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setSelected(null)}>
            <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-bold text-[#002f34]">Lead Details</h2>
                  <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
                </div>

                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl mb-4">
                  <img
                    src={selected.buyer?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(selected.buyer?.name || 'U')}&background=23e5db&color=002f34`}
                    alt="" className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <p className="font-bold text-lg">{selected.buyer?.name}</p>
                    <p className="text-sm text-gray-500">{selected.buyer?.email}</p>
                    <p className="text-sm text-gray-500">{selected.buyer?.city}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <a href={`tel:${selected.buyer?.phone}`}
                    className="flex flex-col items-center gap-1 p-3 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors">
                    <span className="text-xl">📞</span>
                    <span className="text-xs font-semibold text-green-700">Call</span>
                  </a>
                  <a href={`https://wa.me/${selected.buyer?.phone?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1 p-3 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors">
                    <span className="text-xl">📱</span>
                    <span className="text-xs font-semibold text-green-700">WhatsApp</span>
                  </a>
                  <Link to={`/messages/${selected.buyer?._id}`}
                    className="flex flex-col items-center gap-1 p-3 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors">
                    <span className="text-xl">💬</span>
                    <span className="text-xs font-semibold text-blue-700">Message</span>
                  </Link>
                </div>

                {selected.product && (
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-xl mb-4">
                    <img src={selected.product?.images?.[0]} alt="" className="w-14 h-14 rounded-lg object-cover"
                      onError={e => { e.target.src = 'https://placehold.co/60x60' }} />
                    <div>
                      <p className="font-semibold text-sm text-gray-800">{selected.product?.title}</p>
                      <p className="text-[#002f34] font-bold">₹ {Number(selected.product?.price).toLocaleString('en-IN')}</p>
                      <p className="text-xs capitalize">{TYPE_ICONS[selected.type]} via {selected.type}</p>
                    </div>
                  </div>
                )}

                <div className="mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">Update Status</label>
                  <div className="grid grid-cols-2 gap-2">
                    {STATUS_OPTIONS.map(s => (
                      <button key={s} onClick={() => handleUpdateStatus(selected._id, s)} disabled={saving === selected._id}
                        className={`py-2 rounded-xl text-sm font-semibold capitalize transition-all
                          ${selected.status === s ? 'ring-2 ring-[#23e5db] bg-[#23e5db]/10 text-[#002f34]' : 'border text-gray-600 hover:bg-gray-50'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">Notes</label>
                  <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                    placeholder="Add a note about this lead..." className="input-field resize-none text-sm" />
                  <button onClick={handleSaveNote} disabled={saving === selected._id}
                    className="btn-primary w-full mt-2 py-2 text-sm">
                    {saving === selected._id ? 'Saving...' : 'Save Note'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
