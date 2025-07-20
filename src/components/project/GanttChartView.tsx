import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TaskList } from '@/components/pomodoro/TodoList';
import { differenceInDays, format, addDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';

interface GanttChartViewProps {
  list: TaskList;
}

const GanttTooltip = ({ active, payload, label }: any) => {
  const { t } = useTranslation();
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-1 gap-1 mb-2">
          <div className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {t('ganttChart.tooltipTask')}
            </span>
            <span className="font-bold text-foreground truncate max-w-[200px]">
              {label}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
           <div className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {t('ganttChart.tooltipStart')}
            </span>
            <span className="font-bold">
              {format(new Date(data.startDate + 'T00:00:00'), 'dd/MM/yy')}
            </span>
          </div>
           <div className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {t('ganttChart.tooltipEnd')}
            </span>
            <span className="font-bold">
              {format(new Date(data.endDate + 'T00:00:00'), 'dd/MM/yy')}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const CustomYAxisTick = ({ y, payload }: any) => {
  const truncatedText = payload.value.length > 25 ? `${payload.value.substring(0, 25)}...` : payload.value;
  return (
    <g transform={`translate(-10,${y})`}>
      <text x={0} y={0} dy={4} textAnchor="end" fill="hsl(var(--muted-foreground))" fontSize={12}>
        {truncatedText}
      </text>
    </g>
  );
};

export function GanttChartView({ list }: GanttChartViewProps) {
  const { t } = useTranslation();
  const { chartData, projectStartDate, projectDuration } = useMemo(() => {
    const tasksWithDates = list.tasks.filter(t => t.start_date && t.end_date);
    if (tasksWithDates.length === 0) {
      return { chartData: [], projectStartDate: null, projectDuration: 0 };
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
        range: [startOffset, startOffset + duration],
        startDate: task.start_date,
        endDate: task.end_date,
      };
    }).sort((a, b) => a.range[0] - b.range[0]);

    const duration = differenceInDays(maxDate, minDate) + 1;

    return { chartData: data, projectStartDate: minDate, projectDuration: duration };
  }, [list.tasks]);

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('ganttChart.title')}</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">{t('ganttChart.empty')}</p>
        </CardContent>
      </Card>
    );
  }

  const todayOffset = projectStartDate ? differenceInDays(new Date(), projectStartDate) : -1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('ganttChart.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: '100%', height: chartData.length * 50 + 60 }}>
          <ResponsiveContainer>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              barCategoryGap="35%"
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis 
                type="number" 
                domain={[0, projectDuration]} 
                tickFormatter={(tick) => format(addDays(projectStartDate!, tick), 'dd/MM')}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={150} 
                tick={<CustomYAxisTick />}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<GanttTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
              {todayOffset >= 0 && todayOffset <= projectDuration && (
                <ReferenceLine x={todayOffset} stroke="hsl(var(--destructive))" strokeDasharray="3 3">
                   <text x={todayOffset} y="95%" dy={15} fill="hsl(var(--destructive))" textAnchor="middle">{t('ganttChart.today')}</text>
                </ReferenceLine>
              )}
              <Bar dataKey="range" fill="hsl(var(--primary))" radius={[4, 4, 4, 4]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}