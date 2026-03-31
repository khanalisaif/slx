import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { messageAPI } from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import Navbar from '../../components/common/Navbar'

export default function Messages() {
  const { userId } = useParams()
  const { user } = useAuth()
  const { socket } = useSocket()
  const [conversations, setConversations] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingConvs, setLoadingConvs] = useState(true)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await messageAPI.getMyConversations()
      setConversations(data)
      if (userId && !activeConv) {
        const found = data.find(c => {
          const other = c.sender._id === user._id ? c.receiver : c.sender
          return other._id === userId
        })
        if (found) setActiveConv(found)
      }
    } catch {}
    finally { setLoadingConvs(false) }
  }, [userId, user._id])

  useEffect(() => { loadConversations() }, [loadConversations])

  useEffect(() => {
    if (!activeConv) return
    const other = activeConv.sender?._id === user._id ? activeConv.receiver : activeConv.sender
    const fetchMessages = async () => {
      try {
        const { data } = await messageAPI.getConversation(other._id, activeConv.product?._id)
        setMessages(data)
        setTimeout(scrollToBottom, 100)
      } catch {}
    }
    fetchMessages()
  }, [activeConv, user._id])

  useEffect(() => { scrollToBottom() }, [messages])

  useEffect(() => {
    if (!socket) return
    const handler = (msg) => {

      if (activeConv && msg.conversationId === activeConv.conversationId) {
        setMessages(prev => {
          if (prev.some(m => m._id === msg._id)) return prev
          return [...prev, msg]
        })
      }
      loadConversations()
    }
    socket.on('receive-message', handler)
    return () => socket.off('receive-message', handler)
  }, [socket, activeConv, loadConversations])

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!text.trim() || !activeConv) return
    const other = activeConv.sender?._id === user._id ? activeConv.receiver : activeConv.sender
    setSending(true)
    try {
      const { data } = await messageAPI.send({
        receiverId: other._id,
        text,
        productId: activeConv.product?._id
      })
      setMessages(prev => [...prev, data])
      setText('')
      loadConversations()
    } catch {
      toast.error('Failed to send')
    } finally {
      setSending(false)
    }
  }

  const getOtherUser = (conv) => conv.sender?._id === user._id ? conv.receiver : conv.sender

  const formatTime = (date) => {
    const d = new Date(date)
    const now = new Date()
    const diff = now - d
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }

  const activeOther = activeConv ? getOtherUser(activeConv) : null

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-0 sm:px-4 py-0 sm:py-6">
        <div className="flex h-[calc(100vh-64px)] sm:h-[calc(100vh-128px)] bg-white sm:rounded-2xl sm:shadow-lg overflow-hidden">

          <div className={`${activeConv ? 'hidden sm:flex' : 'flex'} flex-col w-full sm:w-80 border-r bg-gray-50`}>
            <div className="p-4 border-b bg-white">
              <h2 className="font-bold text-[#002f34] text-lg">Messages</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingConvs ? (
                <div className="flex items-center justify-center h-32">
                  <div className="w-8 h-8 border-4 border-gray-200 border-t-[#23e5db] rounded-full animate-spin" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <div className="text-4xl mb-2">💬</div>
                  <p className="text-gray-500 text-sm">No conversations yet</p>
                  <p className="text-gray-400 text-xs mt-1">Contact sellers from product pages</p>
                </div>
              ) : (
                conversations.map(conv => {
                  const other = getOtherUser(conv)
                  const isActive = activeConv?.conversationId === conv.conversationId
                  const avatar = other?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(other?.name || 'U')}&background=23e5db&color=002f34`
                  return (
                    <button
                      key={conv._id}
                      onClick={() => setActiveConv(conv)}
                      className={`w-full flex items-center gap-3 p-4 hover:bg-white transition-colors text-left border-b ${isActive ? 'bg-white border-l-4 border-l-[#23e5db]' : ''}`}
                    >
                      <img src={avatar} alt={other?.name} className="w-11 h-11 rounded-full object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="font-semibold text-gray-800 text-sm truncate">{other?.name}</p>
                          <span className="text-xs text-gray-400 flex-shrink-0">{formatTime(conv.createdAt)}</span>
                        </div>
                        {conv.product && (
                          <p className="text-xs text-[#23e5db] truncate">{conv.product.title}</p>
                        )}
                        <p className="text-xs text-gray-500 truncate">{conv.text}</p>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div className={`${!activeConv ? 'hidden sm:flex' : 'flex'} flex-1 flex-col`}>
            {!activeConv ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">💬</div>
                  <h3 className="text-xl font-semibold text-gray-700">Select a conversation</h3>
                  <p className="text-gray-400 mt-1">Choose from your conversations on the left</p>
                </div>
              </div>
            ) : (
              <>
                
                <div className="flex items-center gap-3 p-4 border-b bg-white">
                  <button onClick={() => setActiveConv(null)} className="sm:hidden text-gray-500 mr-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <img
                    src={activeOther?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(activeOther?.name || 'U')}&background=23e5db&color=002f34`}
                    alt={activeOther?.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <p className="font-bold text-gray-800">{activeOther?.name}</p>
                    {activeConv?.product && (
                      <Link to={`/products/${activeConv.product._id}`} className="text-xs text-[#23e5db] hover:underline">
                        Re: {activeConv.product.title}
                      </Link>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                  {messages.map((msg) => {
                    const isMine = msg.sender?._id === user._id || msg.sender === user._id
                    return (
                      <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${isMine ? 'bg-[#002f34] text-white rounded-br-sm' : 'bg-white text-gray-800 rounded-bl-sm shadow-sm border'}`}>
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                          <p className={`text-xs mt-1 ${isMine ? 'text-gray-300' : 'text-gray-400'}`}>
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={sendMessage} className="p-4 border-t bg-white flex gap-2">
                  <input
                    type="text"
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#23e5db] focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={!text.trim() || sending}
                    className="w-10 h-10 bg-[#002f34] text-white rounded-full flex items-center justify-center hover:bg-[#001f23] transition-colors disabled:opacity-40"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
