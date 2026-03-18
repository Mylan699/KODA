import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Calendar, CalendarIcon, Flag, Folder, Save, Trash2, Archive, ArchiveRestore } from 'lucide-react';
import { z } from 'zod';
import { format, isPast, isToday } from 'date-fns';
import { fr, enUS, es } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Task, TaskStatus, TaskPriority, useUpdateTask, useDeleteTask, useProjects, useArchiveTask } from '@/hooks/useData';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/useLanguage';

interface TaskDetailModalProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isArchiveMode?: boolean;
}

export function TaskDetailModal({ task, open, onOpenChange, isArchiveMode = false }: TaskDetailModalProps) {
  const { t, language } = useLanguage();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const archiveTask = useArchiveTask();
  const { data: projects = [] } = useProjects();
  const { createNotification } = useNotifications();

  const priorityOptions: { value: TaskPriority; label: string; color: string }[] = [
    { value: 'low', label: t('newTask.low'), color: 'bg-success/20 text-success' },
    { value: 'medium', label: t('newTask.medium'), color: 'bg-warning/20 text-warning' },
    { value: 'high', label: t('newTask.high'), color: 'bg-destructive/20 text-destructive' },
  ];

  const statusOptions: { value: TaskStatus; label: string }[] = [
    { value: 'todo', label: t('kanban.todo') },
    { value: 'in-progress', label: t('kanban.inProgress') },
    { value: 'done', label: t('kanban.done') },
  ];

  const taskSchema = z.object({
    title: z.string().trim().min(1, t('modal.titleRequired')).max(200, t('modal.titleTooLong')),
    description: z.string().max(2000, t('modal.descTooLong')).optional(),
    status: z.enum(['todo', 'in-progress', 'done']),
    priority: z.enum(['low', 'medium', 'high']),
    estimate_minutes: z.number().min(1).max(480).optional(),
    project_id: z.string().uuid().nullable().optional(),
    due_date: z.date().nullable().optional(),
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo' as TaskStatus,
    priority: 'medium' as TaskPriority,
    estimate_minutes: 30,
    project_id: null as string | null,
    due_date: null as Date | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDeleting, setIsDeleting] = useState(false);

  const getLocale = () => {
    switch (language) {
      case 'fr': return fr;
      case 'es': return es;
      default: return enUS;
    }
  };

  const handleArchive = () => {
    if (!task) return;
    archiveTask.mutate({ id: task.id, is_archived: !task.is_archived }, {
      onSuccess: () => onOpenChange(false),
    });
  };

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        estimate_minutes: task.estimate_minutes || 30,
        project_id: task.project_id,
        due_date: task.due_date ? new Date(task.due_date) : null,
      });
      setErrors({});
    }
  }, [task]);

  const handleSave = () => {
    if (!task) return;

    const result = taskSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    updateTask.mutate(
      {
        id: task.id,
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        status: formData.status,
        priority: formData.priority,
        estimate_minutes: formData.estimate_minutes,
        project_id: formData.project_id,
        due_date: formData.due_date ? format(formData.due_date, 'yyyy-MM-dd') : null,
      },
      {
        onSuccess: () => {
          toast.success(t('modal.taskUpdated'));

          if (task.status !== 'done' && formData.status === 'done') {
            createNotification({
              type: 'info',
              title: `✅ ${t('tasks.completed')}`,
              message: `"${formData.title.trim()}" ${t('tasks.completedMsg')}`,
              link: '/tasks',
            });
          }

          onOpenChange(false);
        },
      }
    );
  };

  const handleDelete = () => {
    if (!task) return;

    setIsDeleting(true);
    deleteTask.mutate(task.id, {
      onSuccess: () => {
        onOpenChange(false);
      },
      onSettled: () => {
        setIsDeleting(false);
      },
    });
  };

  const currentPriority = priorityOptions.find((p) => p.value === formData.priority);
  const isOverdue = formData.due_date && isPast(formData.due_date) && !isToday(formData.due_date) && formData.status !== 'done';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-1">
              <DialogTitle className="sr-only">{t('modal.taskDetails')}</DialogTitle>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="text-lg font-semibold border-none p-0 h-auto focus-visible:ring-0 bg-transparent"
                placeholder={t('modal.taskTitlePlaceholder')}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title}</p>
              )}
            </div>
            <Badge className={cn('shrink-0', currentPriority?.color)}>
              {currentPriority?.label}
            </Badge>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* Description */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs uppercase tracking-wide">
              {t('modal.description')}
            </Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={t('modal.addDescription')}
              className="min-h-[100px] resize-none"
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          <Separator />

          {/* Properties Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Status */}
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Flag className="h-3 w-3" />
                {t('modal.status')}
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value: TaskStatus) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Flag className="h-3 w-3" />
                {t('newTask.priority')}
              </Label>
              <Select
                value={formData.priority}
                onValueChange={(value: TaskPriority) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <div className={cn('w-2 h-2 rounded-full', option.color.split(' ')[0])} />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Estimate */}
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Clock className="h-3 w-3" />
                {t('modal.estimate')}
              </Label>
              <Input
                type="number"
                min={1}
                max={480}
                value={formData.estimate_minutes}
                onChange={(e) => setFormData({ ...formData, estimate_minutes: parseInt(e.target.value) || 30 })}
              />
            </div>

            {/* Project */}
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Folder className="h-3 w-3" />
                {t('modal.project')}
              </Label>
              <Select
                value={formData.project_id || 'none'}
                onValueChange={(value) => setFormData({ ...formData, project_id: value === 'none' ? null : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('modal.noProject')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('modal.noProject')}</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Due Date */}
            <div className="space-y-2 col-span-2">
              <Label className={cn(
                "text-xs uppercase tracking-wide flex items-center gap-1.5",
                isOverdue ? "text-destructive" : "text-muted-foreground"
              )}>
                <CalendarIcon className="h-3 w-3" />
                {t('modal.dueDate')}
                {isOverdue && <Badge variant="destructive" className="text-[10px] px-1.5 py-0">{t('modal.overdue')}</Badge>}
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.due_date && "text-muted-foreground",
                      isOverdue && "border-destructive text-destructive"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.due_date ? format(formData.due_date, "PPP", { locale: getLocale() }) : t('modal.chooseDate')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={formData.due_date || undefined}
                    onSelect={(date) => setFormData({ ...formData, due_date: date || null })}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Metadata */}
          {task && (
            <>
              <Separator />
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3 w-3" />
                  {t('modal.createdOn')} {format(new Date(task.created_at), 'dd/MM/yyyy')}
                </div>
                {task.updated_at !== task.created_at && (
                  <div className="flex items-center gap-1.5">
                    {t('modal.modifiedOn')} {format(new Date(task.updated_at), 'dd/MM/yyyy')}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-4 bg-muted/30 border-t">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleDelete}
              disabled={isDeleting || updateTask.isPending || isArchiveMode}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t('modal.delete')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleArchive}
              disabled={archiveTask.isPending}
            >
              {task?.is_archived ? (
                <>
                  <ArchiveRestore className="h-4 w-4 mr-2" />
                  {t('modal.restore')}
                </>
              ) : (
                <>
                  <Archive className="h-4 w-4 mr-2" />
                  {t('modal.archive')}
                </>
              )}
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              {isArchiveMode ? t('tasks.close') : t('newTask.cancel')}
            </Button>
            {!isArchiveMode && (
              <Button size="sm" onClick={handleSave} disabled={updateTask.isPending}>
                <Save className="h-4 w-4 mr-2" />
                {t('modal.save')}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
