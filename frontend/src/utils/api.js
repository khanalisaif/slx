import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://slx-4r3i.onrender.com/api' : '/api'),
  withCredentials: true,
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('slxUser')
      window.dispatchEvent(new Event('unauthorized'))
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  adminLogin: (data) => API.post('/auth/admin-login', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
  getWishlist: () => API.get('/auth/wishlist'),
  toggleWishlist: (id) => API.post(`/auth/wishlist/${id}`),
}

export const productAPI = {
  getAll: (params) => API.get('/products', { params }),
  getById: (id) => API.get(`/products/${id}`),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
  markSold: (id) => API.patch(`/products/${id}/sold`),
  getMyProducts: (params) => API.get('/products/seller/my-products', { params }),
}

export const adminAPI = {
  getDashboard: () => API.get('/admin/dashboard'),
  getAllProducts: (params) => API.get('/admin/products', { params }),
  approveProduct: (id) => API.patch(`/admin/products/${id}/approve`),
  rejectProduct: (id, data) => API.patch(`/admin/products/${id}/reject`, data),
  toggleFeatured: (id) => API.patch(`/admin/products/${id}/featured`),
  deleteProduct: (id) => API.delete(`/admin/products/${id}`),
  getAllUsers: (params) => API.get('/admin/users', { params }),
  toggleBlockUser: (id) => API.patch(`/admin/users/${id}/block`),
  changeUserRole: (id, data) => API.patch(`/admin/users/${id}/role`, data),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
}

export const messageAPI = {
  send: (data) => API.post('/messages', data),
  getConversation: (userId, productId) =>
    API.get(`/messages/${userId}${productId ? `/${productId}` : ''}`),
  getMyConversations: () => API.get('/messages/conversations'),
  getUnreadCount: () => API.get('/messages/unread-count'),
}

export default API
