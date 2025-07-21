import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ListFilter, ArrowUpDown } from "lucide-react";
import { Assignee } from "@/components/pomodoro/TaskItem";
import { useTranslation } from "react-i18next";

export type SortOption = 'created_at_desc' | 'created_at_asc' | 'start_date' | 'end_date' | 'priority_desc' | 'priority_asc';
export type StatusFilterOption = 'all' | 'completed' | 'incomplete';

interface FilterSortBarProps {
  sortOption: SortOption;
  onSortChange: (option: SortOption) => void;
  statusFilter: StatusFilterOption;
  onStatusFilterChange: (option: StatusFilterOption) => void;
  assigneeFilter: string | 'all';
  onAssigneeFilterChange: (assigneeId: string) => void;
  assignees: Assignee[];
}

export function FilterSortBar({
  sortOption,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
  assigneeFilter,
  onAssigneeFilterChange,
  assignees,
}: FilterSortBarProps) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-end gap-2 px-1 py-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            <ArrowUpDown className="mr-2 h-4 w-4" />
            {t('filterSortBar.sortBy')}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={sortOption} onValueChange={(value) => onSortChange(value as SortOption)}>
            <DropdownMenuRadioItem value="priority_desc">{t('filterSortBar.priorityDesc')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="priority_asc">{t('filterSortBar.priorityAsc')}</DropdownMenuRadioItem>
            <DropdownMenuSeparator />
            <DropdownMenuRadioItem value="created_at_desc">{t('filterSortBar.recent')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="created_at_asc">{t('filterSortBar.oldest')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="start_date">{t('filterSortBar.startDate')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="end_date">{t('filterSortBar.endDate')}</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            <ListFilter className="mr-2 h-4 w-4" />
            {t('filterSortBar.filterBy')}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={statusFilter} onValueChange={(value) => onStatusFilterChange(value as StatusFilterOption)}>
            <DropdownMenuRadioItem value="all">{t('filterSortBar.allStatuses')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="incomplete">{t('filterSortBar.pending')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="completed">{t('filterSortBar.completed')}</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          {assignees.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={assigneeFilter} onValueChange={onAssigneeFilterChange}>
                <DropdownMenuRadioItem value="all">{t('filterSortBar.allAssignees')}</DropdownMenuRadioItem>
                {assignees.map(assignee => (
                  <DropdownMenuRadioItem key={assignee.id} value={assignee.id}>{assignee.full_name}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}