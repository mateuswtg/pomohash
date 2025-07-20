import { useState, useMemo } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { eachDayOfInterval, format, Locale } from 'date-fns';
import { ptBR, enUS, es, fr, zhCN, hi, ar, ru } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';

interface CalendarViewProps {
  list: TaskList;
  onTaskClick: (task: Task) => void;
}

export function CalendarView({ list, onTaskClick }: CalendarViewProps) {
  const { t, i18n } = useTranslation();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const locales: { [key: string]: Locale } = {
    pt: ptBR,
    en: enUS,
    es: es,
    fr: fr,
    zh: zhCN,
    hi: hi,
    ar: ar,
    ru: ru,
  };

  const currentLocale = locales[i18n.language] || enUS;

  const tasksByDate = useMemo(() => {
    const dateMap: Record<string, Task[]> = {};
    list.tasks.forEach(task => {
      if (!task.start_date && !task.end_date) return;
      
      const start = new Date((task.start_date || task.end_date)! + 'T00:00:00');
      const end = new Date((task.end_date || task.start_date)! + 'T00:00:00');
      
      const interval = eachDayOfInterval({ start, end });
      interval.forEach(day => {
        const dateString = format(day, 'yyyy-MM-dd');
        if (!dateMap[dateString]) {
          dateMap[dateString] = [];
        }
        dateMap[dateString].push(task);
      });
    });
    return dateMap;
  }, [list.tasks]);

  const daysWithTasks = useMemo(() => {
    return Object.keys(tasksByDate).map(dateStr => new Date(dateStr + 'T00:00:00'));
  }, [tasksByDate]);

  const tasksForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    const dateString = format(selectedDate, 'yyyy-MM-dd');
    return tasksByDate[dateString] || [];
  }, [selectedDate, tasksByDate]);

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          className="rounded-md border"
          modifiers={{ hasTasks: daysWithTasks }}
          modifiersClassNames={{
            hasTasks: 'bg-primary/20',
          }}
          locale={currentLocale}
        />
      </div>
      <div>
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedDate 
                ? t('calendarView.title', { date: format(selectedDate, 'PPP', { locale: currentLocale }) }) 
                : t('calendarView.noDateSelected')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {tasksForSelectedDate.length > 0 ? (
              tasksForSelectedDate.map(task => (
                <div
                  key={task.id}
                  className="text-sm p-2 rounded-md bg-muted/50 cursor-pointer hover:bg-muted"
                  onClick={() => onTaskClick(task)}
                >
                  <p className={task.completed ? 'line-through text-muted-foreground' : ''}>{task.text}</p>
                  {task.tags && task.tags.length > 0 && (
                     <div className="flex flex-wrap gap-1 mt-1">
                        {task.tags.map(tag => (
                          <Badge key={tag.id} style={{ backgroundColor: tag.color, color: '#fff' }} className="px-1.5 py-0 text-xs">
                            {tag.name}
                          </Badge>
                        ))}
                      </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">{t('calendarView.noTasks')}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}