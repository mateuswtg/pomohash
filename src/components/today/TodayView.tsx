import { useMemo } from 'react';
import { TaskList as ITaskList } from '@/components/pomodoro/TodoList';
import { Task, TaskItem } from '@/components/pomodoro/TaskItem';
import { isToday, isWithinInterval } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface TodayViewProps {
  lists: ITaskList[];
  isLoading: boolean;
  onToggleTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onDeleteTask: (taskId: string) => void;
}

export function TodayView({ lists, isLoading, onToggleTask, onUpdateTask, onDeleteTask }: TodayViewProps) {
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

  const tasksByList = useMemo(() => {
    return todayTasks.reduce((acc, task) => {
      (acc[task.listName] = acc[task.listName] || []).push(task);
      return acc;
    }, {} as Record<string, (Task & { listName: string })[]>);
  }, [todayTasks]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-12 w-1/3 mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Tarefas para Hoje</CardTitle>
          <CardDescription>
            Estas são as tarefas agendadas para hoje em todos os seus projetos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(tasksByList).length > 0 ? (
            <div className="space-y-6">
              {Object.entries(tasksByList).map(([listName, tasks]) => (
                <div key={listName}>
                  <h3 className="text-lg font-semibold mb-2 text-primary">{listName}</h3>
                  <div className="space-y-2">
                    {tasks.map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggleComplete={() => onToggleTask(task.id)}
                        onDeleteTask={() => onDeleteTask(task.id)}
                        onUpdateTask={onUpdateTask}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground">Nenhuma tarefa agendada para hoje. Aproveite o dia!</p>
              <p className="text-sm text-muted-foreground mt-2">
                Você pode agendar tarefas editando suas datas de início e fim.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}