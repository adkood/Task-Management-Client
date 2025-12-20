import AuditLogs from '@/components/audit/AuditLogs';

export default function AuditLogsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold mb-4">Audit Logs</h1>
      <AuditLogs />
    </div>
  );
}
