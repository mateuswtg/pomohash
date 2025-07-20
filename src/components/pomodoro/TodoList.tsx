import { AddTaskForm } from './AddTaskForm';
import { TaskItem, Task, KanbanStage } from './TaskItem';
import { Separator } from "@/components/ui/separator";
import { AnimatePresence, motion } from 'framer-motion';
import { AddProjectTask } from '../project/AddProjectTask';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface TaskList {
  id: string;
  name: string;
  owner_id: string;
  tasks: Task[];
  stages?: KanbanStage[];
  shared_timer_enabled?: boolean;
  members_can_control_timer?: boolean;
  list_type: 'standard' | 'project';
}

interface TodoListProps {
  list: TaskList;
  onAddTask: (taskData: Partial<Task> & { text: string }) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onTagsUpdate?: () => void;
}

export function TodoList({ list, onAddTask, onToggleTask, onDeleteTask, onUpdateTask, onTagsUpdate }: TodoListProps) {
  const { t } = useTranslation();
  
  return (
    <div className="w-full">
        <Separator className="my-4" />
        <div className="space-y-4">
            {list.list_type === 'project' 
              ? <AddProjectTask list={list} onAddTask={onAddTask} />
              : <AddTaskForm onAddTask={(text) => onAddTask({ text })} />
            }
            <div className="space-y-2 pt-2">
                {list.tasks && list.tasks.length > 0 ? (
                  <AnimatePresence>
                    {list.tasks.map((task) => (
                        <motion.div
                            key={task.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                        >
                            <TaskItem
                                task={task}
                                onToggleComplete={() => onToggleTask(task.id)}
                                onDeleteTask={() => onDeleteTask(task.id)}
                                onUpdateTask={onUpdateTask}
                                onTagsUpdate={onTagsUpdate}
                            />
                        </motion.div>
                    ))}
                  </AnimatePresence>
                ) : (
                  <EmptyState
                    icon={<ListPlus className="h-6 w-6" />}
                    title={t('todoList.empty.title')}
                    description={t('todoList.empty.description')}
                  />
                )}
            </div>
        </div>
    </div>
  );
}