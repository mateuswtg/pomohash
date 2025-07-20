import { useState } from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Calendar, ChevronDown, ChevronUp, Equal, PlayCircle } from 'lucide-react';
import { cn } from "@/lib/utils";
import { TaskDetailsModal } from './TaskDetailsModal';
import { format, isPast, isToday } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useTranslation } from 'react-i18next';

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
  priority?: 'low' | 'medium' | 'high' | null;
  stage_id?: string | null;
  stage?: { id: string; name: string; } | null;
  notes?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  tags?: Tag[];
  assignee?: Assignee | null;
}

interface TaskItemProps {
  task: Task;
  isActive: boolean;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onSetActive: (id: string | null) => void;
  onTagsUpdate?: () => void;
}

const priorityIcons = {
  low: <ChevronDown className="h-4 w-4 text-blue-500" />,
  medium: <Equal className="h-4 w-4 text-yellow-500" />,
  high: <ChevronUp className="h-4 w-4 text-red-500" />,
};

export function TaskItem({ task, isActive, onToggleComplete, onDeleteTask, onUpdateTask, onSetActive, onTagsUpdate }: TaskItemProps) {
  const { t } = useTranslation();
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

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
    <div className={cn("flex items-center space-x-2 p-2 rounded-md hover:bg-accent group transition-all", task.completed && "opacity-50", isActive && "bg-primary/10")}>
      <Checkbox
        id={`task-${task.id}`}
        checked={task.completed}
        onCheckedChange={() => onToggleComplete(task.id)}
      />
      <TaskDetailsModal 
        task={task}
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        onSave={onUpdateTask}
        onTagsUpdate={onTagsUpdate}
      >
        <div className="flex-1 cursor-pointer space-y-1" onClick={() => setIsDetailsOpen(true)}>
          <div className="flex items-center gap-2">
            {task.priority && priorityIcons[task.priority]}
            <label
              htmlFor={`task-${task.id}`}
              className={cn(
                "text-sm font-medium leading-none cursor-pointer transition-all duration-300",
                task.completed && "line-through text-muted-foreground"
              )}
            >
              {task.text}
            </label>
          </div>
          <div className="flex items-center justify-between pl-6">
            <div className="flex items-center gap-2">
              <DateRange />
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
            {task.assignee && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Avatar className="h-5 w-5">
                      <AvatarFallback>{getInitials(task.assignee.full_name)}</AvatarFallback>
                    </Avatar>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{task.assignee.full_name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
      </TaskDetailsModal>
      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={() => onSetActive(isActive ? null : task.id)}>
                <PlayCircle className={cn("h-4 w-4 text-muted-foreground", isActive && "text-primary")} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isActive ? t('taskItem.unsetActive') : t('taskItem.setActive')}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon">
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('taskItem.deleteDialog.title')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('taskItem.deleteDialog.description')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('taskItem.deleteDialog.cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDeleteTask(task.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                {t('taskItem.deleteDialog.confirm')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}