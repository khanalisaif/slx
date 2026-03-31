import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { productAPI } from '../utils/api'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'
import ProductCard from '../components/common/ProductCard'
import Loader from '../components/common/Loader'

const CATEGORIES = ['All', 'Electronics', 'Mobiles', 'Cars', 'Bikes', 'Furniture', 'Fashion', 'Books', 'Sports', 'Home Appliances', 'Other']

const HERO_BANNERS = [
  { bg: 'from-[#002f34] to-[#004f57]', title: "Find What You Need", sub: 'Millions of ads, always near you' },
  { bg: 'from-purple-900 to-purple-700', title: 'Find Great Deals Nearby', sub: 'New & used items at best prices' },
  { bg: 'from-blue-900 to-blue-700', title: 'Buy Instantly', sub: 'Safe, fast and easy transactions' },
]

const POPULAR_LOCATIONS = [
  'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Surat', 'Pune', 
  'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Patna', 
  'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik', 'Faridabad', 'Meerut', 'Rajkot', 'Varanasi',
  'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai', 'Allahabad', 'Howrah', 'Ranchi', 
  'Gwalior', 'Jabalpur', 'Coimbatore', 'Vijayawada', 'Jodhpur', 'Madurai', 'Raipur', 'Kota', 'Guwahati', 
  'Chandigarh', 'Gurgaon', 'Noida', 'Kochi', 'Dehradun', 'Udaipur'
]

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [bannerIdx, setBannerIdx] = useState(0)

  const category = searchParams.get('category') || 'All'
  const search = searchParams.get('search') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const location = searchParams.get('location') || ''

  const [searchInput, setSearchInput] = useState(search)
  const [locationInput, setLocationInput] = useState(location)
  const [priceRange, setPriceRange] = useState({ min: minPrice, max: maxPrice })
  const [showFilters, setShowFilters] = useState(false)
  const [showLocSuggest, setShowLocSuggest] = useState(false)
  const [searchSuggestions, setSearchSuggestions] = useState([])
  const [showSearchSuggest, setShowSearchSuggest] = useState(false)
  const searchDebounceRef = useRef(null)
  const searchBarRef = useRef(null)

  const filteredLocations = POPULAR_LOCATIONS.filter(loc => 
    loc.toLowerCase().includes(locationInput.toLowerCase())
  ).slice(0, 5)

  const handleLocationChange = (e) => {
    const val = e.target.value
    setLocationInput(val)
    setShowLocSuggest(val.length >= 3)
  }

  const selectLocation = (loc) => {
    setLocationInput(loc)
    setShowLocSuggest(false)
  }

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (category && category !== 'All') params.category = category
      if (search) params.search = search
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice
      if (location) params.location = location
      const { data } = await productAPI.getAll(params)
      setProducts(data.products)
      setTotal(data.total)
      setPages(data.pages)
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [category, search, page, minPrice, maxPrice, location])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  useEffect(() => {
    if (searchInput.length < 3) { setSearchSuggestions([]); setShowSearchSuggest(false); return }
    clearTimeout(searchDebounceRef.current)
    searchDebounceRef.current = setTimeout(async () => {
      try {
        const { data } = await productAPI.getAll({ search: searchInput, limit: 6, page: 1 })
        setSearchSuggestions(data.products || [])
        setShowSearchSuggest(true)
      } catch { setSearchSuggestions([]) }
    }, 300)
    return () => clearTimeout(searchDebounceRef.current)
  }, [searchInput])

  useEffect(() => {
    const handler = (e) => { if (searchBarRef.current && !searchBarRef.current.contains(e.target)) setShowSearchSuggest(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    const t = setInterval(() => setBannerIdx(i => (i + 1) % HERO_BANNERS.length), 4000)
    return () => clearInterval(t)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const p = new URLSearchParams(searchParams)
    if (searchInput) p.set('search', searchInput); else p.delete('search')
    if (locationInput) p.set('location', locationInput); else p.delete('location')
    p.set('page', '1')
    setSearchParams(p)
  }

  const handleCategory = (cat) => {
    const p = new URLSearchParams(searchParams)
    if (cat === 'All') p.delete('category'); else p.set('category', cat)
    p.set('page', '1')
    setSearchParams(p)
  }

  const applyFilters = () => {
    const p = new URLSearchParams(searchParams)
    if (priceRange.min) p.set('minPrice', priceRange.min); else p.delete('minPrice')
    if (priceRange.max) p.set('maxPrice', priceRange.max); else p.delete('maxPrice')
    p.set('page', '1')
    setSearchParams(p)
    setShowFilters(false)
  }

  const clearFilters = () => {
    setSearchParams({})
    setSearchInput('')
    setLocationInput('')
    setPriceRange({ min: '', max: '' })
  }

  const setPage = (p) => {
    const sp = new URLSearchParams(searchParams)
    sp.set('page', p)
    setSearchParams(sp)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const banner = HERO_BANNERS[bannerIdx]

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className={`bg-gradient-to-r ${banner.bg} transition-all duration-1000`}>
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-16">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-2">{banner.title}</h1>
            <p className="text-[#23e5db] text-lg sm:text-xl font-medium">{banner.sub}</p>
          </div>

          <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-2 bg-white rounded-xl p-2 shadow-2xl">
              
              <div className="flex-1 flex items-center gap-2 px-3 relative" ref={searchBarRef}>
                <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search for products..."
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  onFocus={() => { if (searchSuggestions.length > 0) setShowSearchSuggest(true) }}
                  className="flex-1 py-2 outline-none text-gray-700 text-sm"
                />
                
                {showSearchSuggest && searchSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-3 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 overflow-hidden">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 pt-3 pb-1">Suggestions</p>
                    {searchSuggestions.map(p => (
                      <div key={p._id}
                        onMouseDown={() => {
                          setSearchInput(p.title)
                          setShowSearchSuggest(false)
                          const sp = new URLSearchParams(searchParams)
                          sp.set('search', p.title)
                          sp.set('page', '1')
                          setSearchParams(sp)
                        }}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors">
                        <img
                          src={p.images?.[0] || 'https://placehold.co/40x40'}
                          onError={e => { e.target.src = 'https://placehold.co/40x40' }}
                          className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-gray-100"
                          alt=""
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{p.title}</p>
                          <p className="text-xs text-gray-400">{p.category} · ₹{Number(p.price).toLocaleString('en-IN')}</p>
                        </div>
                        <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="hidden sm:flex items-center border-l pl-3 gap-2 relative">
                <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Location"
                  value={locationInput}
                  onChange={handleLocationChange}
                  onFocus={() => { if (locationInput.length >= 3) setShowLocSuggest(true) }}
                  onBlur={() => setTimeout(() => setShowLocSuggest(false), 200)}
                  className="w-32 py-2 outline-none text-gray-700 text-sm"
                />
                {showLocSuggest && filteredLocations.length > 0 && (
                  <div className="absolute top-12 left-0 w-48 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden">
                    {filteredLocations.map((loc, i) => (
                      <div key={i} onClick={() => selectLocation(loc)} className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-700">
                        <span className="flex items-center gap-2">
                          <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                          {loc}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button type="submit" className="bg-[#23e5db] text-[#002f34] px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-[#00bfb3] transition-colors">
                Search
              </button>
            </div>
          </form>

          <div className="flex justify-center gap-2 mt-6">
            {HERO_BANNERS.map((_, i) => (
              <button key={i} onClick={() => setBannerIdx(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === bannerIdx ? 'bg-[#23e5db] w-6' : 'bg-white/40'}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border-b sticky top-16 z-30 shadow-sm">
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8">
          <div className="flex gap-1 overflow-x-auto py-3 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategory(cat)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap
                  ${category === cat || (cat === 'All' && !searchParams.get('category'))
                    ? 'bg-[#002f34] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1440px] mx-auto px-4 sm:px-8 py-6 w-full">
        
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <p className="text-gray-600 text-sm">
              {loading ? 'Loading...' : `${total} results${search ? ` for "${search}"` : ''}${category !== 'All' ? ` in ${category}` : ''}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(search || category !== 'All' || minPrice || maxPrice || location) && (
              <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                Clear all
              </button>
            )}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:border-[#002f34] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707l-6.414 6.414A1 1 0 0014 13.828V19a1 1 0 01-.553.894l-4 2A1 1 0 018 21v-7.172a1 1 0 00-.293-.707L1.293 6.707A1 1 0 011 6V4z" /></svg>
              Filters
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-white border rounded-xl p-4 mb-4 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-3">Price Range</h3>
            <div className="flex gap-3 items-center flex-wrap">
              <input
                type="number"
                placeholder="Min price"
                value={priceRange.min}
                onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
                className="input-field w-36"
              />
              <span className="text-gray-400">to</span>
              <input
                type="number"
                placeholder="Max price"
                value={priceRange.max}
                onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
                className="input-field w-36"
              />
              <button onClick={applyFilters} className="btn-primary text-sm">Apply</button>
            </div>
          </div>
        )}

        {loading ? (
          <Loader text="Finding great deals..." />
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
            <p className="text-gray-400 mb-4">Try different keywords or browse categories</p>
            <button onClick={clearFilters} className="btn-primary">Browse All</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>

            {pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors"
                >
                  ← Prev
                </button>
                {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                  const p = i + 1
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors
                        ${page === p ? 'bg-[#002f34] text-white' : 'border hover:bg-gray-50'}`}
                    >
                      {p}
                    </button>
                  )
                })}
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === pages}
                  className="px-4 py-2 border rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
