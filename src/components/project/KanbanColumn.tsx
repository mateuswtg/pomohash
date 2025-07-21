import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components/pomodoro/TaskItem';
import { KanbanCard } from '@/components/project/KanbanCard';

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function KanbanColumn({ id, title, tasks, onTaskClick }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div className="w-72 flex-shrink-0">
      <h3 className="text-lg font-semibold mb-4 px-1">{title} ({tasks.length})</h3>
      <div ref={setNodeRef} className="bg-background/50 rounded-lg p-4 min-h-[400px]">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <KanbanCard key={task.id} task={task} onTaskClick={onTaskClick} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}