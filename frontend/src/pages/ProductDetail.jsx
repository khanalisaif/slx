import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { productAPI, messageAPI, authAPI, adminAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'
import Loader from '../components/common/Loader'

export default function ProductDetail() {
  const { id } = useParams()
  const { user, updateUser, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [imgIdx, setImgIdx] = useState(0)
  const [showPhone, setShowPhone] = useState(false)
  const [msgText, setMsgText] = useState('')
  const [sending, setSending] = useState(false)
  const [msgSent, setMsgSent] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await productAPI.getById(id)
        setProduct(data)
      } catch {
        toast.error('Product not found')
        navigate('/')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id])

  const handleCall = () => {
    if (!isLoggedIn) { toast.error('Please login first'); navigate('/login'); return }
    setShowPhone(true)
  }

  const handleWhatsApp = () => {
    if (!isLoggedIn) { toast.error('Please login first'); navigate('/login'); return }
    const phone = product.seller.phone?.replace(/\D/g, '')
    const msg = encodeURIComponent(`Hi, I'm interested in your product "${product.title}" listed at ₹${product.price}`)
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank')
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) { toast.error('Please login first'); navigate('/login'); return }
    if (!msgText.trim()) return
    setSending(true)
    try {
      await messageAPI.send({ receiverId: product.seller._id, text: msgText, productId: product._id })
      setMsgSent(true)
      setMsgText('')
      toast.success('Message sent!')
    } catch {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const isFav = user?.wishlist?.includes(product?._id)

  const handleWishlist = async () => {
    if (!isLoggedIn) {
      toast.error('Please login to save items')
      navigate('/login')
      return
    }
    
    const oldWishlist = user.wishlist || []
    const newWishlist = isFav 
      ? oldWishlist.filter(id => id !== product._id)
      : [...oldWishlist, product._id]
      
    updateUser({ wishlist: newWishlist })
    
    try {
      await authAPI.toggleWishlist(product._id)
      toast.success(isFav ? 'Removed from wishlist' : 'Added to wishlist', { id: 'wishlist' })
    } catch {
      updateUser({ wishlist: oldWishlist })
      toast.error('Failed to update wishlist')
    }
  }

  const handleAdminApprove = async () => {
    try {
      await adminAPI.approveProduct(product._id)
      toast.success('Product Approved!')
      setProduct(p => ({ ...p, status: 'approved', adminNote: '' }))
    } catch { toast.error('Approval failed') }
  }

  const handleAdminReject = async () => {
    const reason = window.prompt('Rejection reason:') ?? 'Does not meet guidelines'
    try {
      await adminAPI.rejectProduct(product._id, { reason })
      toast.success('Product Rejected')
      setProduct(p => ({ ...p, status: 'rejected', adminNote: reason }))
    } catch { toast.error('Rejection failed') }
  }

  if (loading) return <div className="min-h-screen flex flex-col"><Navbar /><Loader /></div>
  if (!product) return null

  const images = product.images?.length ? product.images : ['https://placehold.co/600x400?text=No+Image']
  const isOwner = user?._id === (product.seller?._id || product.seller)?.toString()
  const isAdmin = user?.role === 'admin'

  const statusBadge = {
    pending: <span className="badge-pending">⏳ Pending Approval</span>,
    approved: <span className="badge-approved">✅ Approved</span>,
    rejected: <span className="badge-rejected">❌ Rejected</span>,
    sold: <span className="badge-sold">🏷️ Sold</span>,
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-[1440px] mx-auto px-4 sm:px-8 py-6 w-full">
        
        <nav className="text-sm text-gray-400 mb-4 flex items-center gap-2">
          <Link to="/" className="hover:text-[#002f34]">Home</Link>
          <span>/</span>
          <Link to={`/?category=${product.category}`} className="hover:text-[#002f34]">{product.category}</Link>
          <span>/</span>
          <span className="text-gray-600 truncate max-w-xs">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-2 space-y-4">
            
            <div className="card">
              <div className="relative bg-black rounded-t-xl overflow-hidden" style={{ paddingBottom: '60%' }}>
                <img
                  src={images[imgIdx]}
                  alt={product.title}
                  className="absolute inset-0 w-full h-full object-contain"
                  onError={e => { e.target.src = 'https://placehold.co/600x400?text=No+Image' }}
                />
                {product.status === 'sold' && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="bg-red-600 text-white font-black text-2xl px-8 py-3 rounded-xl rotate-[-10deg]">SOLD</span>
                  </div>
                )}
                {product.isFeatured && (
                  <span className="absolute top-3 left-3 bg-yellow-400 text-yellow-900 font-bold px-3 py-1 rounded-full text-sm">⭐ Featured</span>
                )}
                {images.length > 1 && (
                  <>
                    <button onClick={() => setImgIdx(i => Math.max(0, i - 1))}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/70">‹</button>
                    <button onClick={() => setImgIdx(i => Math.min(images.length - 1, i + 1))}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/70">›</button>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setImgIdx(i)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-[#23e5db]' : 'border-transparent'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" onError={e => { e.target.src = 'https://placehold.co/80x80?text=X' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="text-2xl font-bold text-[#002f34]">{product.title}</h1>
                  <p className="text-3xl font-black text-[#002f34] mt-1">₹ {Number(product.price).toLocaleString('en-IN')}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {statusBadge[product.status]}
                  {product.condition && (
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">{product.condition}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  {product.location}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  {new Date(product.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>

                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                  {product.category}
                </span>
              </div>

              {product.adminNote && product.status === 'rejected' && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-700 font-medium">Admin Note: {product.adminNote}</p>
                </div>
              )}
            </div>

            <div className="card p-5">
              <h2 className="text-lg font-bold text-[#002f34] mb-3">Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{product.description}</p>
            </div>

            {isOwner && (
              <div className="card p-5 border-l-4 border-[#23e5db] mb-4">
                <h3 className="font-bold text-[#002f34] mb-3">Manage Your Ad</h3>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/seller/edit-product/${product._id}`}
                    className="btn-primary text-sm px-4 py-2">
                    ✏️ Edit
                  </Link>
                  {product.status === 'approved' && (
                    <button onClick={async () => {
                      if (!window.confirm('Mark this product as sold?')) return
                      try {
                        await productAPI.markSold(product._id)
                        toast.success('Marked as sold!')
                        setProduct(p => ({ ...p, status: 'sold' }))
                      } catch { toast.error('Failed to mark as sold') }
                    }} className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors">
                      🏷️ Mark Sold
                    </button>
                  )}
                </div>
              </div>
            )}

            {isAdmin && (
              <div className="card p-5 border-l-4 border-yellow-400 mb-4 bg-yellow-50/30">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                  Super Admin Controls
                </h3>
                <div className="flex gap-2">
                  {product.status !== 'approved' && (
                    <button onClick={handleAdminApprove} className="flex-1 bg-emerald-500 text-white font-bold py-2.5 rounded-xl hover:bg-emerald-600 transition-colors shadow-sm">
                      ✅ Accept Product
                    </button>
                  )}
                  {product.status !== 'rejected' && (
                    <button onClick={handleAdminReject} className="flex-1 bg-red-500 text-white font-bold py-2.5 rounded-xl hover:bg-red-600 transition-colors shadow-sm">
                      ❌ Reject Product
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            
            <div className="card p-5">
              <h2 className="font-bold text-gray-800 mb-4 text-lg">Seller Information</h2>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={product.seller.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.seller.name)}&background=23e5db&color=002f34`}
                  alt={product.seller.name}
                  className="w-14 h-14 rounded-full object-cover"
                />
                <div>
                  <p className="font-bold text-gray-800">{product.seller.name}</p>
                  {product.seller.city && <p className="text-sm text-gray-500">📍 {product.seller.city}</p>}
                  <p className="text-xs text-gray-400">Member since {new Date(product.seller.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
                </div>
              </div>

              {product.status === 'approved' && !isOwner && (
                <div className="space-y-2">
                  {!showPhone ? (
                    <button
                      onClick={handleCall}
                      className="w-full flex items-center justify-center gap-2 bg-[#002f34] text-white py-3 rounded-xl font-bold hover:bg-[#001f23] transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      Show Phone Number
                    </button>
                  ) : (
                    <a
                      href={`tel:${product.seller.phone}`}
                      className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors"
                    >
                      📞 {product.seller.phone}
                    </a>
                  )}

                  <button
                    onClick={handleWhatsApp}
                    className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    WhatsApp
                  </button>

                  <button
                    onClick={handleWishlist}
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all border-2 ${
                      isFav 
                        ? 'bg-rose-50 text-rose-500 border-rose-200 hover:bg-rose-100' 
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <svg className="w-5 h-5" fill={isFav ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isFav ? 0 : 2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    {isFav ? 'Saved to Wishlist' : 'Save to Wishlist'}
                  </button>
                </div>
              )}
            </div>

            {product.status === 'approved' && !isOwner && (
              <div className="card p-5">
                <h2 className="font-bold text-gray-800 mb-3">Send Message</h2>
                {msgSent ? (
                  <div className="text-center py-4">
                    <div className="text-4xl mb-2">✅</div>
                    <p className="text-green-600 font-semibold">Message sent!</p>
                    <button onClick={() => navigate(`/messages/${product.seller._id}`)} className="mt-3 text-sm text-[#002f34] underline">
                      View Conversation →
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSendMessage}>
                    <textarea
                      rows={4}
                      placeholder={`Hi, I'm interested in "${product.title}". Is it still available?`}
                      value={msgText}
                      onChange={e => setMsgText(e.target.value)}
                      className="input-field resize-none text-sm"
                    />
                    <button
                      type="submit"
                      disabled={sending || !msgText.trim()}
                      className="btn-accent w-full mt-2 py-3"
                    >
                      {sending ? 'Sending...' : '✉️ Send Message'}
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="card p-5 bg-yellow-50 border border-yellow-200">
              <h3 className="font-bold text-yellow-800 mb-2">🛡️ Safety Tips</h3>
              <ul className="text-xs text-yellow-700 space-y-1">
                <li>• Always meet in a public place</li>
                <li>• Don't pay in advance without seeing the item</li>
                <li>• Verify the product before payment</li>
                <li>• Report suspicious activity</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
