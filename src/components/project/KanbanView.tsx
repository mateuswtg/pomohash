import { useState, useMemo } from 'react';
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Task } from '@/components/pomodoro/TaskItem';
import { KanbanColumn } from '@/components/project/KanbanColumn';
import { KanbanCard } from '@/components/project/KanbanCard';

interface KanbanViewProps {
  list: TaskList;
  onDragEnd: (event: DragEndEvent) => void;
  onTaskClick: (task: Task) => void;
}

export function KanbanView({ list, onDragEnd, onTaskClick }: KanbanViewProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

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

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = list.tasks.find(t => t.id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEndInternal = (event: DragEndEvent) => {
    setActiveTask(null);
    onDragEnd(event);
  };

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCenter} 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEndInternal}
    >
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
      <DragOverlay>
        {activeTask ? <KanbanCard task={activeTask} onTaskClick={() => {}} /> : null}
      </DragOverlay>
    </DndContext>
  );
}