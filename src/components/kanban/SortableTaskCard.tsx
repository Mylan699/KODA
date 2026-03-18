import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Task } from '@/hooks/useData';
import { TaskCard } from './TaskCard';
import { TaskDetailModal } from './TaskDetailModal';

export interface SortableTaskCardProps {
  task: Task;
  isArchiveMode?: boolean;
}

export function SortableTaskCard({ task, isArchiveMode = false }: SortableTaskCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      task,
    },
    disabled: isArchiveMode,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    zIndex: isDragging ? 50 : 'auto',
  };

  const handleClick = () => {
    if (!isDragging) {
      setModalOpen(true);
    }
  };

  return (
    <>
      <motion.div 
        ref={setNodeRef} 
        style={style} 
        {...(isArchiveMode ? {} : { ...attributes, ...listeners })}
        animate={{ 
          scale: isDragging ? 1.03 : 1,
          rotate: isDragging ? 2 : 0,
          boxShadow: isDragging 
            ? '0 20px 40px -10px rgba(0,0,0,0.15)' 
            : '0 0 0 0 rgba(0,0,0,0)'
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <TaskCard task={task} isDragging={isDragging} onClick={handleClick} isArchiveMode={isArchiveMode} />
      </motion.div>
      <TaskDetailModal task={task} open={modalOpen} onOpenChange={setModalOpen} isArchiveMode={isArchiveMode} />
    </>
  );
}
