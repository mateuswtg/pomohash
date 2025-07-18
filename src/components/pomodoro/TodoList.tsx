import { AddTaskForm } from './AddTaskForm';
import { TaskItem, Task } from './TaskItem';
import { Separator } from "@/components/ui/separator";
import { EditableText } from '@/components/ui/EditableText';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface TaskList {
  id: string;
  name: string;
  owner_id: string;
  tasks: Task[];
}

interface TodoListProps {
  list: TaskList;
  onAddTask: (taskText: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onRenameList: (newName: string) => void;
}

export function TodoList({ list, onAddTask, onToggleTask, onDeleteTask, onUpdateTask, onRenameList }: TodoListProps) {
  return (
    <div className="w-full">
        <Separator className="my-4" />
        <div className="space-y-4">
            <EditableText 
              tag="h3"
              initialValue={list.name}
              onSave={onRenameList}
              className="text-lg font-semibold text-center text-foreground"
              inputClassName="text-center"
            />
            <AddTaskForm onAddTask={onAddTask} />
            <ScrollArea className="h-40 w-full pr-4">
              <div className="space-y-2 pt-2">
                  {list.tasks && list.tasks.length > 0 ? (
                      list.tasks.map((task) => (
                          <TaskItem
                              key={task.id}
                              task={task}
                              onToggleComplete={() => onToggleTask(task.id)}
                              onDeleteTask={() => onDeleteTask(task.id)}
                              onUpdateTask={onUpdateTask}
                          />
                      ))
                  ) : (
                      <p className="text-center text-muted-foreground text-sm pt-4">
                          Adicione uma tarefa para começar!
                      </p>
                  )}
              </div>
            </ScrollArea>
        </div>
    </div>
  );
}