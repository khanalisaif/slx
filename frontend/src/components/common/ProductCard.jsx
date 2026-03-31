import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authAPI } from '../../utils/api'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const img = product.images?.[0] || 'https://placehold.co/400x300?text=No+Image'
  const price = Number(product.price).toLocaleString('en-IN')
  const { user, updateUser, isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const isFav = user?.wishlist?.includes(product._id)

  const handleWishlist = async (e) => {
    e.preventDefault()
    e.stopPropagation()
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

  return (
    <Link to={`/products/${product._id}`} className="block group">
      <div className="card hover:shadow-md transition-all duration-200 h-full flex flex-col">
        <div className="relative overflow-hidden bg-gray-100" style={{ paddingBottom: '66%' }}>
          <img
            src={img}
            alt={product.title}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => { e.target.src = 'https://placehold.co/400x300?text=No+Image' }}
          />
          {product.isFeatured && (
            <span className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
              ⭐ Featured
            </span>
          )}
          {product.status === 'sold' && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-red-600 text-white font-bold px-4 py-2 rounded-lg text-sm rotate-[-15deg]">SOLD</span>
            </div>
          )}
          
          <button 
            onClick={handleWishlist}
            className="absolute top-2 right-2 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110 active:scale-95 group/btn border border-gray-100 z-10"
          >
            <svg 
              className={`w-5 h-5 transition-colors ${isFav ? 'text-red-500 fill-red-500' : 'text-gray-400 group-hover/btn:text-red-500'}`} 
              viewBox="0 0 24 24" 
              stroke="currentColor" 
              fill={isFav ? "currentColor" : "none"}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isFav ? 0 : 2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
        <div className="p-3 flex flex-col flex-1">
          <p className="font-bold text-lg text-[#002f34]">₹ {price}</p>
          <p className="text-gray-700 text-sm font-medium line-clamp-2 mt-1 flex-1">{product.title}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {product.location}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(product.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
          </div>
          <div className="mt-1">
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{product.category}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
