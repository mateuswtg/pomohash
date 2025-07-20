import { useMemo } from 'react';
import { DndContext, DragEndEvent, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { KanbanColumn } from './KanbanColumn';

interface KanbanViewProps {
  list: TaskList;
  onDragEnd: (event: DragEndEvent) => void;
  onTaskClick: (task: Task) => void;
}

export function KanbanView({ list, onDragEnd, onTaskClick }: KanbanViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const tasksByStage = useMemo(() => {
    const stagesMap: Record<string, Task[]> = {};
    if (list.stages) {
      list.stages.forEach(stage => {
        stagesMap[stage.id] = [];
      });
    }
    list.tasks.forEach(task => {
      if (task.stage_id && stagesMap[task.stage_id]) {
        stagesMap[task.stage_id].push(task);
      }
    });
    return stagesMap;
  }, [list.tasks, list.stages]);

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <div className="flex gap-6 overflow-x-auto p-2">
        {list.stages?.map(stage => (
          <KanbanColumn
            key={stage.id}
            id={stage.id}
            title={stage.name}
            tasks={tasksByStage[stage.id] || []}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>
    </DndContext>
  );
}