import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTasks, useUpdateTask } from '@/hooks/useData';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';

export function PriorityTaskList() {
  const { data: tasks } = useTasks();
  const updateTask = useUpdateTask();
  const { createNotification } = useNotifications();

  // Get top 4 non-archived, non-done tasks sorted by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const priorityTasks = tasks
    ?.filter(t => !t.is_archived && t.status !== 'done')
    ?.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    ?.slice(0, 4) || [];

  const handleComplete = (taskId: string) => {
    const task = tasks?.find(t => t.id === taskId);
    updateTask.mutate({ id: taskId, status: 'done' }, {
      onSuccess: () => {
        if (task) {
          createNotification({
            type: 'info',
            title: '✅ Tâche terminée',
            message: `"${task.title}" a été marquée comme terminée.`,
            link: '/tasks',
          });
        }
      }
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive';
      case 'medium':
        return 'bg-warning';
      default:
        return 'bg-success';
    }
  };

  if (priorityTasks.length === 0) {
    return (
      <div className="dark-widget p-6">
        <h3 className="text-sm font-medium text-surface-dark-muted mb-4 uppercase tracking-wider">
          Today's Priorities
        </h3>
        <p className="text-sm text-surface-dark-muted text-center py-4">
          No pending tasks
        </p>
      </div>
    );
  }

  return (
    <div className="dark-widget p-6">
      <h3 className="text-sm font-medium text-surface-dark-muted mb-4 uppercase tracking-wider">
        Today's Priorities
      </h3>
      
      <div className="space-y-3">
        {priorityTasks.map((task, index) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center gap-3 group"
          >
            {/* Circular checkbox */}
            <button
              onClick={() => handleComplete(task.id)}
              className={cn(
                'circular-checkbox shrink-0',
                'border-surface-dark-muted hover:border-primary'
              )}
            >
              <Check className="h-3 w-3 text-transparent group-hover:text-surface-dark-muted transition-colors" />
            </button>

            {/* Task info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-surface-dark-foreground truncate">
                {task.title}
              </p>
            </div>

            {/* Priority indicator */}
            <div className={cn('w-2 h-2 rounded-full shrink-0', getPriorityColor(task.priority))} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
