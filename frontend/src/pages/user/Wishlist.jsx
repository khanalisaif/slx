import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { authAPI } from '../../utils/api'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import ProductCard from '../../components/common/ProductCard'
import Loader from '../../components/common/Loader'

export default function Wishlist() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await authAPI.getWishlist()
        setProducts(data)
      } catch {
      } finally {
        setLoading(false)
      }
    }
    fetchWishlist()
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-[1440px] mx-auto px-4 sm:px-8 py-6 w-full">
        <h1 className="text-2xl font-black text-[#002f34] mb-2">My Wishlist</h1>
        <p className="text-gray-500 mb-6 text-sm">Products you have saved for later.</p>

        {loading ? (
          <Loader text="Loading your favorites..." />
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border shadow-sm">
            <div className="text-6xl mb-4">❤️</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-500 mb-6">Explore the marketplace and save your favorite items here.</p>
            <Link to="/" className="btn-primary inline-block">Explore Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {products.map(p => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
