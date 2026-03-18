import { useState, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { ProjectManager } from '@/components/projects/ProjectManager';
import { CreateTaskModal } from '@/components/kanban/CreateTaskModal';
import { KeyboardShortcutsHelp } from '@/components/ui/keyboard-shortcuts-help';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { TaskStatus } from '@/hooks/useData';
import { motion } from 'framer-motion';
import { Folder, Keyboard, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useLanguage } from '@/hooks/useLanguage';

const Tasks = () => {
  const { t } = useLanguage();
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [quickCreateStatus, setQuickCreateStatus] = useState<TaskStatus | null>(null);
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState(false);

  const openQuickCreate = useCallback((status: TaskStatus) => {
    setQuickCreateStatus(status);
  }, []);

  const shortcuts = [
    {
      key: 'n',
      altKey: true,
      action: () => openQuickCreate('todo'),
      description: t('tasks.newTask'),
    },
    {
      key: 'p',
      altKey: true,
      action: () => setProjectsOpen(true),
      description: t('tasks.openProjects'),
    },
    {
      key: '1',
      action: () => openQuickCreate('todo'),
      description: t('tasks.createInTodo'),
    },
    {
      key: '2',
      action: () => openQuickCreate('in-progress'),
      description: t('tasks.createInProgress'),
    },
    {
      key: '3',
      action: () => openQuickCreate('done'),
      description: t('tasks.createInDone'),
    },
    {
      key: ',',
      action: () => setShortcutsHelpOpen(true),
      description: t('tasks.shortcuts'),
    },
    {
      key: 'Escape',
      action: () => {
        setShortcutsHelpOpen(false);
        setQuickCreateStatus(null);
      },
      description: t('tasks.close'),
    },
  ];

  useKeyboardShortcuts(shortcuts);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-heading">{t('tasks.title')}</h1>
            <p className="text-muted-foreground mt-1">
              {t('tasks.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground rounded-full"
                    onClick={() => setShortcutsHelpOpen(true)}
                  >
                    <Keyboard className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t('tasks.keyboardShortcuts')} (?)</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <CreateTaskModal
              status="todo"
              trigger={
                <Button variant="outline" size="sm" className="gap-2 rounded-full">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tasks.newTask')}</span>
                  <kbd className="hidden sm:inline-flex ml-1 px-1.5 py-0.5 text-[10px] font-medium bg-muted rounded-full">
                    Alt+N
                  </kbd>
                </Button>
              }
            />

            <ProjectManager
              trigger={
                <Button variant="outline" size="sm" className="gap-2 rounded-full">
                  <Folder className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tasks.projects')}</span>
                  <kbd className="hidden sm:inline-flex ml-1 px-1.5 py-0.5 text-[10px] font-medium bg-muted rounded-full">
                    Alt+P
                  </kbd>
                </Button>
              }
              open={projectsOpen}
              onOpenChange={setProjectsOpen}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <KanbanBoard />
        </motion.div>

        {/* Keyboard shortcuts hints */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs text-muted-foreground/60"
        >
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded-full border bg-muted/50 text-[10px]">Alt+N</kbd>
            <span>{t('tasks.newTask')}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded-full border bg-muted/50 text-[10px]">1</kbd>
            <kbd className="px-1.5 py-0.5 rounded-full border bg-muted/50 text-[10px]">2</kbd>
            <kbd className="px-1.5 py-0.5 rounded-full border bg-muted/50 text-[10px]">3</kbd>
            <span>{t('tasks.createByColumn')}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded-full border bg-muted/50 text-[10px]">Alt+P</kbd>
            <span>{t('tasks.projects')}</span>
          </span>
          <button
            onClick={() => setShortcutsHelpOpen(true)}
            className="flex items-center gap-1.5 hover:text-muted-foreground transition-colors"
          >
            <kbd className="px-1.5 py-0.5 rounded-full border bg-muted/50 text-[10px]">,</kbd>
            <span>{t('tasks.shortcuts')}</span>
          </button>
        </motion.div>
      </div>

      {/* Quick create modal triggered by keyboard */}
      <CreateTaskModal
        status={quickCreateStatus || 'todo'}
        trigger={<span className="hidden" />}
        open={quickCreateStatus !== null}
        onOpenChange={(newOpen) => {
          if (!newOpen) setQuickCreateStatus(null);
        }}
      />

      {/* Keyboard shortcuts help */}
      <KeyboardShortcutsHelp
        open={shortcutsHelpOpen}
        onOpenChange={setShortcutsHelpOpen}
      />
    </DashboardLayout>
  );
};

export default Tasks;
