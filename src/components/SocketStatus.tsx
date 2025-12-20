// components/SocketStatus.tsx
'use client';

import { useSocketContext } from '@/context/SocketContext';
import { Wifi, WifiOff } from 'lucide-react';

export default function SocketStatus() {
  const { isConnected, socketId } = useSocketContext();

  if (process.env.NODE_ENV === 'production') return null;

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg text-sm ${
        isConnected 
          ? 'bg-green-100 text-green-800 border border-green-200' 
          : 'bg-red-100 text-red-800 border border-red-200'
      }`}>
        {isConnected ? (
          <>
            <Wifi className="w-4 h-4" />
            <span>Connected</span>
            <span className="text-xs opacity-75">({socketId?.slice(0, 8)}...)</span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4" />
            <span>Disconnected</span>
          </>
        )}
      </div>
    </div>
  );
}