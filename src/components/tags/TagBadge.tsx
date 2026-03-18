import { Tag } from '@/hooks/useTags';
import { cn } from '@/lib/utils';

interface TagBadgeProps {
  tag: Tag;
  size?: 'sm' | 'md';
  className?: string;
}

export function TagBadge({ tag, size = 'sm', className }: TagBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium border",
        size === 'sm' && "px-1.5 py-0 text-[10px]",
        size === 'md' && "px-2 py-0.5 text-xs",
        className
      )}
      style={{
        backgroundColor: `${tag.color}15`,
        color: tag.color,
        borderColor: `${tag.color}30`,
      }}
    >
      {tag.name}
    </span>
  );
}

interface TagBadgeListProps {
  tags: Tag[];
  maxVisible?: number;
  size?: 'sm' | 'md';
}

export function TagBadgeList({ tags, maxVisible = 3, size = 'sm' }: TagBadgeListProps) {
  if (!tags.length) return null;

  const visibleTags = tags.slice(0, maxVisible);
  const hiddenCount = tags.length - maxVisible;

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {visibleTags.map(tag => (
        <TagBadge key={tag.id} tag={tag} size={size} />
      ))}
      {hiddenCount > 0 && (
        <span className={cn(
          "text-muted-foreground",
          size === 'sm' && "text-[10px]",
          size === 'md' && "text-xs"
        )}>
          +{hiddenCount}
        </span>
      )}
    </div>
  );
}
