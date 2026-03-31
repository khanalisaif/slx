import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Footer() {
  const { isLoggedIn } = useAuth()
  return (
    <footer className="bg-[#002f34] text-gray-300 mt-16">
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-[#23e5db] text-[#002f34] font-black text-xl px-3 py-1 rounded-lg">SLX</div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Buy what you need. Find Great Deals nearby.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Popular Categories</h4>
            <ul className="space-y-2 text-sm">
              {['Electronics', 'Mobiles', 'Cars', 'Bikes', 'Furniture', 'Fashion'].map(cat => (
                <li key={cat}>
                  <Link to={`/?category=${cat}`} className="hover:text-[#23e5db] transition-colors">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-[#23e5db] transition-colors">Home</Link></li>
              {!isLoggedIn && (
                <>
                  <li><Link to="/login" className="hover:text-[#23e5db] transition-colors">Login</Link></li>
                  <li><Link to="/register" className="hover:text-[#23e5db] transition-colors">Register</Link></li>
                </>
              )}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-[#23e5db]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                <span>hasansaifkhan0@gmail.com</span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-[#23e5db]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                <span>+91 9335164488</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-gray-500">© {new Date().getFullYear()} SLX. All rights reserved.</p>
          <p className="text-xs text-gray-500">Made with ❤️ in India</p>
        </div>
      </div>
    </footer>
  )
}
