"use client";

import AuditLogs from "@/components/audit/AuditLogs";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Navbar from "@/components/layout/Navbar";
import { useTasks } from "@/hooks/useTasks";

export default function TaskAuditPage() {
  const { tasks, isLoading } = useTasks();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto mt-6 text-gray-500 text-sm">
        Loading tasks...
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AuditLogs tasks={tasks} />
        </div>
      </div>
    </ProtectedRoute>
  );
}
