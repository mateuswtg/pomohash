import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface AssigneeBarChartProps {
  list: TaskList;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="flex flex-col">
          <span className="text-[0.70rem] uppercase text-muted-foreground">
            {label}
          </span>
          <span className="font-bold text-foreground">
            {payload[0].value} {payload[0].value === 1 ? 'tarefa' : 'tarefas'}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export function AssigneeBarChart({ list }: AssigneeBarChartProps) {
  const chartData = useMemo(() => {
    const assigneeMap: Record<string, { name: string; tasks: number }> = {};

    list.tasks.forEach(task => {
      const assigneeName = task.assignee?.full_name || 'Não atribuído';
      if (!assigneeMap[assigneeName]) {
        assigneeMap[assigneeName] = { name: assigneeName, tasks: 0 };
      }
      assigneeMap[assigneeName].tasks += 1;
    });

    return Object.values(assigneeMap).sort((a, b) => b.tasks - a.tasks);
  }, [list.tasks]);

  if (chartData.length === 0 || (chartData.length === 1 && chartData[0].name === 'Não atribuído')) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tarefas por Membro</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Nenhuma tarefa atribuída a membros.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tarefas por Membro</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={100} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
              <Bar dataKey="tasks" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}