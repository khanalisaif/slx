const Loader = ({ size = 'md', text = '' }) => {
  const sizes = { sm: 'w-5 h-5', md: 'w-10 h-10', lg: 'w-16 h-16' }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className={`${sizes[size]} border-4 border-slx-light border-t-slx-dark rounded-full animate-spin`} />
      {text && <p className="text-slx-gray text-sm">{text}</p>}
    </div>
  )
}

export default Loader
