import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface StatusPieChartProps {
  list: TaskList;
}

const COLORS = [
  '#3b82f6', '#84cc16', '#f97316', '#ec4899', '#14b8a6', '#eab308', '#6366f1'
];

export function StatusPieChart({ list }: StatusPieChartProps) {
  const chartData = useMemo(() => {
    if (!list.stages || list.stages.length === 0) return [];

    const tasksByStage = list.tasks.reduce((acc, task) => {
      if (task.stage_id) {
        acc[task.stage_id] = (acc[task.stage_id] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return list.stages.map((stage, index) => ({
      name: stage.name,
      value: tasksByStage[stage.id] || 0,
      color: COLORS[index % COLORS.length],
    }));
  }, [list]);

  if (list.tasks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tarefas por Etapa</CardTitle>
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
        <CardTitle>Tarefas por Etapa</CardTitle>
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