import { useState } from 'react';
import { CalendarIcon, Clock, Flag, Folder, Plus, Tag } from 'lucide-react';
import { z } from 'zod';
import { format } from 'date-fns';
import { fr, enUS, es } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Calendar } from '@/components/ui/calendar';
import { Separator } from '@/components/ui/separator';
import { TaskStatus, TaskPriority, useCreateTask, useProjects } from '@/hooks/useData';
import { useSetTaskTags } from '@/hooks/useTags';
import { TagSelector } from '@/components/tags/TagSelector';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/useLanguage';

interface CreateTaskModalProps {
  status: TaskStatus;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateTaskModal({ status, trigger, open: controlledOpen, onOpenChange: controlledOnOpenChange }: CreateTaskModalProps) {
  const { t, language } = useLanguage();
  const [internalOpen, setInternalOpen] = useState(false);
  
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  
  const setOpen = (newOpen: boolean) => {
    if (isControlled) {
      controlledOnOpenChange?.(newOpen);
    } else {
      setInternalOpen(newOpen);
    }
  };
  
  const createTask = useCreateTask();
  const setTaskTags = useSetTaskTags();
  const { data: projects = [] } = useProjects();

  const priorityOptions: { value: TaskPriority; label: string; color: string }[] = [
    { value: 'low', label: t('newTask.low'), color: 'bg-success' },
    { value: 'medium', label: t('newTask.medium'), color: 'bg-warning' },
    { value: 'high', label: t('newTask.high'), color: 'bg-destructive' },
  ];

  const createTaskSchema = z.object({
    title: z.string().trim().min(1, t('modal.titleRequired')).max(200, t('modal.titleTooLong')),
    description: z.string().max(2000, t('modal.descTooLong')).optional(),
    priority: z.enum(['low', 'medium', 'high']),
    estimate_minutes: z.number().min(1).max(480),
    project_id: z.string().uuid().nullable().optional(),
    due_date: z.date().nullable().optional(),
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    estimate_minutes: 30,
    project_id: null as string | null,
    due_date: null as Date | null,
    due_time: '12:00',
    tag_ids: [] as string[],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const getLocale = () => {
    switch (language) {
      case 'fr': return fr;
      case 'es': return es;
      default: return enUS;
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      estimate_minutes: 30,
      project_id: null,
      due_date: null,
      due_time: '12:00',
      tag_ids: [],
    });
    setErrors({});
  };

  const handleCreate = () => {
    const result = createTaskSchema.safeParse(formData);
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

    let dueDateTime: string | null = null;
    if (formData.due_date) {
      const [hours, minutes] = formData.due_time.split(':').map(Number);
      const dateWithTime = new Date(formData.due_date);
      dateWithTime.setHours(hours, minutes, 0, 0);
      dueDateTime = dateWithTime.toISOString();
    }

    createTask.mutate(
      {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        status,
        priority: formData.priority,
        estimate_minutes: formData.estimate_minutes,
        project_id: formData.project_id || undefined,
        due_date: dueDateTime,
      },
      {
        onSuccess: (task) => {
          // Assign tags to the created task if any
          if (formData.tag_ids.length > 0 && task?.id) {
            setTaskTags.mutate({ taskId: task.id, tagIds: formData.tag_ids });
          }
          resetForm();
          setOpen(false);
        },
      }
    );
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      resetForm();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('newTask.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">{t('newTask.taskTitle')} *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={t('newTask.placeholder')}
              autoFocus
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">{t('modal.description')}</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={t('modal.addDetails')}
              className="min-h-[80px] resize-none"
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          <Separator />

          {/* Properties Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Flag className="h-3.5 w-3.5 text-muted-foreground" />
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
                        <div className={cn('w-2 h-2 rounded-full', option.color)} />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Estimate */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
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

            {/* Due Date */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                {t('modal.dueDate')}
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.due_date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.due_date ? format(formData.due_date, "PPP", { locale: getLocale() }) : t('modal.chooseDate')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.due_date || undefined}
                    onSelect={(date) => setFormData({ ...formData, due_date: date || null })}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Due Time */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                {t('modal.dueTime')}
              </Label>
              <Input
                type="time"
                value={formData.due_time}
                onChange={(e) => setFormData({ ...formData, due_time: e.target.value })}
                disabled={!formData.due_date}
                className={cn(!formData.due_date && "opacity-50")}
              />
            </div>

            {/* Project */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Folder className="h-3.5 w-3.5 text-muted-foreground" />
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

            {/* Tags */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                {t('modal.tags')}
              </Label>
              <TagSelector
                selectedTagIds={formData.tag_ids}
                onTagsChange={(tagIds) => setFormData({ ...formData, tag_ids: tagIds })}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              {t('newTask.cancel')}
            </Button>
            <Button onClick={handleCreate} disabled={createTask.isPending}>
              <Plus className="h-4 w-4 mr-2" />
              {t('newTask.create')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
