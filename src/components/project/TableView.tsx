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

interface TableViewProps {
  list: TaskList;
  onToggleTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

type SortableColumn = 'text' | 'status' | 'start_date' | 'end_date' | 'assignee';
type SortDirection = 'asc' | 'desc';

interface SortDescriptor {
  column: SortableColumn;
  direction: SortDirection;
}

const statusOrder = { todo: 1, inprogress: 2, done: 3 };

export function TableView({ list, onToggleTask }: TableViewProps) {
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({ column: 'text', direction: 'asc' });

  const sortedTasks = useMemo(() => {
    return [...list.tasks].sort((a, b) => {
      const { column, direction } = sortDescriptor;
      const dir = direction === 'asc' ? 1 : -1;

      let first: any, second: any;

      if (column === 'assignee') {
        first = a.assignee?.full_name;
        second = b.assignee?.full_name;
      } else if (column === 'status') {
        first = statusOrder[a.status];
        second = statusOrder[b.status];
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

  const getStatusBadge = (status: Task['status']) => {
    const variants = {
      todo: 'secondary',
      inprogress: 'default',
      done: 'outline',
    } as const;
    const text = {
      todo: 'A Fazer',
      inprogress: 'Em Andamento',
      done: 'Concluído',
    };
    return <Badge variant={variants[status]}>{text[status]}</Badge>;
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]"></TableHead>
            <TableHead><SortableHeader column="text">Tarefa</SortableHeader></TableHead>
            <TableHead><SortableHeader column="status">Status</SortableHeader></TableHead>
            <TableHead><SortableHeader column="assignee">Responsável</SortableHeader></TableHead>
            <TableHead><SortableHeader column="start_date">Início</SortableHeader></TableHead>
            <TableHead><SortableHeader column="end_date">Fim</SortableHeader></TableHead>
            <TableHead>Etiquetas</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedTasks.map(task => (
            <TableRow key={task.id} className={cn(task.completed && "bg-muted/50")}>
              <TableCell>
                <Checkbox checked={task.completed} onCheckedChange={() => onToggleTask(task.id)} />
              </TableCell>
              <TableCell className={cn("font-medium", task.completed && "line-through text-muted-foreground")}>
                {task.text}
              </TableCell>
              <TableCell>{getStatusBadge(task.status)}</TableCell>
              <TableCell>
                {task.assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback>{getInitials(task.assignee.full_name)}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{task.assignee.full_name}</span>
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