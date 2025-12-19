'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navbar from '@/components/layout/Navbar';
import TaskForm from '@/components/tasks/TaskForm';
import TaskFilters from '@/components/tasks/TaskFilters';
import { taskAPI, userAPI } from '@/lib/api';
import useSWR from 'swr';
import { Task, User } from '@/types';
import { 
  Plus, 
  Loader2, 
  AlertCircle, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Calendar,
  User as UserIcon,
  Flag,
  CheckCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/context/AuthContext'; // Import auth context
// Import only what we need
import { toastSuccess, toastError } from '@/lib/toast';

const fetcher = async (params: any) => {
  try {
    const response = await taskAPI.getAll(params);
    
    if (response.data?.status === 'success') {
      return {
        tasks: response.data.data.tasks || [],
        pagination: response.data.data.pagination || { page: 1, limit: 10, total: 0, pages: 1 }
      };
    }
    return { tasks: [], pagination: { page: 1, limit: 10, total: 0, pages: 1 } };
  } catch (error) {
    console.error("Fetcher error:", error);
    throw error;
  }
};

function TasksContent() {
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    sort: 'ASC' as 'ASC' | 'DESC',
    assignedToMe: false,
    createdByMe: false,
    page: 1,
    limit: 10,
  });
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  const { socket, isConnected, subscribe, unsubscribe } = useSocket();
  const { user } = useAuth(); // Get current user from auth context

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoadingUsers(true);
        const response = await userAPI.getAll();
        setUsers(response.data.data?.users || []);
      } catch (error) {
        console.error('Failed to load users:', error);
        try {
          const profileResponse = await userAPI.getProfile();
          setUsers([profileResponse.data.data?.user]);
        } catch {
          setUsers([]);
        }
      } finally {
        setLoadingUsers(false);
      }
    };

    loadUsers();
  }, []);

  const { data, error, isLoading, mutate } = useSWR(
    ['/tasks', filters],
    () => fetcher(filters),
    {
      refreshInterval: 30000,
      revalidateOnFocus: false,
    }
  );

  useEffect(() => {
    if (!isConnected) return;

    // Only subscribe to events, no toasts for socket events
    const handleTaskCreated = (task: any) => {
      mutate();
    };

    const handleTaskUpdated = (task: any) => {
      mutate();
    };

    const handleTaskDeleted = (data: any) => {
      mutate();
    };

    subscribe('task:created', handleTaskCreated);
    subscribe('task:updated', handleTaskUpdated);
    subscribe('task:deleted', handleTaskDeleted);

    return () => {
      unsubscribe('task:created', handleTaskCreated);
      unsubscribe('task:updated', handleTaskUpdated);
      unsubscribe('task:deleted', handleTaskDeleted);
    };
  }, [isConnected, subscribe, unsubscribe, mutate]);

  const handleCreate = async (taskData: any) => {
    try {
      await taskAPI.create(taskData);
      setShowForm(false);
      toastSuccess('Task created', 'Your task has been created successfully');
      mutate();
    } catch (error: any) {
      console.error('Failed to create task:', error);
      toastError(
        'Failed to create task',
        error.response?.data?.message || 'Please try again'
      );
    }
  };

  const handleUpdate = async (id: string, taskData: any) => {
    try {
      await taskAPI.update(id, taskData);
      setEditingTask(null);
      setShowForm(false);
      toastSuccess('Task updated', 'Task has been updated successfully');
      mutate();
    } catch (error: any) {
      console.error('Failed to update task:', error);
      toastError(
        'Failed to update task',
        error.response?.data?.message || 'Please try again'
      );
    }
  };

  const handleDelete = async (id: string, taskTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete "${taskTitle}"?`)) return;

    try {
      await taskAPI.delete(id);
      toastSuccess('Task deleted', `"${taskTitle}" has been removed`);
      mutate();
    } catch (error: any) {
      console.error('Failed to delete task:', error);
      toastError(
        'Failed to delete task',
        error.response?.data?.message || 'Please try again'
      );
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleLimitChange = (limit: number) => {
    setFilters(prev => ({ ...prev, limit, page: 1 }));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Review': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return <CheckCircle className="w-4 h-4" />;
      case 'In Progress': return <Clock className="w-4 h-4" />;
      case 'Review': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  // Check if current user is the creator of the task
  const canDeleteTask = (task: Task) => {
    if (!user) return false;
    return task.creatorId === user.id;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <AlertCircle className="w-6 h-6 text-red-500 mr-3" />
          <div>
            <p className="text-red-700 font-medium">Failed to load tasks</p>
            <p className="text-red-600 text-sm mt-1">Please check your connection and try again</p>
          </div>
        </div>
        <button
          onClick={() => mutate()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
        >
          Try again
        </button>
      </div>
    );
  }

  const tasks: Task[] = data?.tasks || [];
  const pagination = data?.pagination || { page: 1, limit: 10, total: 0, pages: 1 };

  // Calculate pagination range
  const getPaginationRange = () => {
    const delta = 2;
    const range: number[] = [];
    const rangeWithDots: (string | number)[] = [];
    let l: number;

    for (let i = 1; i <= pagination.pages; i++) {
      if (i === 1 || i === pagination.pages || (i >= pagination.page - delta && i <= pagination.page + delta)) {
        range.push(i);
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    });

    return rangeWithDots;
  };

  // Pagination handlers
  const handleFirstPage = () => pagination.page > 1 && handlePageChange(1);
  const handleLastPage = () => pagination.page < pagination.pages && handlePageChange(pagination.pages);
  const handleNextPage = () => pagination.page < pagination.pages && handlePageChange(pagination.page + 1);
  const handlePrevPage = () => pagination.page > 1 && handlePageChange(pagination.page - 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
          <p className="text-gray-600 mt-2">Track, assign, and manage your team's tasks</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              setShowForm(true);
              setEditingTask(null);
            }}
            className="inline-flex items-center px-5 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Task
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow border p-5">
        <div className="flex items-center mb-5">
          <Filter className="w-5 h-5 text-gray-500 mr-2" />
          <h3 className="font-semibold text-gray-900">Filters & Sorting</h3>
        </div>
        <TaskFilters filters={filters} onFilterChange={setFilters} />
        
        {/* Pagination Size Selector */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Items per page
                </label>
                <select
                  value={filters.limit}
                  onChange={(e) => handleLimitChange(Number(e.target.value))}
                  className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                >
                  <option value="5">5 per page</option>
                  <option value="10">10 per page</option>
                  <option value="20">20 per page</option>
                  <option value="50">50 per page</option>
                </select>
              </div>
              <div className="text-sm text-gray-600">
                Showing <span className="font-semibold">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                <span className="font-semibold">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
                <span className="font-semibold">{pagination.total}</span> tasks
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Form */}
      {(showForm || editingTask) && (
        <div className="bg-white rounded-xl shadow-lg border p-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingTask(null);
              }}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          {loadingUsers ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mr-3" />
              <span className="text-gray-600">Loading users...</span>
            </div>
          ) : (
            <TaskForm
              task={editingTask || undefined}
              onSubmit={async (data) => {
                if (editingTask) {
                  await handleUpdate(editingTask.id, data);
                } else {
                  await handleCreate(data);
                }
              }}
              onCancel={() => {
                setShowForm(false);
                setEditingTask(null);
              }}
              users={users}
            />
          )}
        </div>
      )}

      {/* Tasks List */}
      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Tasks
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {tasks.length === 0 ? 'No tasks found' : `${tasks.length} task${tasks.length !== 1 ? 's' : ''} on this page`}
              </p>
            </div>
            {pagination.pages > 1 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 font-medium">
                  Page {pagination.page} of {pagination.pages}
                </span>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-6">
          {tasks.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Flag className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No tasks yet</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {Object.values(filters).some(v => v && typeof v !== 'boolean' && v !== 'ASC')
                  ? 'No tasks match your current filters. Try adjusting your search criteria.'
                  : 'Get started by creating your first task!'}
              </p>
              {!showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Your First Task
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div 
                  key={task.id} 
                  className="group bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg mb-1">
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-gray-600 text-sm line-clamp-2">
                              {task.description}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(task.priority)}`}>
                            <Flag className="w-3 h-3 mr-1" />
                            {task.priority}
                          </span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
                            {getStatusIcon(task.status)}
                            <span className="ml-1">{task.status}</span>
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                          <div>
                            <span className="font-medium">Due:</span>
                            <span className={`ml-2 ${new Date(task.dueDate) < new Date() && task.status !== 'Completed' ? 'text-red-600 font-medium' : ''}`}>
                              {new Date(task.dueDate).toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-600">
                          <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
                          <div>
                            <span className="font-medium">Assigned to:</span>
                            <span className="ml-2">{task.assignedTo?.name || 'Unassigned'}</span>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-600">
                          <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
                          <div>
                            <span className="font-medium">Created by:</span>
                            <span className="ml-2">{task.creator?.name}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(task)}
                        className="px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg text-sm font-medium transition-colors border border-blue-200 hover:border-blue-300"
                        title="Edit task"
                      >
                        Edit
                      </button>
                      {canDeleteTask(task) && (
                        <button
                          onClick={() => handleDelete(task.id, task.title)}
                          className="px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors border border-red-200 hover:border-red-300"
                          title="Delete task"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {pagination.pages > 1 && (
          <div className="px-6 py-5 border-t bg-gray-50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Showing <span className="font-semibold">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                <span className="font-semibold">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
                <span className="font-semibold">{pagination.total}</span> results
              </div>
              
              <div className="flex items-center space-x-2">
                {/* First Page */}
                <button
                  onClick={handleFirstPage}
                  disabled={pagination.page === 1}
                  className={`p-2.5 rounded-lg border transition-all ${
                    pagination.page === 1
                      ? 'text-gray-400 border-gray-300 bg-gray-100 cursor-not-allowed'
                      : 'text-gray-700 border-gray-300 hover:bg-white hover:shadow-sm hover:border-gray-400'
                  }`}
                  title="First page"
                >
                  <ChevronsLeft className="w-5 h-5" />
                </button>
                
                {/* Previous Page */}
                <button
                  onClick={handlePrevPage}
                  disabled={pagination.page === 1}
                  className={`p-2.5 rounded-lg border transition-all ${
                    pagination.page === 1
                      ? 'text-gray-400 border-gray-300 bg-gray-100 cursor-not-allowed'
                      : 'text-gray-700 border-gray-300 hover:bg-white hover:shadow-sm hover:border-gray-400'
                  }`}
                  title="Previous page"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                {/* Page Numbers */}
                <div className="flex items-center space-x-1">
                  {getPaginationRange().map((pageNum, index) => (
                    pageNum === '...' ? (
                      <span key={`dots-${index}`} className="px-3 text-gray-400">
                        ...
                      </span>
                    ) : (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(Number(pageNum))}
                        className={`w-10 h-10 rounded-lg text-sm font-medium transition-all border ${
                          pagination.page === pageNum
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  ))}
                </div>
                
                {/* Next Page */}
                <button
                  onClick={handleNextPage}
                  disabled={pagination.page === pagination.pages}
                  className={`p-2.5 rounded-lg border transition-all ${
                    pagination.page === pagination.pages
                      ? 'text-gray-400 border-gray-300 bg-gray-100 cursor-not-allowed'
                      : 'text-gray-700 border-gray-300 hover:bg-white hover:shadow-sm hover:border-gray-400'
                  }`}
                  title="Next page"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                
                {/* Last Page */}
                <button
                  onClick={handleLastPage}
                  disabled={pagination.page === pagination.pages}
                  className={`p-2.5 rounded-lg border transition-all ${
                    pagination.page === pagination.pages
                      ? 'text-gray-400 border-gray-300 bg-gray-100 cursor-not-allowed'
                      : 'text-gray-700 border-gray-300 hover:bg-white hover:shadow-sm hover:border-gray-400'
                  }`}
                  title="Last page"
                >
                  <ChevronsRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TasksPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <TasksContent />
        </div>
      </div>
    </ProtectedRoute>
  );
}

// 'use client';

// import { useEffect, useState } from 'react';
// import ProtectedRoute from '@/components/auth/ProtectedRoute';
// import Navbar from '@/components/layout/Navbar';
// import TaskList from '@/components/tasks/TaskList';
// import TaskForm from '@/components/tasks/TaskForm';
// import TaskFilters from '@/components/tasks/TaskFilters';
// import { taskAPI, userAPI } from '@/lib/api';
// import useSWR from 'swr';
// import { Task, User } from '@/types';
// import { 
//   Plus, 
//   Loader2, 
//   AlertCircle, 
//   Filter, 
//   ChevronLeft, 
//   ChevronRight,
//   ChevronsLeft,
//   ChevronsRight,
//   Calendar,
//   User as UserIcon,
//   Flag,
//   CheckCircle,
//   Clock,
//   AlertTriangle
// } from 'lucide-react';
// import { useSocket } from '@/hooks/useSocket';

// const fetcher = async (params: any) => {
//   try {
//     const response = await taskAPI.getAll(params);
//     console.log("API Response:", response.data);
    
//     if (response.data?.status === 'success') {
//       return {
//         tasks: response.data.data.tasks || [],
//         pagination: response.data.data?.tasks?.pagination || { page: 1, limit: 10, total: 0, pages: 1 }
//       };
//     }
//     return { tasks: [], pagination: { page: 1, limit: 10, total: 0, pages: 1 } };
//   } catch (error) {
//     console.error("Fetcher error:", error);
//     throw error;
//   }
// };

// function TasksContent() {
//   const [showForm, setShowForm] = useState(false);
//   const [editingTask, setEditingTask] = useState<Task | null>(null);
//   const [filters, setFilters] = useState({
//     status: '',
//     priority: '',
//     sort: 'ASC' as 'ASC' | 'DESC',
//     assignedToMe: false,
//     createdByMe: false,
//     page: 1,
//     limit: 10,
//   });
//   const [users, setUsers] = useState<User[]>([]);
//   const [loadingUsers, setLoadingUsers] = useState(false);
  
//   const { socket, isConnected, subscribe, unsubscribe } = useSocket();

//   useEffect(() => {
//     const loadUsers = async () => {
//       try {
//         setLoadingUsers(true);
//         const response = await userAPI.getAll();
//         setUsers(response.data.data?.users || []);
//       } catch (error) {
//         console.error('Failed to load users:', error);
//         try {
//           const profileResponse = await userAPI.getProfile();
//           setUsers([profileResponse.data.data?.user]);
//         } catch {
//           setUsers([]);
//         }
//       } finally {
//         setLoadingUsers(false);
//       }
//     };

//     loadUsers();
//   }, []);

//   const { data, error, isLoading, mutate } = useSWR(
//     ['/tasks', filters],
//     () => fetcher(filters),
//     {
//       refreshInterval: 30000,
//       revalidateOnFocus: false,
//     }
//   );

//   useEffect(() => {
//     if (!isConnected) {
//       console.log('Socket not connected, skipping event subscription');
//       return;
//     }

//     console.log('Setting up task event listeners...');

//     const handleTaskCreated = (task: any) => {
//       console.log('📦 Socket: task:created received', task);
//       mutate();
//     };

//     const handleTaskUpdated = (task: any) => {
//       console.log('📦 Socket: task:updated received', task);
//       mutate();
//     };

//     const handleTaskDeleted = (data: any) => {
//       console.log('📦 Socket: task:deleted received', data);
//       mutate();
//     };

//     subscribe('task:created', handleTaskCreated);
//     subscribe('task:updated', handleTaskUpdated);
//     subscribe('task:deleted', handleTaskDeleted);

//     return () => {
//       unsubscribe('task:created', handleTaskCreated);
//       unsubscribe('task:updated', handleTaskUpdated);
//       unsubscribe('task:deleted', handleTaskDeleted);
//     };
//   }, [isConnected, subscribe, unsubscribe, mutate]);

//   const handleCreate = async (taskData: any) => {
//     try {
//       const response = await taskAPI.create(taskData);
//       setShowForm(false);
//       mutate();
//     } catch (error: any) {
//       console.error('Failed to create task:', error);
//       alert(error.message || 'Failed to create task');
//     }
//   };

//   const handleUpdate = async (id: string, taskData: any) => {
//     try {
//       const response = await taskAPI.update(id, taskData);
//       setEditingTask(null);
//       mutate();
//     } catch (error: any) {
//       console.error('Failed to update task:', error);
//       alert(error.message || 'Failed to update task');
//     }
//   };

//   const handleDelete = async (id: string) => {
//     if (!confirm('Are you sure you want to delete this task?')) return;

//     try {
//       await taskAPI.delete(id);
//       mutate();
//     } catch (error: any) {
//       console.error('Failed to delete task:', error);
//       alert(error.message || 'Failed to delete task');
//     }
//   };

//   const handleEdit = (task: Task) => {
//     setEditingTask(task);
//     setShowForm(true);
//   };

//   const handlePageChange = (page: number) => {
//     setFilters(prev => ({ ...prev, page }));
//   };

//   const handleLimitChange = (limit: number) => {
//     setFilters(prev => ({ ...prev, limit, page: 1 }));
//   };

//   const handleFirstPage = () => handlePageChange(1);
//   const handleLastPage = () => handlePageChange(data?.pagination.pages || 1);
//   const handleNextPage = () => {
//     if (filters.page < (data?.pagination.pages || 1)) {
//       handlePageChange(filters.page + 1);
//     }
//   };
//   const handlePrevPage = () => {
//     if (filters.page > 1) {
//       handlePageChange(filters.page - 1);
//     }
//   };

//   const getPriorityColor = (priority: string) => {
//     switch (priority) {
//       case 'Urgent': return 'bg-red-100 text-red-800 border-red-200';
//       case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
//       case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
//       default: return 'bg-green-100 text-green-800 border-green-200';
//     }
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'Completed': return 'bg-green-100 text-green-800 border-green-200';
//       case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200';
//       case 'Review': return 'bg-purple-100 text-purple-800 border-purple-200';
//       default: return 'bg-gray-100 text-gray-800 border-gray-200';
//     }
//   };

//   const getStatusIcon = (status: string) => {
//     switch (status) {
//       case 'Completed': return <CheckCircle className="w-4 h-4" />;
//       case 'In Progress': return <Clock className="w-4 h-4" />;
//       case 'Review': return <AlertTriangle className="w-4 h-4" />;
//       default: return <Clock className="w-4 h-4" />;
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center min-h-[400px]">
//         <div className="text-center">
//           <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
//           <p className="text-gray-600">Loading tasks...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="bg-red-50 border border-red-200 rounded-lg p-6">
//         <div className="flex items-center">
//           <AlertCircle className="w-6 h-6 text-red-500 mr-3" />
//           <div>
//             <p className="text-red-700 font-medium">Failed to load tasks</p>
//             <p className="text-red-600 text-sm mt-1">Please check your connection and try again</p>
//           </div>
//         </div>
//         <button
//           onClick={() => mutate()}
//           className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
//         >
//           Try again
//         </button>
//       </div>
//     );
//   }

//   const tasks: Task[] = data?.tasks || [];
//   const pagination = data?.pagination || { page: 1, limit: 10, total: 0, pages: 1 };

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
//           <p className="text-gray-600 mt-2">Track, assign, and manage your team's tasks</p>
//         </div>
//         <div className="flex items-center space-x-3">
//           <div className="hidden lg:flex items-center space-x-2 text-sm text-gray-600">
//             <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
//             <span>{isConnected ? 'Live updates connected' : 'Connecting...'}</span>
//           </div>
//           <button
//             onClick={() => setShowForm(!showForm)}
//             className="inline-flex items-center px-5 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
//           >
//             <Plus className="w-5 h-5 mr-2" />
//             New Task
//           </button>
//         </div>
//       </div>

//       {/* Filters */}
//       <div className="bg-white rounded-xl shadow border p-5">
//         <div className="flex items-center mb-5">
//           <Filter className="w-5 h-5 text-gray-500 mr-2" />
//           <h3 className="font-semibold text-gray-900">Filters & Sorting</h3>
//         </div>
//         <TaskFilters filters={filters} onFilterChange={setFilters} />
        
//         {/* Pagination Size Selector */}
//         <div className="mt-6 pt-6 border-t border-gray-200">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center space-x-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Items per page
//                 </label>
//                 <select
//                   value={filters.limit}
//                   onChange={(e) => handleLimitChange(Number(e.target.value))}
//                   className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
//                 >
//                   <option value="5">5 per page</option>
//                   <option value="10">10 per page</option>
//                   <option value="20">20 per page</option>
//                   <option value="50">50 per page</option>
//                 </select>
//               </div>
//               <div className="text-sm text-gray-600">
//                 Showing {(pagination.page - 1) * pagination.limit + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} tasks
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Task Form */}
//       {(showForm || editingTask) && (
//         <div className="bg-white rounded-xl shadow-lg border p-6 animate-in fade-in duration-200">
//           <div className="flex items-center justify-between mb-6">
//             <h2 className="text-xl font-semibold text-gray-900">
//               {editingTask ? 'Edit Task' : 'Create New Task'}
//             </h2>
//             <button
//               onClick={() => {
//                 setShowForm(false);
//                 setEditingTask(null);
//               }}
//               className="text-gray-400 hover:text-gray-600"
//             >
//               ×
//             </button>
//           </div>
//           {loadingUsers ? (
//             <div className="flex items-center justify-center py-12">
//               <Loader2 className="w-8 h-8 animate-spin text-blue-600 mr-3" />
//               <span className="text-gray-600">Loading users...</span>
//             </div>
//           ) : (
//             <TaskForm
//               task={editingTask || undefined}
//               onSubmit={async (data) => {
//                 if (editingTask) {
//                   await handleUpdate(editingTask.id, data);
//                 } else {
//                   await handleCreate(data);
//                 }
//               }}
//               onCancel={() => {
//                 setShowForm(false);
//                 setEditingTask(null);
//               }}
//               users={users}
//             />
//           )}
//         </div>
//       )}

//       {/* Tasks List */}
//       <div className="bg-white rounded-xl shadow border overflow-hidden">
//         <div className="px-6 py-4 border-b bg-gray-50">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//             <div>
//               <h2 className="text-lg font-semibold text-gray-900">
//                 Tasks
//               </h2>
//               <p className="text-sm text-gray-600 mt-1">
//                 {tasks.length === 0 ? 'No tasks found' : `${tasks.length} task${tasks.length !== 1 ? 's' : ''} on this page`}
//               </p>
//             </div>
//             {pagination.pages > 1 && (
//               <div className="flex items-center space-x-2">
//                 <span className="text-sm text-gray-600">
//                   Page {pagination.page} of {pagination.pages}
//                 </span>
//               </div>
//             )}
//           </div>
//         </div>
        
//         <div className="p-6">
//           {tasks.length === 0 ? (
//             <div className="text-center py-16">
//               <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                 <Flag className="w-10 h-10 text-gray-400" />
//               </div>
//               <h3 className="text-xl font-medium text-gray-900 mb-2">No tasks yet</h3>
//               <p className="text-gray-600 mb-6 max-w-md mx-auto">
//                 {Object.values(filters).some(v => v && typeof v !== 'boolean' && v !== 'ASC')
//                   ? 'No tasks match your current filters. Try adjusting your search criteria.'
//                   : 'Get started by creating your first task!'}
//               </p>
//               {!showForm && (
//                 <button
//                   onClick={() => setShowForm(true)}
//                   className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
//                 >
//                   <Plus className="w-5 h-5 mr-2" />
//                   Create Your First Task
//                 </button>
//               )}
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {tasks.map((task) => (
//                 <div 
//                   key={task.id} 
//                   className="group bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all duration-200"
//                 >
//                   <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
//                     <div className="flex-1">
//                       <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
//                         <div>
//                           <h3 className="font-semibold text-gray-900 text-lg mb-1">
//                             {task.title}
//                           </h3>
//                           {task.description && (
//                             <p className="text-gray-600 text-sm line-clamp-2">
//                               {task.description}
//                             </p>
//                           )}
//                         </div>
//                         <div className="flex flex-wrap items-center gap-2">
//                           <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(task.priority)}`}>
//                             <Flag className="w-3 h-3 mr-1" />
//                             {task.priority}
//                           </span>
//                           <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
//                             {getStatusIcon(task.status)}
//                             <span className="ml-1">{task.status}</span>
//                           </span>
//                         </div>
//                       </div>

//                       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
//                         <div className="flex items-center text-gray-600">
//                           <Calendar className="w-4 h-4 mr-2 text-gray-400" />
//                           <div>
//                             <span className="font-medium">Due:</span>
//                             <span className={`ml-2 ${new Date(task.dueDate) < new Date() && task.status !== 'Completed' ? 'text-red-600 font-medium' : ''}`}>
//                               {new Date(task.dueDate).toLocaleDateString('en-US', { 
//                                 weekday: 'short', 
//                                 year: 'numeric', 
//                                 month: 'short', 
//                                 day: 'numeric' 
//                               })}
//                             </span>
//                           </div>
//                         </div>

//                         <div className="flex items-center text-gray-600">
//                           <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
//                           <div>
//                             <span className="font-medium">Assigned to:</span>
//                             <span className="ml-2">{task.assignedTo?.name || 'Unassigned'}</span>
//                           </div>
//                         </div>

//                         <div className="flex items-center text-gray-600">
//                           <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
//                           <div>
//                             <span className="font-medium">Created by:</span>
//                             <span className="ml-2">{task.creator?.name}</span>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     <div className="flex items-center space-x-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
//                       <button
//                         onClick={() => handleEdit(task)}
//                         className="px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg text-sm font-medium transition-colors"
//                         title="Edit task"
//                       >
//                         Edit
//                       </button>
//                       {task.creatorId === task.assignedToId && (
//                         <button
//                           onClick={() => handleDelete(task.id)}
//                           className="px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
//                           title="Delete task"
//                         >
//                           Delete
//                         </button>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Pagination Controls */}
//         {pagination.pages > 1 && (
//           <div className="px-6 py-5 border-t bg-gray-50">
//             <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
//               <div className="text-sm text-gray-600">
//                 Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
//                 <span className="font-medium">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
//                 <span className="font-medium">{pagination.total}</span> results
//               </div>
              
//               <div className="flex items-center space-x-2">
//                 <button
//                   onClick={handleFirstPage}
//                   disabled={pagination.page === 1}
//                   className={`p-2 rounded-lg ${
//                     pagination.page === 1
//                       ? 'text-gray-400 cursor-not-allowed'
//                       : 'text-gray-600 hover:bg-white hover:shadow-sm border border-gray-300'
//                   }`}
//                   title="First page"
//                 >
//                   <ChevronsLeft className="w-5 h-5" />
//                 </button>
                
//                 <button
//                   onClick={handlePrevPage}
//                   disabled={pagination.page === 1}
//                   className={`p-2 rounded-lg ${
//                     pagination.page === 1
//                       ? 'text-gray-400 cursor-not-allowed'
//                       : 'text-gray-600 hover:bg-white hover:shadow-sm border border-gray-300'
//                   }`}
//                   title="Previous page"
//                 >
//                   <ChevronLeft className="w-5 h-5" />
//                 </button>
                
//                 <div className="flex items-center space-x-1">
//                   {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
//                     let pageNum;
//                     if (pagination.pages <= 5) {
//                       pageNum = i + 1;
//                     } else if (pagination.page <= 3) {
//                       pageNum = i + 1;
//                     } else if (pagination.page >= pagination.pages - 2) {
//                       pageNum = pagination.pages - 4 + i;
//                     } else {
//                       pageNum = pagination.page - 2 + i;
//                     }
                    
//                     return (
//                       <button
//                         key={pageNum}
//                         onClick={() => handlePageChange(pageNum)}
//                         className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
//                           pagination.page === pageNum
//                             ? 'bg-blue-600 text-white shadow-sm'
//                             : 'text-gray-700 hover:bg-white hover:shadow-sm border border-gray-300'
//                         }`}
//                       >
//                         {pageNum}
//                       </button>
//                     );
//                   })}
//                 </div>
                
//                 <button
//                   onClick={handleNextPage}
//                   disabled={pagination.page === pagination.pages}
//                   className={`p-2 rounded-lg ${
//                     pagination.page === pagination.pages
//                       ? 'text-gray-400 cursor-not-allowed'
//                       : 'text-gray-600 hover:bg-white hover:shadow-sm border border-gray-300'
//                   }`}
//                   title="Next page"
//                 >
//                   <ChevronRight className="w-5 h-5" />
//                 </button>
                
//                 <button
//                   onClick={handleLastPage}
//                   disabled={pagination.page === pagination.pages}
//                   className={`p-2 rounded-lg ${
//                     pagination.page === pagination.pages
//                       ? 'text-gray-400 cursor-not-allowed'
//                       : 'text-gray-600 hover:bg-white hover:shadow-sm border border-gray-300'
//                   }`}
//                   title="Last page"
//                 >
//                   <ChevronsRight className="w-5 h-5" />
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default function TasksPage() {
//   return (
//     <ProtectedRoute>
//       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//         <Navbar />
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           <TasksContent />
//         </div>
//       </div>
//     </ProtectedRoute>
//   );
// }


//   {/* Stats Bar */}
//       {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Total Tasks</p>
//               <p className="text-2xl font-bold text-gray-900 mt-1">{pagination.total}</p>
//             </div>
//             <div className="p-3 bg-blue-50 rounded-lg">
//               <Flag className="w-6 h-6 text-blue-600" />
//             </div>
//           </div>
//         </div>
//         <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Current Page</p>
//               <p className="text-2xl font-bold text-gray-900 mt-1">{pagination.page}</p>
//             </div>
//             <div className="p-3 bg-green-50 rounded-lg">
//               <Calendar className="w-6 h-6 text-green-600" />
//             </div>
//           </div>
//         </div>
//         <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Page Size</p>
//               <p className="text-2xl font-bold text-gray-900 mt-1">{pagination.limit}</p>
//             </div>
//             <div className="p-3 bg-purple-50 rounded-lg">
//               <Filter className="w-6 h-6 text-purple-600" />
//             </div>
//           </div>
//         </div>
//         <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Total Pages</p>
//               <p className="text-2xl font-bold text-gray-900 mt-1">{pagination.pages}</p>
//             </div>
//             <div className="p-3 bg-orange-50 rounded-lg">
//               <ChevronsRight className="w-6 h-6 text-orange-600" />
//             </div>
//           </div>
//         </div>
//       </div> */}