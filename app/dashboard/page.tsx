// app/dashboard/page.tsx
'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navbar from '@/components/layout/Navbar';
import DashboardStats from '@/components/dashboard/DashboardStats';
import TaskList from '@/components/tasks/TaskList';
import { dashboardAPI } from '@/lib/api';
import useSWR from 'swr';
import { Loader2, AlertCircle } from 'lucide-react';
import { useTaskUpdates } from '@/hooks/useTaskUpdates';

const fetcher = () => 
  dashboardAPI.getDashboard().then(res => {
    console.log("****",res.data.data.summary);
    return {
      assignedTasks: res.data.data?.assignedTasks || [],
      createdTasks: res.data.data?.createdTasks || [],
      overdueTasks: res.data.data?.overdueTasks || [],
      summary: res.data.data?.summary || { assignedCount: 0, createdCount: 0, overdueCount: 0, urgentCount: 0}
    };
  });

function DashboardContent() {
  const { data, error, isLoading, mutate } = useSWR('/dashboard', fetcher, {
    refreshInterval: 30000, 
  });

  useTaskUpdates({ mutate });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
          <p className="text-red-700">Failed to load dashboard data</p>
        </div>
        <button
          onClick={() => mutate()}
          className="mt-2 text-sm text-red-600 hover:text-red-800"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of your tasks and activities</p>
      </div>

      {/* Stats Cards */}
      <DashboardStats summary={data?.summary} />

      {/* Task Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assigned Tasks */}
        <div className="bg-white rounded-lg shadow border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Assigned to Me</h2>
            <p className="text-sm text-gray-600 mt-1">Tasks assigned to you</p>
          </div>
          <div className="p-6">
            {data?.assignedTasks && data.assignedTasks.length > 0 ? (
              <TaskList tasks={data.assignedTasks} />
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No tasks assigned to you</p>
              </div>
            )}
          </div>
        </div>

        {/* Created Tasks */}
        <div className="bg-white rounded-lg shadow border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Created by Me</h2>
            <p className="text-sm text-gray-600 mt-1">Tasks you created</p>
          </div>
          <div className="p-6">
            {data?.createdTasks && data.createdTasks.length > 0 ? (
              <TaskList tasks={data.createdTasks} />
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No tasks created by you</p>
              </div>
            )}
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className="bg-white rounded-lg shadow border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Overdue Tasks</h2>
            <p className="text-sm text-gray-600 mt-1">Tasks past due date</p>
          </div>
          <div className="p-6">
            {data?.overdueTasks && data.overdueTasks.length > 0 ? (
              <TaskList tasks={data.overdueTasks} showPriority />
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No overdue tasks</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DashboardContent />
        </div>
      </div>
    </ProtectedRoute>
  );
}