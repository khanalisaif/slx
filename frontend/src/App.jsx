import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'

import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Profile from './pages/user/Profile'
import Messages from './pages/user/Messages'
import Wishlist from './pages/user/Wishlist'
import SellerDashboard from './pages/seller/SellerDashboard'
import AddProduct from './pages/seller/AddProduct'
import EditProduct from './pages/seller/EditProduct'
import AdminRoute from './pages/Admin'
import AdminDashboard from './pages/admin/Dashboard'
import AdminProducts from './pages/admin/Products'
import AdminUsers from './pages/admin/Users'
import AdminLayout from './pages/admin/AdminLayout'

const ProtectedRoute = ({ children, role }) => {
  const { user, isLoggedIn } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (role === 'seller' && user?.role !== 'seller' && user?.role !== 'admin')
    return <Navigate to="/" replace />
  if (role === 'admin' && user?.role !== 'admin')
    return <Navigate to="/" replace />
  return children
}

const AppRoutes = () => {
  const { user } = useAuth()
  return (
    <Routes>
      
      <Route path="/" element={<Home />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

      <Route path="/Admin" element={<AdminRoute />} />

      <Route path="/admin" element={
        <ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="users" element={<AdminUsers />} />
      </Route>

      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
      <Route path="/messages/:userId" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
      <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />

      <Route path="/seller/dashboard" element={
        <ProtectedRoute role="seller"><SellerDashboard /></ProtectedRoute>
      } />
      <Route path="/seller/add-product" element={
        <ProtectedRoute role="seller"><AddProduct /></ProtectedRoute>
      } />
      <Route path="/sell" element={
        <ProtectedRoute role="seller"><AddProduct /></ProtectedRoute>
      } />
      <Route path="/seller/edit-product/:id" element={
        <ProtectedRoute role="seller"><EditProduct /></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '10px', background: '#333', color: '#fff' },
          }}
        />
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  )
}
