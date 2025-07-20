import { useMemo } from 'react';
import { DndContext, DragEndEvent, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { KanbanColumn } from './KanbanColumn';

type Status = 'todo' | 'inprogress' | 'done';

interface KanbanViewProps {
  list: TaskList;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onDragEnd: (event: DragEndEvent) => void;
}

const columns: { id: Status; title: string }[] = [
  { id: 'todo', title: 'A Fazer' },
  { id: 'inprogress', title: 'Em Andamento' },
  { id: 'done', title: 'Concluído' },
];

export function KanbanView({ list, onDragEnd }: KanbanViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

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

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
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