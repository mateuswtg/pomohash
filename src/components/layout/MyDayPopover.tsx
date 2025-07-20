import { useMemo } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarCheck } from 'lucide-react';
import { TaskList as ITaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { isToday, isWithinInterval } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useTaskModal } from '@/context/TaskModalContext';

interface MyDayPopoverProps {
  lists: ITaskList[];
}

export function MyDayPopover({ lists }: MyDayPopoverProps) {
  const { t } = useTranslation();
  const { openModal } = useTaskModal();

  const todayTasks = useMemo(() => {
    const today = new Date();
    const allTasks: (Task & { listName: string })[] = [];

    lists.forEach(list => {
      list.tasks.forEach(task => {
        if (task.start_date || task.end_date) {
          const start = task.start_date ? new Date(task.start_date + 'T00:00:00') : null;
          const end = task.end_date ? new Date(task.end_date + 'T00:00:00') : null;

          let isActiveToday = false;
          if (start && end) {
            isActiveToday = isWithinInterval(today, { start, end });
          } else if (start) {
            isActiveToday = isToday(start);
          } else if (end) {
            isActiveToday = isToday(end);
          }

          if (isActiveToday) {
            allTasks.push({ ...task, listName: list.name });
          }
        }
      });
    });
    return allTasks;
  }, [lists]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <CalendarCheck className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium leading-none">{t('myDay.title')}</h4>
            <p className="text-sm text-muted-foreground">{t('myDay.description')}</p>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {todayTasks.length > 0 ? (
              todayTasks.map(task => (
                <div 
                  key={task.id} 
                  className="text-sm p-2 rounded-md bg-muted/50 cursor-pointer hover:bg-muted"
                  onClick={() => openModal(task)}
                >
                  <p className={cn(task.completed && "line-through text-muted-foreground")}>{task.text}</p>
                  <p className="text-xs text-primary">{task.listName}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">{t('myDay.empty')}</p>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}