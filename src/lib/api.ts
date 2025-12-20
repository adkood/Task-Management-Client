import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

// Auth APIs
export const authAPI = {
  login: (data: { username: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: { name: string; username: string; password: string; bio: string }) =>
    api.post('/auth/signup', data),
  logout: () => api.post('/auth/logout'),
};

// User APIs
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data: { name?: string; bio?: string }) =>
    api.put('/users/me', data),
  getAll: () => api.get('/users'),
};

// Task APIs
export const taskAPI = {
  create: (data: any) => api.post('/tasks', data),
  getAll: (params?: any) => api.get('/tasks', { 
    params: {
      ...params,
      page: params?.page || 1,
      limit: params?.limit || 10
    }
  }),
  update: (id: string, data: any) => api.patch(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
  getAssigned: () => api.get('/tasks/me/assigned'),
  getCreated: () => api.get('/tasks/me/created'),
  getOverdue: () => api.get('/tasks/overdue'),
};

// Dashboard API
export const dashboardAPI = {
  getDashboard: () => api.get('/dashboard'),
};

// Notification APIs
export const notificationAPI = {
  getAll: (params?: any) => api.get('/notifications', {
    params: {
      ...params,
      page: params?.page || 1,
      limit: params?.limit || 20
    }
  }),
  getUnreadCount: () => api.get('/notifications/unread'),
  markAsRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
};

// Audit Logs APIs
export const auditAPI = {
  getLogs: (params?: {
    taskId?: string;
    page?: number;
    limit?: number;
  }) =>
    api.get('/audit/logs', {
      params: {
        ...params,
        page: params?.page || 1,
        limit: params?.limit || 10,
      },
    }),
};


export default api;