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
import { Assignee } from "./TaskItem";

export type SortOption = 'created_at_desc' | 'created_at_asc' | 'start_date' | 'end_date';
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
  return (
    <div className="flex items-center justify-end gap-2 px-1 py-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            <ArrowUpDown className="mr-2 h-4 w-4" />
            Ordenar
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={sortOption} onValueChange={(value) => onSortChange(value as SortOption)}>
            <DropdownMenuRadioItem value="created_at_desc">Mais Recente</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="created_at_asc">Mais Antiga</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="start_date">Data de Início</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="end_date">Data de Entrega</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            <ListFilter className="mr-2 h-4 w-4" />
            Filtrar
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={statusFilter} onValueChange={(value) => onStatusFilterChange(value as StatusFilterOption)}>
            <DropdownMenuRadioItem value="all">Todos Status</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="incomplete">Pendentes</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="completed">Concluídas</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          {assignees.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={assigneeFilter} onValueChange={onAssigneeFilterChange}>
                <DropdownMenuRadioItem value="all">Todos Responsáveis</DropdownMenuRadioItem>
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