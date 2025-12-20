'use client';

import dayjs from 'dayjs';
import { useState } from 'react';
import { useAuditLogs } from '@/hooks/useAuditLogs';

interface Props {
  taskId?: string;
}

export default function AuditLogs({ taskId }: Props) {
  const [page, setPage] = useState(1);

  const { logs, pagination, isLoading } = useAuditLogs({
    taskId,
    page,
    limit: 10,
  });

  if (isLoading) {
    return <p className="text-sm text-gray-500">Loading audit logs...</p>;
  }

  if (!logs.length) {
    return <p className="text-sm text-gray-400">No audit logs found</p>;
  }

  return (
    <div className="space-y-4">
      <div className="border rounded-lg divide-y">
        {logs.map((log: any) => (
          <div key={log.id} className="p-4 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">
                {log.performedBy?.name || 'System'}
              </span>
              <span className="text-gray-400">
                {dayjs(log.createdAt).format('DD MMM YYYY, hh:mm A')}
              </span>
            </div>

            <p className="text-gray-600 mt-1">
              <strong>{log.action}</strong>
              {log.oldValue && log.newValue && (
                <>
                  : <span className="line-through">{log.oldValue}</span> →{' '}
                  <span className="font-semibold">{log.newValue}</span>
                </>
              )}
            </p>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <button
          disabled={!pagination?.hasPrev}
          onClick={() => setPage(p => p - 1)}
          className="px-3 py-1 border rounded text-sm disabled:opacity-50"
        >
          Prev
        </button>

        <span className="text-xs text-gray-500">
          Page {pagination?.page} of {pagination?.pages}
        </span>

        <button
          disabled={!pagination?.hasNext}
          onClick={() => setPage(p => p + 1)}
          className="px-3 py-1 border rounded text-sm disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
