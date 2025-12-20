"use client";

import AuditLogs from "@/components/audit/AuditLogs";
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
    <div className="max-w-4xl mx-auto mt-6">
      <AuditLogs tasks={tasks} />
    </div>
  );
}
