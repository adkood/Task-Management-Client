// components/tasks/TaskList.tsx
import { Task } from '@/types';
import TaskCard from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  showPriority?: boolean;
  emptyMessage?: string;
}

export default function TaskList({ tasks, showPriority = false, emptyMessage = 'No tasks found' }: TaskListProps) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} showPriority={showPriority} />
      ))}
    </div>
  );
}