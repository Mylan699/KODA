import { motion } from 'framer-motion';
import { useTasks } from '@/hooks/useData';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';

export function TaskProgressWidget() {
  const { t } = useLanguage();
  const { data: tasks } = useTasks();

  const activeTasks = tasks?.filter(t => !t.is_archived) || [];
  const todoCount = activeTasks.filter(t => t.status === 'todo').length;
  const inProgressCount = activeTasks.filter(t => t.status === 'in-progress').length;
  const doneCount = activeTasks.filter(t => t.status === 'done').length;
  const total = activeTasks.length || 1;

  const todoPercent = Math.round((todoCount / total) * 100);
  const inProgressPercent = Math.round((inProgressCount / total) * 100);
  const donePercent = Math.round((doneCount / total) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -6, scale: 1.01 }}
      className="soft-card p-6 widget-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-semibold tracking-heading">{t('taskProgress.title')}</h3>
        <motion.span 
          className="text-2xl font-bold text-primary"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          {donePercent}%
        </motion.span>
      </div>

      {/* Progress percentages */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4 text-sm">
        {[
          { label: t('taskProgress.done'), value: donePercent },
          { label: t('taskProgress.inProgress'), value: inProgressPercent },
          { label: t('taskProgress.todo'), value: todoPercent }
        ].map((item, index) => (
          <motion.div 
            key={item.label}
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-muted/30"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            <span className="text-muted-foreground text-xs">{item.label}</span>
            <span className="font-semibold text-sm">{item.value}%</span>
          </motion.div>
        ))}
      </div>

      {/* Progress bar segments */}
      <div className="flex gap-1 h-3 rounded-full overflow-hidden mb-4">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${donePercent}%` }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="bg-success rounded-l-full"
        />
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${inProgressPercent}%` }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="bg-primary"
        />
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${todoPercent}%` }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="bg-muted rounded-r-full"
        />
      </div>

      {/* Task pill */}
      <Link 
        to="/tasks"
        className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 hover:translate-x-1 transition-all duration-200 active:scale-95"
      >
        {t('taskProgress.button')}
      </Link>
    </motion.div>
  );
}
