// components/tasks/TaskCard.tsx
import { Task } from '@/types';
import { format } from 'date-fns';
import { Calendar, User, Flag, Circle, Clock, CheckCircle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  showPriority?: boolean;
}

const priorityColors = {
  Low: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  High: 'bg-orange-100 text-orange-800',
  Urgent: 'bg-red-100 text-red-800',
};

const statusIcons = {
  'To Do': Circle,
  'In Progress': Clock,
  'Review': Flag,
  'Completed': CheckCircle,
};

export default function TaskCard({ task, showPriority = false }: TaskCardProps) {
  const StatusIcon = statusIcons[task.status];
  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Completed';
  const dueDate = format(new Date(task.dueDate), 'MMM d, yyyy');

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 text-lg">{task.title}</h3>
        {showPriority && (
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
        )}
      </div>

      {task.description && (
        <p className="text-gray-600 mb-4 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
            {dueDate}
            {isOverdue && ' (Overdue)'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <StatusIcon className="w-4 h-4" />
          <span>{task.status}</span>
        </div>

        <div className="flex items-center gap-1">
          <User className="w-4 h-4" />
          <span>{task.assignedTo?.name || 'Unassigned'}</span>
        </div>
      </div>
    </div>
  );
}