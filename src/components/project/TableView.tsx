import { useState, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TableViewProps {
  list: TaskList;
  onToggleTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onTaskClick: (task: Task) => void;
  onTagsUpdate?: () => void;
}

type SortableColumn = 'text' | 'stage' | 'start_date' | 'end_date' | 'assignee';
type SortDirection = 'asc' | 'desc';

interface SortDescriptor {
  column: SortableColumn;
  direction: SortDirection;
}

export function TableView({ list, onToggleTask, onTaskClick }: TableViewProps) {
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({ column: 'text', direction: 'asc' });

  const sortedTasks = useMemo(() => {
    return [...list.tasks].sort((a, b) => {
      const { column, direction } = sortDescriptor;
      const dir = direction === 'asc' ? 1 : -1;

      let first: any, second: any;

      if (column === 'assignee') {
        first = a.assignees?.[0]?.full_name;
        second = b.assignees?.[0]?.full_name;
      } else if (column === 'stage') {
        first = a.stage?.name;
        second = b.stage?.name;
      } else {
        first = a[column as keyof Task];
        second = b[column as keyof Task];
      }
      
      if (first === null || first === undefined) return 1 * dir;
      if (second === null || second === undefined) return -1 * dir;
      if (first < second) return -1 * dir;
      if (first > second) return 1 * dir;
      
      return 0;
    });
  }, [list.tasks, sortDescriptor]);

  const handleSort = (column: SortableColumn) => {
    if (sortDescriptor.column === column) {
      setSortDescriptor({ column, direction: sortDescriptor.direction === 'asc' ? 'desc' : 'asc' });
    } else {
      setSortDescriptor({ column, direction: 'asc' });
    }
  };

  const SortableHeader = ({ children, column }: { children: React.ReactNode; column: SortableColumn }) => (
    <Button variant="ghost" onClick={() => handleSort(column)} className="px-2 py-1">
      {children}
      {sortDescriptor.column === column && (
        sortDescriptor.direction === 'asc' ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />
      )}
    </Button>
  );

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]"></TableHead>
            <TableHead><SortableHeader column="text">Tarefa</SortableHeader></TableHead>
            <TableHead><SortableHeader column="stage">Etapa</SortableHeader></TableHead>
            <TableHead><SortableHeader column="assignee">Responsável</SortableHeader></TableHead>
            <TableHead><SortableHeader column="start_date">Início</SortableHeader></TableHead>
            <TableHead><SortableHeader column="end_date">Fim</SortableHeader></TableHead>
            <TableHead>Etiquetas</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedTasks.map(task => (
            <TableRow key={task.id} className={cn("cursor-pointer", task.completed && "bg-muted/50")} onClick={() => onTaskClick(task)}>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Checkbox checked={task.completed} onCheckedChange={() => onToggleTask(task.id)} />
              </TableCell>
              <TableCell className={cn("font-medium", task.completed && "line-through text-muted-foreground")}>
                {task.text}
              </TableCell>
              <TableCell>{task.stage?.name || '-'}</TableCell>
              <TableCell>
                {task.assignees && task.assignees.length > 0 ? (
                  <div className="flex items-center -space-x-2">
                    {task.assignees.map(assignee => (
                      <TooltipProvider key={assignee.id}>
                        <Tooltip>
                          <TooltipTrigger>
                            <Avatar className="h-6 w-6 border-2 border-background">
                              <AvatarFallback>{getInitials(assignee.full_name)}</AvatarFallback>
                            </Avatar>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{assignee.full_name}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted-foreground text-sm">-</span>
                )}
              </TableCell>
              <TableCell>{task.start_date ? format(new Date(task.start_date + 'T00:00:00'), 'dd/MM/yyyy') : '-'}</TableCell>
              <TableCell>{task.end_date ? format(new Date(task.end_date + 'T00:00:00'), 'dd/MM/yyyy') : '-'}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {task.tags?.map(tag => (
                    <Badge key={tag.id} style={{ backgroundColor: tag.color, color: '#fff' }} className="px-1.5 py-0 text-xs">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}