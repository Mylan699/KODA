import { motion } from 'framer-motion';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTasks } from '@/hooks/useData';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function CalendarWidget() {
  const { data: tasks } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 6 }, (_, i) => addDays(weekStart, i));

  const getTasksForDate = (date: Date) => {
    return tasks?.filter(t => {
      if (!t.due_date || t.is_archived) return false;
      return isSameDay(parseISO(t.due_date), date);
    }) || [];
  };

  const currentMonth = format(currentDate, 'MMMM yyyy', { locale: fr });
  const prevMonth = format(addDays(weekStart, -7), 'MMMM', { locale: fr });
  const nextMonth = format(addDays(weekStart, 14), 'MMMM', { locale: fr });

  const goToPrevWeek = () => setCurrentDate(addDays(currentDate, -7));
  const goToNextWeek = () => setCurrentDate(addDays(currentDate, 7));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -4, scale: 1.005 }}
      className="soft-card p-6 widget-hover"
    >
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={goToPrevWeek}
          className="text-muted-foreground hover:text-foreground group transition-all duration-200 active:scale-95"
        >
          <ChevronLeft className="h-4 w-4 mr-1 transition-transform duration-200 group-hover:-translate-x-0.5" />
          {prevMonth}
        </Button>
        <h3 className="text-lg font-semibold tracking-heading">{currentMonth}</h3>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={goToNextWeek}
          className="text-muted-foreground hover:text-foreground group transition-all duration-200 active:scale-95"
        >
          {nextMonth}
          <ChevronRight className="h-4 w-4 ml-1 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Button>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-6 gap-3">
        {/* Day headers */}
        {weekDays.map((date, index) => {
          const isToday = isSameDay(date, new Date());
          return (
            <motion.div 
              key={date.toISOString()} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.05 }}
              whileHover={{ scale: 1.05, y: -2 }}
              className={cn(
                "text-center p-3 rounded-2xl transition-all duration-300 cursor-pointer",
                isToday && "bg-primary text-primary-foreground shadow-soft"
              )}
            >
              <span className={cn(
                "text-xs font-medium uppercase",
                isToday ? "text-primary-foreground/70" : "text-muted-foreground"
              )}>
                {format(date, 'EEE', { locale: fr })}
              </span>
              <p className={cn(
                "text-xl font-bold mt-1",
                isToday ? "text-primary-foreground" : "text-foreground"
              )}>
                {format(date, 'd')}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Time slots and events */}
      <div className="mt-6 space-y-4">
        {['8h00', '9h00', '10h00'].map((time, timeIndex) => {
          // Find any tasks that could be shown at this time slot
          const tasksForSlot = weekDays
            .map(date => {
              const dateTasks = getTasksForDate(date);
              if (dateTasks.length > timeIndex) {
                return { date, task: dateTasks[timeIndex] };
              }
              return null;
            })
            .filter(Boolean);

          return (
            <motion.div 
              key={time} 
              className="flex items-center gap-4"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + timeIndex * 0.1 }}
            >
              <span className="text-xs text-muted-foreground w-16">{time}</span>
              <div className="flex-1 grid grid-cols-6 gap-3">
                {weekDays.map((date) => {
                  const taskMatch = tasksForSlot.find(t => t && isSameDay(t.date, date));
                  
                  if (taskMatch) {
                    return (
                      <motion.div
                        key={date.toISOString()}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.05, y: -2 }}
                        transition={{ duration: 0.3 }}
                        className={cn(
                          "px-3 py-2 rounded-xl text-xs font-medium truncate cursor-pointer transition-all duration-300",
                          taskMatch.task.priority === 'high' 
                            ? "bg-primary text-primary-foreground hover:shadow-soft"
                            : "bg-success/20 text-success hover:bg-success/30"
                        )}
                      >
                        {taskMatch.task.title}
                      </motion.div>
                    );
                  }

                  return <div key={date.toISOString()} className="h-8" />;
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
