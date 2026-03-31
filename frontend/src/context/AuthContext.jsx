import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('slxUser')) } catch { return null }
  })

  const login = (userData) => {
    localStorage.setItem('slxUser', JSON.stringify(userData))
    setUser(userData)
  }

  const updateUser = (newUserData) => {
    const updated = { ...user, ...newUserData }
    localStorage.setItem('slxUser', JSON.stringify(updated))
    setUser(updated)
  }

  const logout = () => {
    localStorage.removeItem('slxUser')
    localStorage.removeItem('token')
    setUser(null)
  }

  useEffect(() => {
    const handleAuthError = () => logout()
    window.addEventListener('unauthorized', handleAuthError)
    return () => window.removeEventListener('unauthorized', handleAuthError)
  }, [])

  const isAdmin = user?.role === 'admin'
  const isSeller = user?.role === 'seller' || user?.role === 'admin'
  const isLoggedIn = !!user

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, isAdmin, isSeller, isLoggedIn }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
