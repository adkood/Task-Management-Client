// hooks/useTaskUpdates.ts
import { useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { Task } from '@/types';

interface UseTaskUpdatesProps {
  mutate: () => void;
  taskId?: string;
}

export const useTaskUpdates = ({ mutate, taskId }: UseTaskUpdatesProps) => {
  const { subscribe, unsubscribe, isConnected } = useSocket();

  useEffect(() => {
    if (!isConnected) return;

    const handleTaskCreated = (task: Task) => {
      console.log('Task created:', task);
      mutate();
    };

    const handleTaskUpdated = (task: Task) => {
      console.log('Task updated:', task);
      mutate();
    };

    const handleTaskDeleted = (data: { taskId: string; deletedBy: string }) => {
      console.log('Task deleted:', data.taskId);
      mutate();
    };

    const handleTaskAssigned = (data: { taskId: string; title: string }) => {
      console.log('Task assigned to you:', data.title);
      
      // Show browser notification if permitted
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('Task Assigned', {
          body: `You've been assigned to: ${data.title}`,
          icon: '/favicon.ico',
        });
      }
      
      mutate();
    };

    // Subscribe to events
    subscribe('task:created', handleTaskCreated);
    subscribe('task:updated', handleTaskUpdated);
    subscribe('task:deleted', handleTaskDeleted);
    subscribe('task:assigned-to-you', handleTaskAssigned);

    // Cleanup
    return () => {
      unsubscribe('task:created', handleTaskCreated);
      unsubscribe('task:updated', handleTaskUpdated);
      unsubscribe('task:deleted', handleTaskDeleted);
      unsubscribe('task:assigned-to-you', handleTaskAssigned);
    };
  }, [isConnected, subscribe, unsubscribe, mutate, taskId]);
};