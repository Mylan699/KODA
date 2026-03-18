import { motion } from 'framer-motion';
import { Check, Zap, FileText, Target } from 'lucide-react';
import { useTasks, useUpdateTask } from '@/hooks/useData';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/useLanguage';

const iconMap: Record<string, React.ElementType> = {
  high: Zap,
  medium: Target,
  low: FileText,
};

export function OnboardingTaskWidget() {
  const { t, language } = useLanguage();
  const { data: tasks } = useTasks();
  const updateTask = useUpdateTask();
  const { createNotification } = useNotifications();

  // Get priority tasks
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const activeTasks = tasks
    ?.filter(t => !t.is_archived)
    ?.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]) || [];
  
  const displayTasks = activeTasks.slice(0, 5);
  const completedCount = displayTasks.filter(t => t.status === 'done').length;

  const handleComplete = (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'done' ? 'todo' : 'done';
    const task = tasks?.find(t => t.id === taskId);
    updateTask.mutate({ 
      id: taskId, 
      status: nextStatus,
    }, {
      onSuccess: () => {
        if (nextStatus === 'done' && task) {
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
        return 'bg-primary';
      default:
        return 'bg-success';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -6, scale: 1.01 }}
      className="dark-widget p-6 h-full"
    >
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-surface-dark-muted/30 flex items-center justify-center transition-transform duration-200 hover:scale-110">
            <FileText className="h-5 w-5 text-surface-dark-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-surface-dark-foreground">{t('onboarding.title')}</h3>
          </div>
        </div>
        <motion.div 
          className="text-right"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <span className="text-3xl font-bold text-surface-dark-foreground">
            {completedCount}/{displayTasks.length}
          </span>
        </motion.div>
      </div>

      <div className="space-y-3">
        {displayTasks.map((task, index) => {
          const Icon = iconMap[task.priority] || FileText;
          const isCompleted = task.status === 'done';

          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.45 + index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileHover={{ x: 5, scale: 1.02 }}
              className="flex items-center gap-3 group cursor-pointer"
            >
              {/* Priority icon */}
              <div 
                className={cn(
                  'h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-110',
                  getPriorityColor(task.priority)
                )}
              >
                <Icon className="h-4 w-4 text-white" />
              </div>

              {/* Task info */}
              <div className="flex-1 min-w-0">
                <p className={cn(
                  'text-sm font-medium truncate transition-all duration-300',
                  isCompleted 
                    ? 'text-surface-dark-muted line-through' 
                    : 'text-surface-dark-foreground'
                )}>
                  {task.title}
                </p>
                <p className="text-xs text-surface-dark-muted">
                  {task.due_date 
                    ? new Date(task.due_date).toLocaleDateString(language === 'fr' ? 'fr-FR' : language === 'es' ? 'es-ES' : 'en-US', { 
                        day: 'numeric',
                        month: 'short',
                      })
                    : t('onboarding.noTasks')
                  }
                </p>
              </div>

              {/* Checkbox */}
              <motion.button
                onClick={() => handleComplete(task.id, task.status)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className={cn(
                  'h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-300',
                  isCompleted
                    ? 'bg-success border-success'
                    : 'border-surface-dark-muted hover:border-primary'
                )}
              >
                {isCompleted && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    <Check className="h-3 w-3 text-white" />
                  </motion.div>
                )}
              </motion.button>
            </motion.div>
          );
        })}

        {displayTasks.length === 0 && (
          <motion.p 
            className="text-sm text-surface-dark-muted text-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {t('onboarding.noTasks')}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
