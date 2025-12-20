// components/tasks/TaskFilters.tsx
'use client';

import { Filter, X } from 'lucide-react';

interface TaskFiltersProps {
  filters: {
    status: string;
    priority: string;
    sort: 'ASC' | 'DESC';
    assignedToMe: boolean;
    createdByMe: boolean;
  };
  onFilterChange: (filters: any) => void;
}

export default function TaskFilters({ filters, onFilterChange }: TaskFiltersProps) {
  const statusOptions = ['To Do', 'In Progress', 'Review', 'Completed'];
  const priorityOptions = ['Low', 'Medium', 'High', 'Urgent'];

  const handleFilterChange = (key: string, value: any) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFilterChange({
      status: '',
      priority: '',
      sort: 'ASC',
      assignedToMe: false,
      createdByMe: false,
    });
  };

  const hasActiveFilters = 
    filters.status || 
    filters.priority || 
    filters.assignedToMe || 
    filters.createdByMe;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="block w-40 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="">All Status</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Priority Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="block w-40 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="">All Priority</option>
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By Due Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sort by Due Date
          </label>
          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value as 'ASC' | 'DESC')}
            className="block w-40 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="ASC">Earliest First</option>
            <option value="DESC">Latest First</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        {/* Checkbox Filters */}
        <div className="flex items-center space-x-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.assignedToMe}
              onChange={(e) => handleFilterChange('assignedToMe', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Assigned to Me</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.createdByMe}
              onChange={(e) => handleFilterChange('createdByMe', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Created by Me</span>
          </label>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <X className="w-4 h-4 mr-2" />
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}