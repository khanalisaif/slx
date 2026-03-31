import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext(null)

export const SocketProvider = ({ children }) => {
  const { user } = useAuth()
  const socketRef = useRef(null)
  const [onlineUsers, setOnlineUsers] = useState([])

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
      return
    }

    const backendUrl = import.meta.env.VITE_BACKEND_URL || (import.meta.env.PROD ? 'https://slx-4r3i.onrender.com' : 'http://localhost:5000')
    socketRef.current = io(backendUrl, { 
      withCredentials: true,
      transports: ['websocket', 'polling'] 
    })
    const socket = socketRef.current

    socket.emit('user-online', user._id)

    socket.on('online-users', (users) => setOnlineUsers(users))

    return () => {
      socket.disconnect()
    }
  }, [user?._id])

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
