import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { differenceInDays, format, addDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface GanttChartViewProps {
  list: TaskList;
}

const GanttTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-background p-2 border rounded-md shadow-lg">
        <p className="font-bold">{label}</p>
        <p className="text-sm text-muted-foreground">
          Início: {format(new Date(data.startDate + 'T00:00:00'), 'dd/MM/yyyy')}
        </p>
        <p className="text-sm text-muted-foreground">
          Fim: {format(new Date(data.endDate + 'T00:00:00'), 'dd/MM/yyyy')}
        </p>
        <p className="text-sm text-muted-foreground">
          Duração: {data.duration} dia(s)
        </p>
      </div>
    );
  }
  return null;
};

export function GanttChartView({ list }: GanttChartViewProps) {
  const { chartData, projectStartDate, projectEndDate } = useMemo(() => {
    const tasksWithDates = list.tasks.filter(t => t.start_date && t.end_date);
    if (tasksWithDates.length === 0) {
      return { chartData: [], projectStartDate: null, projectEndDate: null };
    }

    const minDate = new Date(Math.min(...tasksWithDates.map(t => new Date(t.start_date!).getTime())));
    const maxDate = new Date(Math.max(...tasksWithDates.map(t => new Date(t.end_date!).getTime())));

    const data = tasksWithDates.map(task => {
      const startDate = new Date(task.start_date!);
      const endDate = new Date(task.end_date!);
      const startOffset = differenceInDays(startDate, minDate);
      const duration = differenceInDays(endDate, startDate) + 1;
      return {
        name: task.text,
        startOffset,
        duration,
        startDate: task.start_date,
        endDate: task.end_date,
      };
    }).sort((a, b) => a.startOffset - b.startOffset);

    return { chartData: data, projectStartDate: minDate, projectEndDate: maxDate };
  }, [list.tasks]);

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gráfico de Gantt</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Nenhuma tarefa com datas de início e fim para exibir.</p>
        </CardContent>
      </Card>
    );
  }

  const projectDuration = differenceInDays(projectEndDate!, projectStartDate!) + 1;

  const xAxisTickFormatter = (tick: number) => {
    return format(addDays(projectStartDate!, tick), 'dd/MM');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gráfico de Gantt</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: '100%', height: chartData.length * 40 + 60 }}>
          <ResponsiveContainer>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                type="number" 
                domain={[0, projectDuration]} 
                tickFormatter={xAxisTickFormatter}
              />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={150} 
                tick={{ fontSize: 12 }}
              />
              <Tooltip content={<GanttTooltip />} />
              <Bar dataKey="startOffset" stackId="a" fill="transparent" isAnimationActive={false} />
              <Bar dataKey="duration" stackId="a" fill="hsl(var(--primary))" radius={[4, 4, 4, 4]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}