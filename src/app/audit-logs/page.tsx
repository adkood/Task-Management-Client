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
      <div className="max-w-4xl mx-auto mt-6">
        <Navbar />
        <AuditLogs tasks={tasks} />
      </div>
    </ProtectedRoute>
  );
}
