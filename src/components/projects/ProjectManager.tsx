import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Folder, Check, X } from 'lucide-react';
import { z } from 'zod';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Project, useProjects, useCreateProject, useUpdateProject, useDeleteProject } from '@/hooks/useData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const projectSchema = z.object({
  name: z.string().trim().min(1, 'Le nom est requis').max(50, 'Le nom est trop long'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Couleur invalide'),
});

const colorPresets = [
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#14b8a6', // Teal
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#64748b', // Slate
  '#78716c', // Stone
];

interface ProjectManagerProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ProjectManager({ trigger, open: controlledOpen, onOpenChange: controlledOnOpenChange }: ProjectManagerProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  // Support both controlled and uncontrolled modes
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  
  const setOpen = (newOpen: boolean) => {
    if (isControlled) {
      controlledOnOpenChange?.(newOpen);
    } else {
      setInternalOpen(newOpen);
    }
  };
  
  const { data: projects = [], isLoading } = useProjects();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Folder className="h-4 w-4 mr-2" />
            Projets
          </Button>
        )}
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[450px] p-0">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            Gestion des projets
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100vh-100px)]">
          {/* Create new project */}
          <div className="px-6 pb-4">
            <CreateProjectForm
              onCreated={() => {
                // Project created successfully
              }}
            />
          </div>

          <Separator />

          {/* Projects list */}
          <ScrollArea className="flex-1 px-6">
            <div className="py-4 space-y-2">
              {isLoading ? (
                <div className="text-center text-muted-foreground py-8">
                  Chargement...
                </div>
              ) : projects.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  Aucun projet créé
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {projects.map((project) => (
                    <ProjectItem key={project.id} project={project} />
                  ))}
                </AnimatePresence>
              )}
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function CreateProjectForm({ onCreated }: { onCreated: () => void }) {
  const createProject = useCreateProject();
  const [name, setName] = useState('');
  const [color, setColor] = useState(colorPresets[0]);
  const [error, setError] = useState('');

  const handleCreate = () => {
    const result = projectSchema.safeParse({ name, color });
    if (!result.success) {
      setError(result.error.errors[0]?.message || 'Erreur de validation');
      return;
    }

    createProject.mutate(
      { name: name.trim(), color },
      {
        onSuccess: () => {
          setName('');
          setColor(colorPresets[0]);
          setError('');
          onCreated();
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCreate();
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Nouveau projet</Label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              placeholder="Nom du projet..."
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              onKeyDown={handleKeyDown}
              className="pr-10"
            />
            <div
              className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-background shadow-sm"
              style={{ backgroundColor: color }}
            />
          </div>
          <Button
            size="icon"
            onClick={handleCreate}
            disabled={createProject.isPending || !name.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      {/* Color picker */}
      <div className="flex flex-wrap gap-2">
        {colorPresets.map((presetColor) => (
          <button
            key={presetColor}
            type="button"
            onClick={() => setColor(presetColor)}
            className={cn(
              'w-6 h-6 rounded-full transition-all hover:scale-110',
              color === presetColor && 'ring-2 ring-offset-2 ring-primary'
            )}
            style={{ backgroundColor: presetColor }}
          />
        ))}
      </div>
    </div>
  );
}

function ProjectItem({ project }: { project: Project }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(project.name);
  const [editColor, setEditColor] = useState(project.color);
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const handleSave = () => {
    const result = projectSchema.safeParse({ name: editName, color: editColor });
    if (!result.success) {
      toast.error(result.error.errors[0]?.message || 'Erreur de validation');
      return;
    }

    updateProject.mutate(
      { id: project.id, name: editName.trim(), color: editColor },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
      }
    );
  };

  const handleCancel = () => {
    setEditName(project.name);
    setEditColor(project.color);
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteProject.mutate(project.id);
  };

  if (isEditing) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="p-3 rounded-lg border bg-card space-y-3"
      >
        <div className="flex gap-2">
          <Input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            autoFocus
            className="flex-1"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {colorPresets.map((presetColor) => (
            <button
              key={presetColor}
              type="button"
              onClick={() => setEditColor(presetColor)}
              className={cn(
                'w-5 h-5 rounded-full transition-all hover:scale-110',
                editColor === presetColor && 'ring-2 ring-offset-2 ring-primary'
              )}
              style={{ backgroundColor: presetColor }}
            />
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={handleCancel}>
            <X className="h-4 w-4 mr-1" />
            Annuler
          </Button>
          <Button size="sm" onClick={handleSave} disabled={updateProject.isPending}>
            <Check className="h-4 w-4 mr-1" />
            Enregistrer
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
    >
      <div
        className="w-4 h-4 rounded-full shrink-0"
        style={{ backgroundColor: project.color }}
      />
      <span className="flex-1 font-medium truncate">{project.name}</span>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setIsEditing(true)}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:bg-destructive/10"
          onClick={handleDelete}
          disabled={deleteProject.isPending}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
