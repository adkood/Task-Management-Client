// types/index.ts
export interface User {
  id: string;
  name: string;
  username: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'To Do' | 'In Progress' | 'Review' | 'Completed';
  creatorId: string;
  assignedToId: string;
  creator: User;
  assignedTo: User;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'TASK_ASSIGNED' | 'TASK_UPDATED';
  payload: {
    taskId: string;
    title: string;
    assignedBy?: string;
  };
  isRead: boolean;
  createdAt: string;
}

export interface DashboardData {
  assignedTasks: Task[];
  createdTasks: Task[];
  overdueTasks: Task[];
  summary: {
    assignedCount: number;
    createdCount: number;
    overdueCount: number;
  };
}

export interface AuditLog {
  id: string;
  taskId: string;
  action: string; 
  oldValue?: string;
  newValue?: string;
  performedBy: {
    id: string;
    name: string;
  };
  createdAt: string;
}
