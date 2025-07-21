import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskItem, Task, KanbanStage } from '@/components/pomodoro/TaskItem';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from 'react-i18next';
import { ListMembersManager } from '@/components/pomodoro/ListMembersManager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useTaskList } from '@/context/TaskListContext';

export interface TaskList {
  id: string;
  name: string;
  owner_id: string;
  tasks: Task[];
  list_type: 'standard' | 'project';
  stages?: KanbanStage[];
  shared_timer_enabled?: boolean;
  members_can_control_timer?: boolean;
}

export interface TodoListProps {
  activeList: TaskList | null;
  onAddTask: (taskData: Partial<Task> & { text: string }) => Promise<void>;
  onToggleTask: (taskId: string) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onArchiveTask: (taskId: string) => Promise<void>;
  onArchiveCompleted: () => Promise<void>;
  onUpdateTask: (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => Promise<void>;
  onRenameList: (newName: string) => Promise<void>;
}

export function TodoList({
  activeList,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onArchiveTask,
  onArchiveCompleted,
  onRenameList
}: TodoListProps) {
  const { t } = useTranslation();
  const { fetchData } = useTaskList();
  const [newTaskText, setNewTaskText] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [listName, setListName] = useState(activeList?.name || '');

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      onAddTask({ text: newTaskText.trim() });
      setNewTaskText('');
    }
  };

  const handleTitleBlur = () => {
    setIsEditingTitle(false);
    if (activeList && listName !== activeList.name) {
      onRenameList(listName);
    }
  };

  if (!activeList) {
    return (
      <div className="p-4 bg-card rounded-lg shadow-lg h-full flex items-center justify-center">
        <p className="text-muted-foreground">{t('todoList.noListSelected')}</p>
      </div>
    );
  }

  const completedTasks = activeList.tasks.filter(task => task.completed);
  const incompleteTasks = activeList.tasks.filter(task => !task.completed);

  return (
    <div className="p-4 bg-card rounded-lg shadow-lg h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        {isEditingTitle ? (
          <Input
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => e.key === 'Enter' && handleTitleBlur()}
            autoFocus
            className="text-xl font-bold"
          />
        ) : (
          <h2 className="text-xl font-bold cursor-pointer" onClick={() => setIsEditingTitle(true)}>
            {activeList.name}
          </h2>
        )}
        <Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={onArchiveCompleted}>{t('todoList.archiveCompleted')}</DropdownMenuItem>
              <DialogTrigger asChild>
                <DropdownMenuItem>{t('todoList.manageMembers')}</DropdownMenuItem>
              </DialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('listMembersManager.title')}</DialogTitle>
            </DialogHeader>
            <ListMembersManager list={activeList} onClose={() => {}} onListUpdate={fetchData} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          placeholder={t('todoList.addTaskPlaceholder')}
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
        />
        <Button onClick={handleAddTask} size="icon">
          <PlusCircle className="h-5 w-5" />
        </Button>
      </div>

      <ScrollArea className="flex-grow">
        <div className="space-y-2">
          {incompleteTasks.map(task => (
            <TaskItem key={task.id} task={task} onToggleComplete={onToggleTask} onDeleteTask={onDeleteTask} onArchiveTask={onArchiveTask} />
          ))}
          {completedTasks.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">{t('todoList.completedTitle')} ({completedTasks.length})</h3>
              {completedTasks.map(task => (
                <TaskItem key={task.id} task={task} onToggleComplete={onToggleTask} onDeleteTask={onDeleteTask} onArchiveTask={onArchiveTask} />
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}