import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const socketUrl = import.meta.env.PROD ? window.location.origin : 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
      setIsConnected(false);
    });

    newSocket.on('user:online', ({ oderId, name }) => {
      setOnlineUsers(prev => new Set([...prev, oderId]));
    });

    newSocket.on('user:offline', ({ oderId }) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(oderId);
        return newSet;
      });
    });

    newSocket.on('typing:start', ({ oderId, name }) => {
      setTypingUsers(prev => ({ ...prev, [oderId]: name }));
    });

    newSocket.on('typing:stop', ({ oderId }) => {
      setTypingUsers(prev => {
        const newState = { ...prev };
        delete newState[oderId];
        return newState;
      });
    });

    newSocket.on('group:typing:start', ({ oderId, name }) => {
      setTypingUsers(prev => ({ ...prev, [oderId]: name }));
    });

    newSocket.on('group:typing:stop', ({ oderId }) => {
      setTypingUsers(prev => {
        const newState = { ...prev };
        delete newState[oderId];
        return newState;
      });
    });

    newSocket.on('message:notification', ({ conversationId, message, sender }) => {
      setUnreadCount(prev => prev + 1);
      toast((t) => (
        <div className="flex items-center gap-3 animate-slide-down">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg">
            {sender.avatar?.url ? (
              <img src={sender.avatar.url} alt="" className="w-full h-full rounded-full object-cover" />
            ) : sender.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-slate-900">{sender.name}</p>
            <p className="text-xs text-slate-600 truncate max-w-[200px]">{message.content}</p>
          </div>
        </div>
      ), { 
        duration: 4000,
        style: {
          borderRadius: '1rem',
          padding: '0.75rem',
        }
      });
    });

    newSocket.on('group:message:notification', ({ groupId, message, sender, groupName }) => {
      setUnreadCount(prev => prev + 1);
      toast((t) => (
        <div className="flex items-center gap-3 animate-slide-down">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg">
            {sender.avatar?.url ? (
              <img src={sender.avatar.url} alt="" className="w-full h-full rounded-full object-cover" />
            ) : sender.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-slate-900">{sender.name}</p>
            <p className="text-xs text-slate-500">{groupName}</p>
            <p className="text-xs text-slate-600 truncate max-w-[200px]">{message.content}</p>
          </div>
        </div>
      ), { 
        duration: 4000,
        style: {
          borderRadius: '1rem',
          padding: '0.75rem',
        }
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [isAuthenticated, user]);

  const joinConversation = useCallback((conversationId) => {
    if (socket?.connected) {
      socket.emit('conversation:join', conversationId);
    }
  }, [socket]);

  const leaveConversation = useCallback((conversationId) => {
    if (socket?.connected) {
      socket.emit('conversation:leave', conversationId);
    }
  }, [socket]);

  const joinGroup = useCallback((groupId) => {
    if (socket?.connected) {
      socket.emit('group:join', groupId);
    }
  }, [socket]);

  const leaveGroup = useCallback((groupId) => {
    if (socket?.connected) {
      socket.emit('group:leave', groupId);
    }
  }, [socket]);

  const sendMessage = useCallback((conversationId, content, type = 'text', media = null, replyTo = null) => {
    if (socket?.connected) {
      socket.emit('message:send', { conversationId, content, type, media, replyTo });
    }
  }, [socket]);

  const sendGroupMessage = useCallback((groupId, content, type = 'text', media = null, replyTo = null) => {
    if (socket?.connected) {
      socket.emit('group:message:send', { groupId, content, type, media, replyTo });
    }
  }, [socket]);

  const markAsRead = useCallback((conversationId) => {
    if (socket?.connected) {
      socket.emit('message:read', conversationId);
    }
  }, [socket]);

  const markGroupAsRead = useCallback((groupId) => {
    if (socket?.connected) {
      socket.emit('group:read', groupId);
    }
  }, [socket]);

  const startTyping = useCallback((conversationId) => {
    if (socket?.connected) {
      socket.emit('typing:start', conversationId);
    }
  }, [socket]);

  const stopTyping = useCallback((conversationId) => {
    if (socket?.connected) {
      socket.emit('typing:stop', conversationId);
    }
  }, [socket]);

  const startGroupTyping = useCallback((groupId) => {
    if (socket?.connected) {
      socket.emit('group:typing:start', groupId);
    }
  }, [socket]);

  const stopGroupTyping = useCallback((groupId) => {
    if (socket?.connected) {
      socket.emit('group:typing:stop', groupId);
    }
  }, [socket]);

  const checkUserStatus = useCallback((oderId) => {
    if (socket?.connected) {
      socket.emit('user:status', oderId);
    }
  }, [socket]);

  const isUserOnline = useCallback((oderId) => {
    return onlineUsers.has(oderId);
  }, [onlineUsers]);

  const value = {
    socket,
    isConnected,
    onlineUsers,
    typingUsers,
    unreadCount,
    setUnreadCount,
    joinConversation,
    leaveConversation,
    joinGroup,
    leaveGroup,
    sendMessage,
    sendGroupMessage,
    markAsRead,
    markGroupAsRead,
    startTyping,
    stopTyping,
    startGroupTyping,
    stopGroupTyping,
    checkUserStatus,
    isUserOnline,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};