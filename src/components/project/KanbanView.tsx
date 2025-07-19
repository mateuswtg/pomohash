import { useMemo } from 'react';
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { KanbanColumn } from './KanbanColumn';

type Status = 'todo' | 'inprogress' | 'done';

interface KanbanViewProps {
  list: TaskList;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

const columns: { id: Status; title: string }[] = [
  { id: 'todo', title: 'A Fazer' },
  { id: 'inprogress', title: 'Em Andamento' },
  { id: 'done', title: 'Concluído' },
];

export function KanbanView({ list, onUpdateTask }: KanbanViewProps) {
  const tasksByStatus = useMemo(() => {
    const initial: Record<Status, Task[]> = { todo: [], inprogress: [], done: [] };
    return list.tasks.reduce((acc, task) => {
      const status = task.status || 'todo';
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(task);
      return acc;
    }, initial);
  }, [list.tasks]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    
    const activeTask = list.tasks.find(t => t.id === activeId);
    if (!activeTask) return;

    // Determine the container (column) the item was dropped into
    const overContainerId = over.data.current?.sortable?.containerId || over.id;
    const newStatus = columns.find(c => c.id === overContainerId)?.id;

    if (newStatus && activeTask.status !== newStatus) {
      onUpdateTask(activeId, { status: newStatus });
    }
  };

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="flex gap-6 overflow-x-auto p-2">
        {columns.map(column => (
          <KanbanColumn
            key={column.id}
            id={column.id}
            title={column.title}
            tasks={tasksByStatus[column.id]}
          />
        ))}
      </div>
    </DndContext>
  );
}