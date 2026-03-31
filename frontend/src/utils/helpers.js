export const CATEGORIES = [
  "Electronics","Mobiles","Cars","Bikes","Furniture",
  "Fashion","Books","Sports","Home Appliances","Other"
]

export const CONDITIONS = ["New","Like New","Good","Fair","Poor"]

export const formatPrice = (price) => {
  if (!price && price !== 0) return ''
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(date).toLocaleDateString('en-IN')
}

export const CATEGORY_ICONS = {
  Electronics: '📱', Mobiles: '📞', Cars: '🚗', Bikes: '🏍️',
  Furniture: '🛋️', Fashion: '👗', Books: '📚', Sports: '⚽',
  'Home Appliances': '🏠', Other: '📦'
}

export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  sold: 'bg-gray-100 text-gray-800',
}
