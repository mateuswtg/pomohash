import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';

interface StatusPieChartProps {
  list: TaskList;
}

const PALETTE = ["#0ea5e9", "#84cc16", "#f97316", "#a855f7", "#ec4899", "#14b8a6"];

const CustomTooltip = ({ active, payload }: any) => {
  const { t } = useTranslation();
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-1 gap-1">
          <div className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {payload[0].name}
            </span>
            <span className="font-bold text-foreground">
              {t('statusPieChart.tooltipTasks', { count: payload[0].value })}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function StatusPieChart({ list }: StatusPieChartProps) {
  const { t } = useTranslation();
  const chartData = useMemo(() => {
    if (!list.stages || list.stages.length === 0) return [];

    const tasksByStage = list.tasks.reduce((acc, task) => {
      if (task.stage_id) {
        acc[task.stage_id] = (acc[task.stage_id] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return list.stages
      .map((stage) => ({
        name: stage.name,
        value: tasksByStage[stage.id] || 0,
      }))
      .filter(item => item.value > 0);
  }, [list]);

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('statusPieChart.title')}</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">{t('statusPieChart.empty')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('statusPieChart.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <PieChart>
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                innerRadius={70}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                nameKey="name"
                cornerRadius={8}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                ))}
              </Pie>
              <Legend iconSize={12} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}