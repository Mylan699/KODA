import { useState } from 'react';
import { Plus, Pencil, Trash2, Tag as TagIcon, X, Check } from 'lucide-react';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTags, useCreateTag, useUpdateTag, useDeleteTag, Tag } from '@/hooks/useTags';
import { cn } from '@/lib/utils';

const TAG_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#3b82f6', // blue
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#6b7280', // gray
];

const tagSchema = z.object({
  name: z.string().trim().min(1, 'Le nom est requis').max(30, 'Max 30 caractères'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur invalide'),
});

interface TagManagerProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function TagManager({ trigger, open: controlledOpen, onOpenChange }: TagManagerProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const { data: tags = [], isLoading } = useTags();
  const createTag = useCreateTag();
  const updateTag = useUpdateTag();
  const deleteTag = useDeleteTag();

  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setNewTagName('');
    setNewTagColor(TAG_COLORS[0]);
    setEditingTag(null);
    setErrors({});
  };

  const handleCreate = () => {
    const result = tagSchema.safeParse({ name: newTagName, color: newTagColor });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    createTag.mutate(
      { name: newTagName.trim(), color: newTagColor },
      { onSuccess: resetForm }
    );
  };

  const handleUpdate = () => {
    if (!editingTag) return;
    
    const result = tagSchema.safeParse({ name: newTagName, color: newTagColor });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    updateTag.mutate(
      { id: editingTag.id, name: newTagName.trim(), color: newTagColor },
      { onSuccess: resetForm }
    );
  };

  const handleDelete = (tag: Tag) => {
    if (confirm(`Supprimer le tag "${tag.name}" ? Il sera retiré de toutes les tâches.`)) {
      deleteTag.mutate(tag.id);
    }
  };

  const startEditing = (tag: Tag) => {
    setEditingTag(tag);
    setNewTagName(tag.name);
    setNewTagColor(tag.color);
    setErrors({});
  };

  const cancelEditing = () => {
    resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TagIcon className="h-5 w-5" />
            Gérer les tags
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Create/Edit Form */}
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div className="space-y-2">
              <Label htmlFor="tag-name">
                {editingTag ? 'Modifier le tag' : 'Nouveau tag'}
              </Label>
              <Input
                id="tag-name"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Nom du tag..."
                maxLength={30}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Couleur</Label>
              <div className="flex flex-wrap gap-2">
                {TAG_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewTagColor(color)}
                    className={cn(
                      'w-7 h-7 rounded-full transition-all',
                      newTagColor === color && 'ring-2 ring-offset-2 ring-offset-background ring-primary scale-110'
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {editingTag ? (
                <>
                  <Button
                    size="sm"
                    onClick={handleUpdate}
                    disabled={updateTag.isPending}
                    className="gap-1"
                  >
                    <Check className="h-4 w-4" />
                    Enregistrer
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={cancelEditing}
                  >
                    Annuler
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  onClick={handleCreate}
                  disabled={createTag.isPending || !newTagName.trim()}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Créer
                </Button>
              )}
            </div>
          </div>

          {/* Tags List */}
          <div className="space-y-2">
            <Label className="text-muted-foreground">Tags existants ({tags.length})</Label>
            <ScrollArea className="h-[200px] pr-4">
              {tags.length === 0 ? (
                <div className="text-center text-muted-foreground text-sm py-8">
                  Aucun tag créé
                </div>
              ) : (
                <div className="space-y-2">
                  {tags.map((tag) => (
                    <div
                      key={tag.id}
                      className={cn(
                        'flex items-center justify-between p-2 rounded-lg border',
                        editingTag?.id === tag.id && 'bg-accent border-primary'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{ backgroundColor: tag.color }}
                        />
                        <span className="text-sm font-medium">{tag.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0"
                          onClick={() => startEditing(tag)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(tag)}
                          disabled={deleteTag.isPending}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
