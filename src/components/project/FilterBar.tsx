import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { X, Tag, User, Check } from 'lucide-react';
import { TaskList } from '@/components/pomodoro/TodoList';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface FilterBarProps {
  list: TaskList;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedTags: string[];
  onTagChange: (tagIds: string[]) => void;
  selectedAssignee: string | null;
  onAssigneeChange: (assigneeId: string | null) => void;
  onClearFilters: () => void;
}

export function FilterBar({
  list,
  searchTerm,
  onSearchChange,
  selectedTags,
  onTagChange,
  selectedAssignee,
  onAssigneeChange,
  onClearFilters,
}: FilterBarProps) {
  const { t } = useTranslation();

  const allTags = useMemo(() => {
    const tags = new Map<string, { id: string; name: string; color: string }>();
    list.tasks.forEach(task => {
      task.tags?.forEach(tag => {
        if (!tags.has(tag.id)) {
          tags.set(tag.id, tag);
        }
      });
    });
    return Array.from(tags.values());
  }, [list.tasks]);

  const allAssignees = useMemo(() => {
    const assignees = new Map<string, { id: string; full_name: string }>();
    list.tasks.forEach(task => {
      task.assignees?.forEach(assignee => {
        if (!assignees.has(assignee.id)) {
          assignees.set(assignee.id, { id: assignee.id, full_name: assignee.full_name });
        }
      });
    });
    return Array.from(assignees.values());
  }, [list.tasks]);

  const handleTagSelect = (tagId: string) => {
    const newSelectedTags = selectedTags.includes(tagId)
      ? selectedTags.filter(id => id !== tagId)
      : [...selectedTags, tagId];
    onTagChange(newSelectedTags);
  };

  const hasActiveFilters = searchTerm || selectedTags.length > 0 || selectedAssignee;

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 border-b">
      <Input
        placeholder={t('filterBar.searchPlaceholder')}
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="max-w-xs h-9"
      />

      {/* Tag Filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9">
            <Tag className="mr-2 h-4 w-4" />
            {t('filterBar.filterByTag')}
            {selectedTags.length > 0 && <Badge variant="secondary" className="ml-2">{selectedTags.length}</Badge>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0">
          <Command>
            <CommandInput placeholder={t('filterBar.selectTags')} />
            <CommandList>
              <CommandEmpty>{t('filterBar.noTags')}</CommandEmpty>
              <CommandGroup>
                {allTags.map(tag => (
                  <CommandItem
                    key={tag.id}
                    onSelect={() => handleTagSelect(tag.id)}
                    className="cursor-pointer"
                  >
                    <div className={cn("mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary", selectedTags.includes(tag.id) ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible")}>
                      <Check className="h-4 w-4" />
                    </div>
                    <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: tag.color }} />
                    <span>{tag.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Assignee Filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9">
            <User className="mr-2 h-4 w-4" />
            {t('filterBar.filterByAssignee')}
            {selectedAssignee && <Badge variant="secondary" className="ml-2">1</Badge>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0">
          <Command>
            <CommandInput placeholder={t('filterBar.selectAssignee')} />
            <CommandList>
              <CommandEmpty>{t('filterBar.noMembers')}</CommandEmpty>
              <CommandGroup>
                {allAssignees.map(assignee => (
                  <CommandItem
                    key={assignee.id}
                    onSelect={() => onAssigneeChange(selectedAssignee === assignee.id ? null : assignee.id)}
                    className="cursor-pointer"
                  >
                     <div className={cn("mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary", selectedAssignee === assignee.id ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible")}>
                      <Check className="h-4 w-4" />
                    </div>
                    <span>{assignee.full_name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onClearFilters} className="h-9">
          <X className="mr-2 h-4 w-4" />
          {t('filterBar.clearFilters')}
        </Button>
      )}
    </div>
  );
}