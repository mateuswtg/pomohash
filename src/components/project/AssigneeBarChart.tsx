import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';

interface AssigneeBarChartProps {
  list: TaskList;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  const { t } = useTranslation();
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="flex flex-col">
          <span className="text-[0.70rem] uppercase text-muted-foreground">
            {label}
          </span>
          <span className="font-bold text-foreground">
            {t('assigneeBarChart.tooltipTasks', { count: payload[0].value })}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export function AssigneeBarChart({ list }: AssigneeBarChartProps) {
  const { t } = useTranslation();
  const chartData = useMemo(() => {
    const assigneeMap: Record<string, { name: string; tasks: number }> = {};

    list.tasks.forEach(task => {
      if (task.assignees && task.assignees.length > 0) {
        task.assignees.forEach(assignee => {
          const assigneeName = assignee.full_name;
          if (!assigneeMap[assigneeName]) {
            assigneeMap[assigneeName] = { name: assigneeName, tasks: 0 };
          }
          assigneeMap[assigneeName].tasks += 1;
        });
      } else {
        const assigneeName = t('assigneeSelector.unassigned');
        if (!assigneeMap[assigneeName]) {
          assigneeMap[assigneeName] = { name: assigneeName, tasks: 0 };
        }
        assigneeMap[assigneeName].tasks += 1;
      }
    });

    return Object.values(assigneeMap).sort((a, b) => b.tasks - a.tasks);
  }, [list.tasks, t]);

  if (chartData.length === 0 || (chartData.length === 1 && chartData[0].name === t('assigneeSelector.unassigned'))) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('assigneeBarChart.title')}</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">{t('assigneeBarChart.empty')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('assigneeBarChart.title')}</CardTitle>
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