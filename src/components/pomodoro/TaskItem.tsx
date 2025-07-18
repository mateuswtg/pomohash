import { useState } from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Calendar } from 'lucide-react';
import { cn } from "@/lib/utils";
import { TaskDetailsDialog } from './TaskDetailsDialog';
import { format, isPast, isToday } from 'date-fns';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  notes?: string | null;
  due_date?: string | null;
}

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

export function TaskItem({ task, onToggleComplete, onDeleteTask, onUpdateTask }: TaskItemProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const DueDate = () => {
    if (!task.due_date) return null;
    const date = new Date(task.due_date + 'T00:00:00'); // Adjust for timezone
    const isOverdue = isPast(date) && !isToday(date);
    return (
      <div className={cn("flex items-center gap-1 text-xs", 
        isOverdue ? "text-red-500" : "text-muted-foreground"
      )}>
        <Calendar className="h-3 w-3" />
        <span>{format(date, "dd/MM/yy")}</span>
      </div>
    );
  };

  return (
    <>
      <div className="flex items-center space-x-4 p-2 rounded-md hover:bg-accent group">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={() => onToggleComplete(task.id)}
        />
        <div className="flex-1 cursor-pointer" onClick={() => setIsDetailsOpen(true)}>
          <label
            htmlFor={`task-${task.id}`}
            className={cn(
              "text-sm font-medium leading-none cursor-pointer",
              task.completed && "line-through text-muted-foreground"
            )}
          >
            {task.text}
          </label>
          <DueDate />
        </div>
        <Button variant="ghost" size="icon" onClick={() => onDeleteTask(task.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Trash2 className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
      <TaskDetailsDialog 
        task={task}
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        onSave={onUpdateTask}
      />
    </>
  );
}