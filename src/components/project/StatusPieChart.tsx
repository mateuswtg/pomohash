import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Task } from '@/components/pomodoro/TaskItem';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface StatusPieChartProps {
  tasks: Task[];
}

const COLORS = {
  todo: '#f97316', // orange-500
  inprogress: '#3b82f6', // blue-500
  done: '#22c55e', // green-500
};

const statusTranslations: Record<Task['status'], string> = {
  todo: 'A Fazer',
  inprogress: 'Em Andamento',
  done: 'Concluído',
};

export function StatusPieChart({ tasks }: StatusPieChartProps) {
  const chartData = useMemo(() => {
    const counts = tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    }, {} as Record<Task['status'], number>);

    return Object.entries(counts).map(([status, count]) => ({
      name: statusTranslations[status as Task['status']],
      value: count,
      color: COLORS[status as Task['status']],
    }));
  }, [tasks]);

  if (tasks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tarefas por Status</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Não há tarefas para exibir no gráfico.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tarefas por Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                  const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                  const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                  return (
                    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                      {`${(percent * 100).toFixed(0)}%`}
                    </text>
                  );
                }}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}