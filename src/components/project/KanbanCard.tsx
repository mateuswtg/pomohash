import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Task } from '@/components/pomodoro/TaskItem';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface KanbanCardProps {
  task: Task;
  onTaskClick: (task: Task) => void;
}

export function KanbanCard({ task, onTaskClick }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onTaskClick(task)}
      className="cursor-pointer"
    >
      <Card className="mb-4 bg-muted/50 pointer-events-none">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-sm font-medium">{task.text}</CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0 flex justify-between items-end">
          <div className="flex flex-wrap gap-1">
            {task.tags?.map(tag => (
              <Badge key={tag.id} style={{ backgroundColor: tag.color, color: '#fff' }} className="px-1.5 py-0 text-xs">
                {tag.name}
              </Badge>
            ))}
          </div>
          {task.assignees && task.assignees.length > 0 && (
            <div className="flex -space-x-2">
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}