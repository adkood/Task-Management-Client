// hooks/useNotifications.ts
import { useState, useEffect } from 'react';
import { useSocketContext } from '@/context/SocketContext';
import { notificationAPI } from '@/lib/api';
import { Notification as NotificationType } from '@/types'; // Rename import

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { subscribe, unsubscribe, isConnected } = useSocketContext();

  const loadNotifications = async () => {
    try {
      const response = await notificationAPI.getAll();
      setNotifications(response.data.data?.notifications || []);

      setUnreadCount(response.data.data?.counts?.unread || 0);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationAPI.markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, isRead: true } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!isConnected) return;

    const handleNewNotification = (notification: NotificationType) => {
      console.log('New notification received:', notification);
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
      
      // Show browser notification if permitted
      if ('Notification' in window && window.Notification.permission === 'granted') {
        new window.Notification('Task Manager', {
          body: `New notification: ${notification.type}`,
          icon: '/favicon.ico',
        });
      }
    };

    subscribe('notification:new', handleNewNotification);

    return () => {
      unsubscribe('notification:new', handleNewNotification);
    };
  }, [isConnected, subscribe, unsubscribe]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission();
    }
  }, []);

  return {
    notifications,
    unreadCount,
    loadNotifications,
    markAsRead,
    markAllAsRead,
  };
};