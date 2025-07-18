import { useState } from 'react';
import { AddTaskForm } from './AddTaskForm';
import { TaskItem, Task } from './TaskItem';
import { Separator } from "@/components/ui/separator";

export function TodoList() {
  const [tasks, setTasks] = useState<Task[]>([]);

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
        <Separator className="my-6" />
        <div className="space-y-4">
            <h3 className="text-xl font-semibold text-center text-primary">Tarefas</h3>
            <AddTaskForm onAddTask={handleAddTask} />
            <div className="space-y-2 pt-2">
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
                        Você ainda não tem tarefas. Adicione uma para começar!
                    </p>
                )}
            </div>
        </div>
    </div>
  );
}