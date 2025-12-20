"use client";

import { useState } from "react";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import { ChevronDown } from "lucide-react";

interface Task {
  id: string;
  title: string;
}

interface Props {
  tasks: Task[]; // tasks list for dropdown
}

export default function AuditLogs({ tasks }: Props) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>();
  const [page, setPage] = useState(1);

  const { logs, pagination, isLoading } = useAuditLogs(
    selectedTaskId,
    page,
    10
  );

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Audit Logs</h2>

        {/* Task Dropdown */}
        <div className="relative">
          <select
            className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedTaskId || ""}
            onChange={(e) => {
              setSelectedTaskId(e.target.value || undefined);
              setPage(1);
            }}
          >
            <option value="">All Tasks</option>
            {tasks.map(task => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 absolute right-2 top-2.5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <p className="text-gray-500 text-sm">Loading audit logs...</p>
      ) : logs.length === 0 ? (
        <p className="text-gray-500 text-sm">No audit logs found</p>
      ) : (
        <ul className="space-y-4">
          {logs.map((log: any) => (
            <li
              key={log.id}
              className="border-l-4 border-blue-500 pl-4 py-2"
            >
              <p className="text-sm text-gray-800">
                <span className="font-medium">
                  {log.updatedBy?.name || "Unknown User"}
                </span>{" "}
                changed status from{" "}
                <span className="font-medium text-red-600">
                  {log.oldStatus}
                </span>{" "}
                to{" "}
                <span className="font-medium text-green-600">
                  {log.newStatus}
                </span>
                for task id:{" "}
                <span className="font-medium text-green-600">
                  {log.taskId}
                </span>
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(log.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <button
            disabled={!pagination.hasPrev}
            onClick={() => setPage(p => p - 1)}
            className="px-3 py-1 text-sm border rounded disabled:opacity-50"
          >
            Previous
          </button>

          <span className="text-sm text-gray-500">
            Page {pagination.page} of {pagination.pages}
          </span>

          <button
            disabled={!pagination.hasNext}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1 text-sm border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
