import { TaskList } from '@/components/pomodoro/TodoList';
import { StatusPieChart } from '@/components/project/StatusPieChart';
import { AssigneeBarChart } from '@/components/project/AssigneeBarChart';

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