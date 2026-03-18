import { useState } from 'react';
import { Check, Plus, Tag as TagIcon, X } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useTags, useCreateTag, Tag } from '@/hooks/useTags';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/lib/utils';

interface TagSelectorProps {
  selectedTagIds: string[];
  onTagsChange: (tagIds: string[]) => void;
  disabled?: boolean;
}

const QUICK_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'
];

export function TagSelector({ selectedTagIds, onTagsChange, disabled }: TagSelectorProps) {
  const { t } = useLanguage();
  const { data: tags = [] } = useTags();
  const createTag = useCreateTag();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newTagColor, setNewTagColor] = useState(QUICK_COLORS[0]);

  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedTags = tags.filter(tag => selectedTagIds.includes(tag.id));

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagsChange(selectedTagIds.filter(id => id !== tagId));
    } else {
      onTagsChange([...selectedTagIds, tagId]);
    }
  };

  const handleCreateTag = () => {
    if (!search.trim()) return;
    
    createTag.mutate(
      { name: search.trim(), color: newTagColor },
      {
        onSuccess: (newTag) => {
          onTagsChange([...selectedTagIds, newTag.id]);
          setSearch('');
          setIsCreating(false);
        },
      }
    );
  };

  const removeTag = (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onTagsChange(selectedTagIds.filter(id => id !== tagId));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "min-h-[36px] h-auto flex-wrap gap-1 justify-start",
            !selectedTags.length && "text-muted-foreground"
          )}
          disabled={disabled}
        >
          <TagIcon className="h-4 w-4 shrink-0" />
          {selectedTags.length === 0 ? (
            <span>{t('tags.addTags')}</span>
          ) : (
            selectedTags.map(tag => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="gap-1 px-2 py-0.5 text-xs"
                style={{ backgroundColor: `${tag.color}20`, color: tag.color, borderColor: `${tag.color}40` }}
              >
                {tag.name}
                <X
                  className="h-3 w-3 cursor-pointer hover:opacity-70"
                  onClick={(e) => removeTag(tag.id, e)}
                />
              </Badge>
            ))
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="start">
        <div className="space-y-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('tags.searchOrCreate')}
            className="h-8"
          />

          <ScrollArea className="max-h-[200px]">
            <div className="space-y-1">
              {filteredTags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={cn(
                    "w-full flex items-center justify-between px-2 py-1.5 rounded-md text-sm transition-colors",
                    "hover:bg-accent",
                    selectedTagIds.includes(tag.id) && "bg-accent"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span>{tag.name}</span>
                  </div>
                  {selectedTagIds.includes(tag.id) && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </button>
              ))}

              {filteredTags.length === 0 && search.trim() && !isCreating && (
                <button
                  onClick={() => setIsCreating(true)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-primary hover:bg-accent"
                >
                  <Plus className="h-4 w-4" />
                  {t('tags.create')} "{search.trim()}"
                </button>
              )}

              {isCreating && (
                <div className="p-2 space-y-2 border rounded-md">
                  <div className="text-xs text-muted-foreground">{t('tags.chooseColor')}</div>
                  <div className="flex flex-wrap gap-1">
                    {QUICK_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setNewTagColor(color)}
                        className={cn(
                          "w-5 h-5 rounded-full transition-all",
                          newTagColor === color && "ring-2 ring-offset-1 ring-primary"
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      className="h-7 text-xs flex-1"
                      onClick={handleCreateTag}
                      disabled={createTag.isPending}
                    >
                      {t('tags.createBtn')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => setIsCreating(false)}
                    >
                      {t('newTask.cancel')}
                    </Button>
                  </div>
                </div>
              )}

              {filteredTags.length === 0 && !search.trim() && (
                <div className="text-center text-muted-foreground text-sm py-4">
                  {t('tags.noTags')}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  );
}
