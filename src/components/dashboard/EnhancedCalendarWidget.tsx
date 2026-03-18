import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, startOfWeek, addDays, isSameDay, parseISO, addWeeks, subWeeks, isToday, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth } from 'date-fns';
import { fr, es, enUS } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, X } from 'lucide-react';
import { useTasks, useCreateTask, useUpdateTask, Task } from '@/hooks/useData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/useLanguage';

type ViewMode = 'week' | 'month';

export function EnhancedCalendarWidget() {
  const { t, language } = useLanguage();
  const locale = language === 'fr' ? fr : language === 'es' ? es : enUS;
  
  const { data: tasks } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Week view data
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Month view data
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Pad month to start on Monday
  const firstDayOfMonth = monthStart.getDay();
  const paddingDays = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  const paddedMonthDays = [
    ...Array.from({ length: paddingDays }, (_, i) => addDays(monthStart, -(paddingDays - i))),
    ...monthDays
  ];

  const getTasksForDate = (date: Date) => {
    return tasks?.filter(t => {
      if (!t.due_date || t.is_archived) return false;
      return isSameDay(parseISO(t.due_date), date);
    }) || [];
  };

  const currentMonthLabel = format(currentDate, 'MMMM yyyy', { locale });

  const goToPrev = () => {
    if (viewMode === 'week') {
      setCurrentDate(subWeeks(currentDate, 1));
    } else {
      setCurrentDate(addDays(monthStart, -1));
    }
  };

  const goToNext = () => {
    if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, 1));
    } else {
      setCurrentDate(addDays(monthEnd, 1));
    }
  };

  const goToToday = () => setCurrentDate(new Date());

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !selectedDate) return;
    
    await createTask.mutateAsync({
      title: newTaskTitle,
      priority: newTaskPriority,
      due_date: format(selectedDate, 'yyyy-MM-dd'),
      status: 'todo',
    });
    
    setNewTaskTitle('');
    setIsAddingTask(false);
    toast.success('Tâche créée');
  };

  const handleTaskClick = (task: Task) => {
    // Could open task detail modal here
    toast.info(`Tâche: ${task.title}`);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-destructive text-destructive-foreground';
      case 'medium': return 'bg-primary text-primary-foreground';
      default: return 'bg-success text-success-foreground';
    }
  };

  const renderWeekDayCell = (date: Date) => {
    const dayTasks = getTasksForDate(date);
    const isCurrentDay = isToday(date);
    const isSelected = selectedDate && isSameDay(date, selectedDate);

    return (
      <div
        key={date.toISOString()}
        onClick={() => handleDayClick(date)}
        className={cn(
          "relative flex flex-col rounded-2xl cursor-pointer group transition-all duration-300",
          "bg-muted/20 hover:bg-muted/40",
          isCurrentDay && "bg-primary/10 ring-2 ring-primary/50",
          isSelected && "bg-primary/15 ring-2 ring-primary"
        )}
      >
        {/* Date header */}
        <div className={cn(
          "text-center py-3 border-b border-border/50",
          isCurrentDay && "border-primary/30"
        )}>
          <span className={cn(
            "text-xs font-medium uppercase tracking-wide block mb-0.5",
            isCurrentDay ? "text-primary" : "text-muted-foreground"
          )}>
            {format(date, 'EEE', { locale })}
          </span>
          <span className={cn(
            "text-2xl font-bold block",
            isCurrentDay ? "text-primary" : "text-foreground"
          )}>
            {format(date, 'd')}
          </span>
          {dayTasks.length > 0 && (
            <span className="text-[10px] font-medium text-muted-foreground mt-1 block">
              {dayTasks.length} tâche{dayTasks.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Tasks area */}
        <div className="flex-1 p-2 min-h-[100px] space-y-1.5">
          {dayTasks.slice(0, 3).map((task) => (
            <div
              key={task.id}
              onClick={(e) => {
                e.stopPropagation();
                handleTaskClick(task);
              }}
              className={cn(
                "px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all duration-200",
                "hover:scale-[1.02] hover:shadow-md truncate",
                getPriorityColor(task.priority)
              )}
              title={task.title}
            >
              {task.title}
            </div>
          ))}
          
          {dayTasks.length > 3 && (
            <span className="text-xs text-muted-foreground block text-center pt-1">
              +{dayTasks.length - 3} autres
            </span>
          )}

          {dayTasks.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <span className="text-xs text-muted-foreground/50">—</span>
            </div>
          )}
        </div>

        {/* Add button on hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedDate(date);
            setIsAddingTask(true);
          }}
          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center hover:scale-110 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  const renderMonthDayCell = (date: Date) => {
    const dayTasks = getTasksForDate(date);
    const isCurrentDay = isToday(date);
    const isSelected = selectedDate && isSameDay(date, selectedDate);
    const isCurrentMonth = isSameMonth(date, currentDate);
    return (
      <div
        key={date.toISOString()}
        onClick={() => handleDayClick(date)}
        className={cn(
          "relative rounded-xl p-1.5 cursor-pointer group transition-all duration-200 min-h-[70px]",
          "hover:bg-muted/50",
          isCurrentDay && "ring-2 ring-primary ring-offset-1 ring-offset-background",
          isSelected && "bg-primary/10",
          !isCurrentMonth && "opacity-40"
        )}
      >
        {/* Date */}
        <div className="flex items-center justify-between mb-1">
          <span className={cn(
            "text-sm font-semibold",
            isCurrentDay ? "text-primary" : "text-foreground"
          )}>
            {format(date, 'd')}
          </span>
          
          {dayTasks.length > 0 && (
            <span className="text-[10px] font-medium text-muted-foreground">
              {dayTasks.length}
            </span>
          )}
        </div>

        {/* Task dots */}
        <div className="flex flex-wrap gap-0.5">
          {dayTasks.slice(0, 3).map((task) => (
            <div
              key={task.id}
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                task.priority === 'high' && "bg-destructive",
                task.priority === 'medium' && "bg-primary",
                task.priority === 'low' && "bg-success"
              )}
            />
          ))}
          {dayTasks.length > 3 && (
            <span className="text-[9px] text-muted-foreground">+{dayTasks.length - 3}</span>
          )}
        </div>

        {/* Add button on hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedDate(date);
            setIsAddingTask(true);
          }}
          className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
        >
          <Plus className="w-2.5 h-2.5" />
        </button>
      </div>
    );
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        className="soft-card p-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={goToPrev} className="rounded-xl h-9 w-9 hover:-translate-x-0.5 transition-transform">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            
            <h3 className="text-lg font-bold tracking-heading capitalize min-w-[140px] text-center">{currentMonthLabel}</h3>
            
            <Button variant="ghost" size="icon" onClick={goToNext} className="rounded-xl h-9 w-9 hover:translate-x-0.5 transition-transform">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={goToToday}
              className="rounded-xl text-xs h-8"
            >
              Aujourd'hui
            </Button>
            
            <div className="flex bg-muted rounded-xl p-0.5">
              <Button
                variant={viewMode === 'week' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('week')}
                className="rounded-lg text-xs px-2.5 h-7"
              >
                Semaine
              </Button>
              <Button
                variant={viewMode === 'month' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('month')}
                className="rounded-lg text-xs px-2.5 h-7"
              >
                Mois
              </Button>
            </div>
          </div>
        </div>

        {/* Calendar grid */}
        <AnimatePresence mode="wait">
          {viewMode === 'week' ? (
            <motion.div
              key="week"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-7 gap-2"
            >
              {weekDays.map(date => renderWeekDayCell(date))}
            </motion.div>
          ) : (
            <motion.div
              key="month"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 mb-1">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                  <div key={day} className="text-center text-[10px] font-medium text-muted-foreground py-1.5">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {paddedMonthDays.map(date => renderMonthDayCell(date))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selected date tasks panel */}
        <AnimatePresence>
          {selectedDate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 pt-6 border-t border-border"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold">
                  {format(selectedDate, 'EEEE d MMMM', { locale: fr })}
                </h4>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsAddingTask(true)}
                    className="rounded-xl"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Ajouter
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setSelectedDate(null)}
                    className="rounded-xl"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <ScrollArea className="max-h-48">
                <div className="space-y-2">
                  {getTasksForDate(selectedDate).map(task => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        task.priority === 'high' && "bg-destructive",
                        task.priority === 'medium' && "bg-primary",
                        task.priority === 'low' && "bg-success"
                      )} />
                      <span className="flex-1 font-medium text-sm">{task.title}</span>
                      {task.estimate_minutes && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {task.estimate_minutes}min
                        </span>
                      )}
                    </motion.div>
                  ))}
                  
                  {getTasksForDate(selectedDate).length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Aucune tâche prévue
                    </p>
                  )}
                </div>
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Add task dialog */}
      <Dialog open={isAddingTask} onOpenChange={setIsAddingTask}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nouvelle tâche</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Date</label>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                <span>{selectedDate && format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}</span>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Titre</label>
              <Input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Nom de la tâche..."
                className="rounded-xl"
                autoFocus
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Priorité</label>
              <Select value={newTaskPriority} onValueChange={(v: 'low' | 'medium' | 'high') => setNewTaskPriority(v)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">🟢 Basse</SelectItem>
                  <SelectItem value="medium">🟡 Moyenne</SelectItem>
                  <SelectItem value="high">🔴 Haute</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-2 pt-2">
              <Button 
                variant="outline" 
                onClick={() => setIsAddingTask(false)}
                className="flex-1 rounded-xl"
              >
                Annuler
              </Button>
              <Button 
                onClick={handleAddTask}
                disabled={!newTaskTitle.trim()}
                className="flex-1 rounded-xl"
              >
                Créer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
