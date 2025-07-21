import { TaskList } from '@/components/pomodoro/TodoList';
import { StatusPieChart } from './StatusPieChart';
import { AssigneeBarChart } from './AssigneeBarChart';

interface ProjectChartsViewProps {
  list: TaskList;
}

export function ProjectChartsView({ list }: ProjectChartsViewProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <StatusPieChart list={list} />
      <AssigneeBarChart list={list} />
    </div>
  );
}