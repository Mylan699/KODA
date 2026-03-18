import { useMemo, useState, useCallback } from 'react';
import { Task, TaskPriority } from './useData';
import { TaskFiltersState, SortOption } from '@/components/kanban/TaskFilters';

const priorityOrder: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

export function useTaskFilters(tasks: Task[], taskTagsMap: Record<string, string[]> = {}) {
  const [filters, setFilters] = useState<TaskFiltersState>({
    search: '',
    projectId: null,
    priority: null,
    tagIds: [],
    sortBy: 'position',
    showArchived: false,
  });

  const sortTasks = useCallback((tasksToSort: Task[], sortBy: SortOption): Task[] => {
    const sorted = [...tasksToSort];
    
    switch (sortBy) {
      case 'due_date_asc':
        return sorted.sort((a, b) => {
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
        });
      case 'due_date_desc':
        return sorted.sort((a, b) => {
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(b.due_date).getTime() - new Date(a.due_date).getTime();
        });
      case 'priority_asc':
        return sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
      case 'priority_desc':
        return sorted.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
      case 'position':
      default:
        return sorted.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    }
  }, []);

  const filteredTasks = useMemo(() => {
    let result = tasks;

    // Filter by archived status
    result = result.filter(task => {
      const isArchived = task.is_archived ?? false;
      return filters.showArchived ? isArchived : !isArchived;
    });

    // Filter by search query
    if (filters.search.trim()) {
      const searchLower = filters.search.toLowerCase().trim();
      result = result.filter(task => 
        task.title.toLowerCase().includes(searchLower) ||
        task.description?.toLowerCase().includes(searchLower)
      );
    }

    // Filter by project
    if (filters.projectId) {
      result = result.filter(task => task.project_id === filters.projectId);
    }

    // Filter by priority
    if (filters.priority) {
      result = result.filter(task => task.priority === filters.priority);
    }

    // Filter by tags
    if (filters.tagIds.length > 0) {
      result = result.filter(task => {
        const taskTags = taskTagsMap[task.id] || [];
        return filters.tagIds.some(tagId => taskTags.includes(tagId));
      });
    }

    // Sort tasks
    result = sortTasks(result, filters.sortBy);

    return result;
  }, [tasks, filters, sortTasks, taskTagsMap]);

  return {
    filters,
    setFilters,
    filteredTasks,
  };
}
