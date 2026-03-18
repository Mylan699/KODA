import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Task, TaskStatus } from '@/hooks/useData';
import { SortableTaskCard } from './SortableTaskCard';
import { CreateTaskModal } from './CreateTaskModal';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
  isArchiveMode?: boolean;
}

const columnConfig: Record<TaskStatus, { bg: string; border: string; dot: string; hoverBg: string }> = {
  'todo': {
    bg: 'bg-muted/30',
    border: 'border-muted/50',
    dot: 'bg-muted-foreground',
    hoverBg: 'hover:bg-muted/40',
  },
  'in-progress': {
    bg: 'bg-warning/5',
    border: 'border-warning/20',
    dot: 'bg-warning',
    hoverBg: 'hover:bg-warning/10',
  },
  'done': {
    bg: 'bg-success/5',
    border: 'border-success/20',
    dot: 'bg-success',
    hoverBg: 'hover:bg-success/10',
  },
};

export function KanbanColumn({ id, title, tasks, isArchiveMode = false }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const config = columnConfig[id];

  // Get task IDs for the sortable context
  const taskIds = tasks.map((task) => task.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        ease: [0.25, 0.46, 0.45, 0.94],
        delay: id === 'todo' ? 0 : id === 'in-progress' ? 0.1 : 0.2
      }}
      className="flex-1 min-w-[300px] max-w-[400px]"
    >
      {/* Column header */}
      <motion.div 
        className="flex items-center justify-between mb-4"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        <div className="flex items-center gap-2">
          <motion.div 
            className={cn('w-2.5 h-2.5 rounded-full', config.dot)}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          <h3 className="font-semibold text-sm">{title}</h3>
          <motion.span 
            className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full"
            key={tasks.length}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          >
            {tasks.length}
          </motion.span>
        </div>
        {!isArchiveMode && (
          <CreateTaskModal
            status={id}
            trigger={
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground rounded-xl group transition-transform duration-200 hover:scale-110 active:scale-95"
              >
                <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
              </Button>
            }
          />
        )}
      </motion.div>

      {/* Column content */}
      <motion.div
        ref={setNodeRef}
        layout
        className={cn(
          'rounded-2xl p-4 min-h-[500px] border transition-all duration-300',
          config.bg,
          config.border,
          config.hoverBg,
          isOver && 'ring-2 ring-primary/40 bg-primary/10 scale-[1.01]'
        )}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {tasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  transition={{ 
                    delay: index * 0.03,
                    duration: 0.3,
                    ease: [0.25, 0.46, 0.45, 0.94]
                  }}
                >
                  <SortableTaskCard task={task} isArchiveMode={isArchiveMode} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </SortableContext>

        {tasks.length === 0 && (
          <motion.div 
            className="flex items-center justify-center h-32 text-muted-foreground text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <p>Aucune tâche</p>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
