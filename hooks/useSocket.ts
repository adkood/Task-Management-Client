// hooks/useSocket.ts - Updated version
import { useEffect, useRef, useState, useCallback } from 'react';

// Types are included in socket.io-client v4, no need for @types
export const useSocket = () => {
  const socketRef = useRef<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [socketId, setSocketId] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    if (socketRef.current?.connected) {
      console.log('Socket already connected');
      return;
    }

    console.log('🔌 Attempting socket connection...');
    console.log('Note: HttpOnly cookies are sent automatically by browser');

    try {
      // Dynamic import to handle Next.js SSR
      const socketIO = await import('socket.io-client');
      
      // In v4, io is the default export
      const io = socketIO.default;
      
      const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
        withCredentials: true,
        autoConnect: true,
        transports: ['websocket', 'polling'], // Add fallback transports
      });

      // Store in window for debugging
      if (typeof window !== 'undefined') {
        (window as any).socket = socket;
      }

      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('✅ Socket connected:', socket.id);
        setIsConnected(true);
        setSocketId(socket.id as any);
        setConnectionError(null);
      });

      socket.on('disconnect', (reason: string) => {
        console.log('❌ Socket disconnected:', reason);
        setIsConnected(false);
        setSocketId(null);
        
        // Attempt to reconnect on certain disconnect reasons
        if (reason === 'transport close' || reason === 'ping timeout') {
          setTimeout(() => {
            if (!socketRef.current?.connected) {
              console.log('🔄 Attempting to reconnect...');
              connect();
            }
          }, 1000);
        } else if (reason === 'io server disconnect') {
          console.log('Server disconnected us - likely authentication issue');
          // Don't auto-reconnect if server rejected
        }
      });

      socket.on('connect_error', (error: Error) => {
        console.error('🔌 Socket connection error:', error.message);
        setConnectionError(error.message);
        
        if (error.message.includes('auth') || error.message.includes('401') || error.message.includes('403')) {
          console.log('🔌 Authentication error - user may not be logged in');
          // This is expected for unauthenticated users
          setIsConnected(false);
        }
      });

      // Listen for task events by default
      socket.on('task:created', (task) => {
        console.log('📦 Socket: task:created received', task);
      });

      socket.on('task:updated', (task) => {
        console.log('📦 Socket: task:updated received', task);
      });

      socket.on('task:deleted', (taskId) => {
        console.log('📦 Socket: task:deleted received', taskId);
      });

    } catch (error: any) {
      console.error('Failed to initialize socket:', error);
      setConnectionError(error.message);
    }
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      console.log('Disconnecting socket...');
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setSocketId(null);
      setConnectionError(null);
    }
  }, []);

  const subscribe = useCallback((event: string, callback: (data: any) => void) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
      console.log(`Subscribed to event: ${event}`);
    }
  }, []);

  const unsubscribe = useCallback((event: string, callback?: (data: any) => void) => {
    if (socketRef.current) {
      if (callback) {
        socketRef.current.off(event, callback);
      } else {
        socketRef.current.off(event);
      }
      console.log(`Unsubscribed from event: ${event}`);
    }
  }, []);

  const emit = useCallback((event: string, data?: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    } else {
      console.warn(`Cannot emit ${event}: Socket not connected`);
    }
  }, []);

  useEffect(() => {
    // Always try to connect on mount
    console.log('Socket hook mounted - attempting connection');
    connect();

    // Cleanup on unmount
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    socket: socketRef.current,
    isConnected,
    socketId,
    connectionError,
    connect,
    disconnect,
    subscribe,
    unsubscribe,
    emit,
  };
};