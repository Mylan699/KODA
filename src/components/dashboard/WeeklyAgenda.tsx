import { motion } from 'framer-motion';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { useTasks } from '@/hooks/useData';
import { cn } from '@/lib/utils';

export function WeeklyAgenda() {
  const { data: tasks } = useTasks();

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Get tasks with due dates for this week
  const getTasksForDate = (date: Date) => {
    return tasks?.filter(t => {
      if (!t.due_date || t.is_archived) return false;
      return isSameDay(parseISO(t.due_date), date);
    }) || [];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="soft-card p-6"
    >
      <h3 className="text-lg font-semibold tracking-heading mb-4">Weekly Agenda</h3>
      
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {weekDays.map((date, index) => {
          const isToday = isSameDay(date, today);
          const tasksForDay = getTasksForDate(date);
          const hasHighPriority = tasksForDay.some(t => t.priority === 'high');

          return (
            <motion.div
              key={date.toISOString()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                'flex flex-col items-center min-w-[72px] p-3 rounded-2xl transition-all',
                isToday 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted/50 hover:bg-muted'
              )}
            >
              <span className={cn(
                'text-xs font-medium uppercase',
                isToday ? 'text-primary-foreground/70' : 'text-muted-foreground'
              )}>
                {format(date, 'EEE')}
              </span>
              <span className={cn(
                'text-2xl font-bold my-1',
                isToday ? 'text-primary-foreground' : 'text-foreground'
              )}>
                {format(date, 'd')}
              </span>
              
              {/* Task indicator dots */}
              <div className="flex gap-1 mt-1">
                {tasksForDay.length > 0 ? (
                  <>
                    {tasksForDay.slice(0, 3).map((task, i) => (
                      <div
                        key={task.id}
                        className={cn(
                          'w-1.5 h-1.5 rounded-full',
                          isToday 
                            ? 'bg-primary-foreground/60' 
                            : task.priority === 'high' 
                              ? 'bg-destructive' 
                              : 'bg-muted-foreground/40'
                        )}
                      />
                    ))}
                    {tasksForDay.length > 3 && (
                      <span className={cn(
                        'text-[10px]',
                        isToday ? 'text-primary-foreground/60' : 'text-muted-foreground'
                      )}>
                        +{tasksForDay.length - 3}
                      </span>
                    )}
                  </>
                ) : (
                  <div className="h-1.5" /> // Placeholder for alignment
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Today's tasks preview */}
      {getTasksForDate(today).length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-sm font-medium mb-2">Today's tasks</p>
          <div className="space-y-2">
            {getTasksForDate(today).slice(0, 3).map(task => (
              <div
                key={task.id}
                className="flex items-center gap-2 text-sm"
              >
                <div className={cn(
                  'w-2 h-2 rounded-full',
                  task.priority === 'high' 
                    ? 'bg-destructive' 
                    : task.priority === 'medium' 
                      ? 'bg-warning' 
                      : 'bg-success'
                )} />
                <span className="truncate">{task.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
