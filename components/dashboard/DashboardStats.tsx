// components/dashboard/DashboardStats.tsx
import { Users, FileText, Clock, AlertTriangle } from 'lucide-react';

interface DashboardStatsProps {
  summary?: {
    assignedCount: number;
    createdCount: number;
    overdueCount: number;
    urgentCount: number;
  };
}

export default function DashboardStats({ summary }: DashboardStatsProps) {
  const stats = [
    {
      name: 'Assigned Tasks',
      value: summary?.assignedCount || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      name: 'Created Tasks',
      value: summary?.createdCount || 0,
      icon: FileText,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      name: 'Overdue Tasks',
      value: summary?.overdueCount || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      name: 'Critical Tasks',
      value: summary?.urgentCount || 0,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="bg-white rounded-lg shadow border p-6"
        >
          <div className="flex items-center">
            <div className={`flex-shrink-0 rounded-md p-3 ${stat.bgColor}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{stat.name}</p>
              <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}