import { useState } from 'react';
import { AddTaskForm } from './AddTaskForm';
import { TaskItem, Task } from './TaskItem';
import { Separator } from "@/components/ui/separator";
import { EditableText } from '@/components/ui/EditableText';

export function TodoList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [listTitle, setListTitle] = useState('Minhas Tarefas');

  const handleAddTask = (taskText: string) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: taskText,
      completed: false,
    };
    setTasks((prevTasks) => [...prevTasks, newTask]);
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };

  return (
    <div className="w-full">
        <Separator className="my-4" />
        <div className="space-y-4">
            <EditableText 
              tag="h3"
              initialValue={listTitle}
              onSave={setListTitle}
              className="text-lg font-semibold text-center text-foreground"
              inputClassName="text-center"
            />
            <AddTaskForm onAddTask={handleAddTask} />
            <div className="space-y-2 pt-2 max-h-40 overflow-y-auto">
                {tasks.length > 0 ? (
                    tasks.map((task) => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onToggleComplete={handleToggleComplete}
                            onDeleteTask={handleDeleteTask}
                        />
                    ))
                ) : (
                    <p className="text-center text-muted-foreground text-sm pt-4">
                        Adicione uma tarefa para começar!
                    </p>
                )}
            </div>
        </div>
    </div>
  );
}