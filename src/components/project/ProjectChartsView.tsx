import { TaskList } from '@/components/pomodoro/TodoList';
import { StatusPieChart } from './StatusPieChart';

interface ProjectChartsViewProps {
  list: TaskList;
}

export function ProjectChartsView({ list }: ProjectChartsViewProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <StatusPieChart tasks={list.tasks} />
      {/* Outros gráficos podem ser adicionados aqui no futuro */}
    </div>
  );
}