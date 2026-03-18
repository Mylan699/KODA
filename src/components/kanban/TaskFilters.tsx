import { useState } from 'react';
import { Search, Filter, X, Archive, SortAsc, SortDesc, ChevronDown, Tag as TagIcon, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Toggle } from '@/components/ui/toggle';
import { Checkbox } from '@/components/ui/checkbox';
import { Project, TaskPriority } from '@/hooks/useData';
import { Tag, useTags } from '@/hooks/useTags';
import { TagManager } from '@/components/tags/TagManager';
import { cn } from '@/lib/utils';

export type SortOption = 'position' | 'due_date_asc' | 'due_date_desc' | 'priority_asc' | 'priority_desc';

export interface TaskFiltersState {
  search: string;
  projectId: string | null;
  priority: TaskPriority | null;
  tagIds: string[];
  sortBy: SortOption;
  showArchived: boolean;
}

interface TaskFiltersProps {
  filters: TaskFiltersState;
  onFiltersChange: (filters: TaskFiltersState) => void;
  projects: Project[];
}

const priorityOptions: { value: TaskPriority; label: string }[] = [
  { value: 'high', label: 'Haute' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'low', label: 'Basse' },
];

const sortOptions: { value: SortOption; label: string; icon: typeof SortAsc }[] = [
  { value: 'position', label: 'Position', icon: SortAsc },
  { value: 'due_date_asc', label: 'Échéance (proche)', icon: SortAsc },
  { value: 'due_date_desc', label: 'Échéance (loin)', icon: SortDesc },
  { value: 'priority_asc', label: 'Priorité (basse)', icon: SortAsc },
  { value: 'priority_desc', label: 'Priorité (haute)', icon: SortDesc },
];

export function TaskFilters({ filters, onFiltersChange, projects }: TaskFiltersProps) {
  const { data: tags = [] } = useTags();
  const [tagManagerOpen, setTagManagerOpen] = useState(false);

  const hasActiveFilters = 
    filters.search !== '' || 
    filters.projectId !== null || 
    filters.priority !== null ||
    filters.tagIds.length > 0 ||
    filters.sortBy !== 'position';

  const clearFilters = () => {
    onFiltersChange({
      ...filters,
      search: '',
      projectId: null,
      priority: null,
      tagIds: [],
      sortBy: 'position',
    });
  };

  const activeFilterCount = [
    filters.search !== '',
    filters.projectId !== null,
    filters.priority !== null,
    filters.tagIds.length > 0,
    filters.sortBy !== 'position',
  ].filter(Boolean).length;

  const currentSort = sortOptions.find(s => s.value === filters.sortBy);
  const SortIcon = currentSort?.icon || SortAsc;

  const toggleTagFilter = (tagId: string) => {
    const newTagIds = filters.tagIds.includes(tagId)
      ? filters.tagIds.filter(id => id !== tagId)
      : [...filters.tagIds, tagId];
    onFiltersChange({ ...filters, tagIds: newTagIds });
  };

  const selectedTags = tags.filter(tag => filters.tagIds.includes(tag.id));

  return (
    <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b pb-4 mb-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            placeholder="Rechercher une tâche..."
            className="pl-9 pr-9"
          />
          {filters.search && (
            <button
              onClick={() => onFiltersChange({ ...filters, search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Project Filter */}
        <Select
          value={filters.projectId || 'all'}
          onValueChange={(value) => onFiltersChange({ ...filters, projectId: value === 'all' ? null : value })}
        >
          <SelectTrigger className="w-[160px]">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <SelectValue placeholder="Projet" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les projets</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: project.color }}
                  />
                  <span className="truncate">{project.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority Filter */}
        <Select
          value={filters.priority || 'all'}
          onValueChange={(value) => onFiltersChange({ ...filters, priority: value === 'all' ? null : value as TaskPriority })}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Priorité" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes</SelectItem>
            {priorityOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Tags Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "gap-2",
                filters.tagIds.length > 0 && "border-primary text-primary"
              )}
            >
              <TagIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Tags</span>
              {filters.tagIds.length > 0 && (
                <Badge variant="secondary" className="px-1.5 py-0 text-xs">
                  {filters.tagIds.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-2" align="start">
            <div className="space-y-2">
              {tags.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-2">Aucun tag créé</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setTagManagerOpen(true)}
                    className="gap-1"
                  >
                    <Settings className="h-3 w-3" />
                    Créer des tags
                  </Button>
                </div>
              ) : (
                <>
                  <div className="space-y-1 max-h-[200px] overflow-y-auto">
                    {tags.map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => toggleTagFilter(tag.id)}
                        className={cn(
                          "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                          "hover:bg-accent",
                          filters.tagIds.includes(tag.id) && "bg-accent"
                        )}
                      >
                        <Checkbox
                          checked={filters.tagIds.includes(tag.id)}
                          className="pointer-events-none"
                        />
                        <div
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: tag.color }}
                        />
                        <span className="truncate">{tag.name}</span>
                      </button>
                    ))}
                  </div>
                  <div className="pt-2 border-t">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full gap-1 text-xs"
                      onClick={() => setTagManagerOpen(true)}
                    >
                      <Settings className="h-3 w-3" />
                      Gérer les tags
                    </Button>
                  </div>
                </>
              )}
            </div>
          </PopoverContent>
        </Popover>

        {/* Sort Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SortIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{currentSort?.label || 'Trier'}</span>
              <ChevronDown className="h-3 w-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {sortOptions.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => onFiltersChange({ ...filters, sortBy: option.value })}
                className={cn(filters.sortBy === option.value && 'bg-accent')}
              >
                <option.icon className="h-4 w-4 mr-2" />
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Archive Toggle */}
        <Toggle
          pressed={filters.showArchived}
          onPressedChange={(pressed) => onFiltersChange({ ...filters, showArchived: pressed })}
          variant="outline"
          size="sm"
          className={cn(
            "gap-2",
            filters.showArchived && "bg-muted border-primary text-primary"
          )}
        >
          <Archive className="h-4 w-4" />
          <span className="hidden sm:inline">Archives</span>
        </Toggle>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="gap-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
            Effacer
            {activeFilterCount > 1 && (
              <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        )}
      </div>

      {/* Selected Tags Display */}
      {selectedTags.length > 0 && (
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">Filtré par:</span>
          {selectedTags.map(tag => (
            <Badge
              key={tag.id}
              variant="secondary"
              className="gap-1 px-2 py-0.5 text-xs cursor-pointer"
              style={{ backgroundColor: `${tag.color}20`, color: tag.color, borderColor: `${tag.color}40` }}
              onClick={() => toggleTagFilter(tag.id)}
            >
              {tag.name}
              <X className="h-3 w-3" />
            </Badge>
          ))}
        </div>
      )}

      {/* Archive Mode Indicator */}
      {filters.showArchived && (
        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
          <Archive className="h-4 w-4" />
          <span>Mode archive : les tâches archivées sont en lecture seule</span>
        </div>
      )}

      {/* Tag Manager Modal */}
      <TagManager open={tagManagerOpen} onOpenChange={setTagManagerOpen} />
    </div>
  );
}
