import { useState, useCallback, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  UniqueIdentifier,
  MeasuringStrategy,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useTasks, useUpdateTask, TaskStatus, Task, useProjects } from '@/hooks/useData';
import { useAllTaskTags } from '@/hooks/useTags';
import { useTaskFilters } from '@/hooks/useTaskFilters';
import { useNotifications } from '@/hooks/useNotifications';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { TaskFilters } from './TaskFilters';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/useLanguage';

const measuring = {
  droppable: {
    strategy: MeasuringStrategy.Always,
  },
};

export function KanbanBoard() {
  const { t } = useLanguage();
  
  const columns: { id: TaskStatus; title: string; color: string }[] = [
    { id: 'todo', title: t('kanban.todo'), color: 'muted' },
    { id: 'in-progress', title: t('kanban.inProgress'), color: 'warning' },
    { id: 'done', title: t('kanban.done'), color: 'success' },
  ];

  // Fetch all tasks including archived for filtering
  const { data: allTasks = [], isLoading } = useTasks({ includeArchived: true });
  const { data: projects = [] } = useProjects();
  const { data: taskTagsMap = {} } = useAllTaskTags();
  const updateTask = useUpdateTask();
  const { createNotification } = useNotifications();
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  
  // Use filters hook with task tags map for tag filtering
  const { filters, setFilters, filteredTasks } = useTaskFilters(allTasks, taskTagsMap);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Memoized task groupings by status using filtered tasks
  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      'todo': [],
      'in-progress': [],
      'done': [],
    };
    
    filteredTasks.forEach((task) => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    });
    
    return grouped;
  }, [filteredTasks]);

  // Get all task IDs for the sortable context
  const taskIds = useMemo(() => filteredTasks.map((t) => t.id), [filteredTasks]);

  const activeTask = useMemo(() => {
    if (!activeId) return null;
    return allTasks.find((task) => task.id === activeId) ?? null;
  }, [activeId, allTasks]);

  const findContainer = useCallback(
    (id: UniqueIdentifier): TaskStatus | null => {
      // Check if the id is a column id
      if (columns.some((col) => col.id === id)) {
        return id as TaskStatus;
      }

      // Find which column contains this task
      const task = allTasks.find((t) => t.id === id);
      return task?.status ?? null;
    },
    [allTasks, columns]
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id);
  }, []);

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeContainer = findContainer(active.id);
      const overContainer = findContainer(over.id);

      if (!activeContainer || !overContainer || activeContainer === overContainer) {
        return;
      }

      // Task is being moved to a different column
      const activeTaskItem = allTasks.find((t) => t.id === active.id);
      if (activeTaskItem && activeTaskItem.status !== overContainer) {
        // Optimistically update the UI by triggering a mutation
        // This provides immediate visual feedback
      }
    },
    [findContainer, allTasks]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveId(null);

      // Don't allow dragging in archive mode
      if (filters.showArchived) return;

      if (!over) return;

      const activeContainer = findContainer(active.id);
      const overContainer = findContainer(over.id);

      if (!activeContainer || !overContainer) return;

      const activeTaskItem = allTasks.find((t) => t.id === active.id);
      if (!activeTaskItem) return;

      // Determine the new status and position
      const tasksInTargetColumn = tasksByStatus[overContainer];
      let newPosition = 0;

      if (active.id !== over.id) {
        // If dropping on another task, calculate position
        const overIndex = tasksInTargetColumn.findIndex((t) => t.id === over.id);
        if (overIndex >= 0) {
          newPosition = overIndex;
        } else {
          // Dropping directly on the column (empty area)
          newPosition = tasksInTargetColumn.length;
        }
      }

      // Only update if something changed
      if (activeTaskItem.status !== overContainer || activeTaskItem.position !== newPosition) {
        updateTask.mutate({
          id: activeTaskItem.id,
          status: overContainer,
          position: newPosition,
        });

        if (activeTaskItem.status !== overContainer) {
          const targetColumn = columns.find(c => c.id === overContainer);
          toast.success(t('tasks.moved'), {
            description: `"${activeTaskItem.title}" ${t('tasks.movedTo')} ${targetColumn?.title || overContainer}`,
          });

          // Create an in-app notification when a task is completed
          if (overContainer === 'done') {
            createNotification({
              type: 'info',
              title: `✅ ${t('tasks.completed')}`,
              message: `"${activeTaskItem.title}" ${t('tasks.completedMsg')}`,
              link: '/tasks',
            });
          }
        }
      }
    },
    [findContainer, allTasks, tasksByStatus, updateTask, filters.showArchived, createNotification, columns, t]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      {/* Filters Header */}
      <TaskFilters
        filters={filters}
        onFiltersChange={setFilters}
        projects={projects}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        measuring={measuring}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide"
        >
          <SortableContext items={columns.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                id={column.id}
                title={column.title}
                tasks={tasksByStatus[column.id]}
                color={column.color}
                isArchiveMode={filters.showArchived}
              />
            ))}
          </SortableContext>
        </motion.div>

        <DragOverlay dropAnimation={{ duration: 200, easing: 'ease' }}>
          {activeTask && <TaskCard task={activeTask} isDragging />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
