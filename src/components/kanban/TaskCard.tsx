import { motion } from 'framer-motion';
import { Archive, ArchiveRestore, CalendarIcon, Clock, Play, Trash2 } from 'lucide-react';
import { Task, useDeleteTask, useArchiveTask } from '@/hooks/useData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { toast } from 'sonner';
import { format, isPast, isToday, isTomorrow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
  onClick?: () => void;
  isArchiveMode?: boolean;
}

const priorityConfig = {
  low: { label: 'Low', class: 'priority-low' },
  medium: { label: 'Med', class: 'priority-medium' },
  high: { label: 'High', class: 'priority-high' },
};

export function TaskCard({ task, isDragging, onClick, isArchiveMode = false }: TaskCardProps) {
  const deleteTask = useDeleteTask();
  const archiveTask = useArchiveTask();

  const handleStartTimer = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if ((window as any).focusFlow?.startSession) {
      (window as any).focusFlow.startSession(task.title, (task.estimate_minutes || 25) * 60, task.id);
    } else {
      toast.success('Focus session started', {
        description: `Working on: ${task.title}`,
      });
    }
  };

  const handleDelete = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    deleteTask.mutate(task.id);
  };

  const handleArchive = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    archiveTask.mutate({ id: task.id, is_archived: !task.is_archived });
  };

  // Helper for due date display
  const getDueDateInfo = () => {
    if (!task.due_date) return null;
    
    const dueDate = new Date(task.due_date);
    const isOverdue = isPast(dueDate) && !isToday(dueDate) && task.status !== 'done';
    const isDueToday = isToday(dueDate);
    const isDueTomorrow = isTomorrow(dueDate);
    
    let label = format(dueDate, 'd MMM', { locale: fr });
    if (isDueToday) label = "Aujourd'hui";
    if (isDueTomorrow) label = 'Demain';
    
    return { label, isOverdue, isDueToday };
  };

  const dueDateInfo = getDueDateInfo();

  const handleClick = (e: React.MouseEvent) => {
    // Only trigger click if not clicking on action buttons
    if (onClick) {
      onClick();
    }
  };

  const cardContent = (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{ 
        duration: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94],
        layout: { duration: 0.3 }
      }}
      whileHover={{ 
        y: -4, 
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      className={cn(
        'bg-card rounded-2xl p-4 shadow-soft border-0',
        'transition-all duration-300 ease-out cursor-pointer',
        'hover:shadow-soft-lg group',
        isArchiveMode ? 'opacity-75' : 'active:cursor-grabbing',
        isDragging && 'shadow-soft-lg scale-105 rotate-1 opacity-80 ring-2 ring-primary/30'
      )}
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h4 className="font-medium text-sm leading-tight line-clamp-2">
            {task.title}
          </h4>
          <div className="flex items-center gap-1.5 shrink-0">
            {task.is_archived && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                <Archive className="h-3 w-3 mr-1" />
                Archivée
              </Badge>
            )}
            <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
              <Badge
                variant="secondary"
                className={cn('text-xs px-2 py-0.5 transition-all duration-200', priorityConfig[task.priority].class)}
              >
                {priorityConfig[task.priority].label}
              </Badge>
            </motion.div>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {task.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Project tag */}
            {task.project && (
              <motion.div 
                className="flex items-center gap-1.5"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: task.project.color }}
                />
                <span className="text-xs text-muted-foreground">
                  {task.project.name}
                </span>
              </motion.div>
            )}

            {/* Estimate */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{task.estimate_minutes || 30}m</span>
            </div>

            {/* Due Date */}
            {dueDateInfo && (
              <div className={cn(
                "flex items-center gap-1 text-xs",
                dueDateInfo.isOverdue && "text-destructive font-medium",
                dueDateInfo.isDueToday && !dueDateInfo.isOverdue && "text-warning font-medium",
                !dueDateInfo.isOverdue && !dueDateInfo.isDueToday && "text-muted-foreground"
              )}>
                <CalendarIcon className="h-3 w-3" />
                <span>{dueDateInfo.label}</span>
              </div>
            )}
          </div>

          {/* Actions - hidden in archive mode */}
          {!isArchiveMode && (
            <motion.div 
              className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300"
              initial={{ x: 10 }}
              animate={{ x: 0 }}
            >
              <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-muted-foreground hover:bg-muted rounded-xl"
                  onClick={(e) => { e.stopPropagation(); handleArchive(); }}
                  onPointerDown={(e) => e.stopPropagation()}
                  title="Archiver"
                >
                  <Archive className="h-3 w-3" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10 rounded-xl"
                  onClick={handleDelete}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 hover:bg-primary hover:text-primary-foreground rounded-xl"
                  onClick={handleStartTimer}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <Play className="h-3 w-3" />
                </Button>
              </motion.div>
            </motion.div>
          )}

          {/* Restore button in archive mode */}
          {isArchiveMode && (
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                size="sm"
                variant="outline"
                className="h-7 gap-1.5 text-xs rounded-xl"
                onClick={(e) => { e.stopPropagation(); handleArchive(); }}
              >
                <ArchiveRestore className="h-3 w-3" />
                Restaurer
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );

  // Don't show context menu in archive mode
  if (isArchiveMode) {
    return cardContent;
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {cardContent}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuItem onClick={handleClick}>
          Ouvrir les détails
        </ContextMenuItem>
        <ContextMenuItem onClick={handleStartTimer}>
          <Play className="h-4 w-4 mr-2" />
          Démarrer le focus
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => handleArchive()}>
          <Archive className="h-4 w-4 mr-2" />
          Archiver
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => handleDelete()}
          className="text-destructive focus:text-destructive"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Supprimer
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
