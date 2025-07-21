import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Calendar, ChevronDown, ChevronUp, Equal, Archive, AlertCircle, Minus } from 'lucide-react';
import { cn } from "@/lib/utils";
import { format, isPast, isToday } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useTaskModal } from "@/context/TaskModalContext";

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Assignee {
  id: string;
  username: string;
  full_name: string;
}

export interface KanbanStage {
  id: string;
  name: string;
  position: number;
}

export interface Task {
  id: string;
  list_id: string;
  text: string;
  completed: boolean;
  created_at?: string;
  priority?: 'urgent' | 'high' | 'medium' | 'low' | 'none' | null;
  stage_id?: string | null;
  stage?: { id: string; name: string; } | null;
  notes?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  tags?: Tag[];
  assignees?: Assignee[];
  category?: string | null;
}

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onArchiveTask: (id: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onTagsUpdate?: () => void;
}

const priorityIcons = {
  urgent: <AlertCircle className="h-4 w-4 text-red-600" />,
  high: <ChevronUp className="h-4 w-4 text-orange-500" />,
  medium: <Equal className="h-4 w-4 text-yellow-500" />,
  low: <ChevronDown className="h-4 w-4 text-sky-500" />,
  none: <Minus className="h-4 w-4 text-gray-400" />,
};

export function TaskItem({ task, onToggleComplete, onDeleteTask, onArchiveTask }: TaskItemProps) {
  const { openModal } = useTaskModal();

  const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '';

  const DateRange = () => {
    if (!task.start_date && !task.end_date) return null;
    
    const formatDate = (dateString: string) => format(new Date(dateString + 'T00:00:00'), "dd/MM");
    
    let dateText = '';
    if (task.start_date && task.end_date) {
      dateText = `${formatDate(task.start_date)} - ${formatDate(task.end_date)}`;
    } else if (task.end_date) {
      dateText = `Até ${formatDate(task.end_date)}`;
    } else if (task.start_date) {
      dateText = `A partir de ${formatDate(task.start_date)}`;
    }

    const isOverdue = task.end_date ? isPast(new Date(task.end_date)) && !isToday(new Date(task.end_date)) : false;

    return (
      <div className={cn("flex items-center gap-1 text-xs", 
        isOverdue ? "text-red-500" : "text-muted-foreground"
      )}>
        <Calendar className="h-3 w-3" />
        <span>{dateText}</span>
      </div>
    );
  };

  return (
    <div className={cn("flex items-center space-x-4 p-2 rounded-md hover:bg-accent group transition-opacity", task.completed && "opacity-50")}>
      <Checkbox
        id={`task-${task.id}`}
        checked={task.completed}
        onCheckedChange={() => onToggleComplete(task.id)}
        data-gtm-id={`toggle-task-complete-${task.id}`}
      />
      <div className="flex-1 cursor-pointer space-y-1" onClick={() => openModal(task)} data-gtm-id={`open-taskdetails-${task.id}`}>
        <div className="flex items-center gap-2 flex-wrap">
          {task.priority && priorityIcons[task.priority]}
          <span
            className={cn(
              "text-sm font-medium leading-none cursor-pointer transition-all duration-300",
              task.completed && "line-through text-muted-foreground"
            )}
          >
            {task.text}
          </span>
          {task.tags && task.tags.length > 0 && (
            <div className="flex items-center gap-1">
              {task.tags.map(tag => (
                <Badge key={tag.id} style={{ backgroundColor: tag.color, color: '#fff' }} className="px-1.5 py-0 text-xs">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between pl-6">
          <DateRange />
          {task.assignees && task.assignees.length > 0 && (
            <div className="flex -space-x-2">
              {task.assignees.map(assignee => (
                <TooltipProvider key={assignee.id}>
                  <Tooltip>
                    <TooltipTrigger>
                      <Avatar className="h-5 w-5 border-2 border-background">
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
        </div>
      </div>
      <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon" onClick={() => onArchiveTask(task.id)} data-gtm-id={`click-task-archive-${task.id}`}>
          <Archive className="h-4 w-4 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDeleteTask(task.id)} data-gtm-id={`click-task-delete-${task.id}`}>
          <Trash2 className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}