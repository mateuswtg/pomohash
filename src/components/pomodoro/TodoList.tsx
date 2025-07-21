import { useState, useMemo } from 'react';
import { AddTaskForm } from './AddTaskForm';
import { TaskItem, Task, KanbanStage, Assignee } from './TaskItem';
import { Separator } from "@/components/ui/separator";
import { AnimatePresence, motion } from 'framer-motion';
import { AddProjectTask } from '../project/AddProjectTask';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FilterSortBar, SortOption, StatusFilterOption } from './FilterSortBar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronRight } from 'lucide-react';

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
  onArchiveTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onTagsUpdate?: () => void;
}

export function TodoList({ list, onAddTask, onToggleTask, onDeleteTask, onArchiveTask, onUpdateTask, onTagsUpdate }: TodoListProps) {
  const { t } = useTranslation();
  const [sortOption, setSortOption] = useState<SortOption>('priority_desc');
  const [statusFilter, setStatusFilter] = useState<StatusFilterOption>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');

  const uniqueAssignees = useMemo(() => {
    const assignees = new Map<string, Assignee>();
    list.tasks.forEach(task => {
      task.assignees?.forEach(assignee => {
        if (!assignees.has(assignee.id)) {
          assignees.set(assignee.id, assignee);
        }
      });
    });
    return Array.from(assignees.values());
  }, [list.tasks]);

  const processedTasks = useMemo(() => {
    let tasks = [...list.tasks];

    // Filtering
    if (statusFilter !== 'all') {
      tasks = tasks.filter(task => task.completed === (statusFilter === 'completed'));
    }
    if (assigneeFilter !== 'all') {
      tasks = tasks.filter(task => task.assignees?.some(a => a.id === assigneeFilter));
    }

    // Sorting
    const priorityOrder: { [key: string]: number } = {
      urgent: 1,
      high: 2,
      medium: 3,
      low: 4,
      none: 5,
    };

    tasks.sort((a, b) => {
      switch (sortOption) {
        case 'priority_desc':
          return (priorityOrder[a.priority!] ?? 6) - (priorityOrder[b.priority!] ?? 6);
        case 'priority_asc':
          return (priorityOrder[b.priority!] ?? 0) - (priorityOrder[a.priority!] ?? 0);
        case 'start_date':
          return (a.start_date || 'z') > (b.start_date || 'z') ? 1 : -1;
        case 'end_date':
          return (a.end_date || 'z') > (b.end_date || 'z') ? 1 : -1;
        case 'created_at_asc':
          return (a.created_at || '') > (b.created_at || '') ? 1 : -1;
        case 'created_at_desc':
        default:
          return (a.created_at || '') < (b.created_at || '') ? 1 : -1;
      }
    });

    return tasks;
  }, [list.tasks, sortOption, statusFilter, assigneeFilter]);

  const groupedTasks = useMemo(() => {
    return processedTasks.reduce((acc, task) => {
      const category = task.category || 'Sem Categoria';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(task);
      return acc;
    }, {} as Record<string, Task[]>);
  }, [processedTasks]);

  const categories = Object.keys(groupedTasks).sort((a, b) => a === 'Sem Categoria' ? 1 : b === 'Sem Categoria' ? -1 : a.localeCompare(b));

  return (
    <div className="w-full">
      <Separator className="my-4" />
      <div className="space-y-4">
        {list.list_type === 'project' 
          ? <AddProjectTask list={list} onAddTask={onAddTask} />
          : <AddTaskForm onAddTask={(text) => onAddTask({ text })} />
        }
        <FilterSortBar
          sortOption={sortOption}
          onSortChange={setSortOption}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          assigneeFilter={assigneeFilter}
          onAssigneeFilterChange={setAssigneeFilter}
          assignees={uniqueAssignees}
        />
        <div className="space-y-2 pt-2">
          {processedTasks.length > 0 ? (
            categories.map(category => (
              <Collapsible key={category} defaultOpen className="space-y-2">
                <CollapsibleTrigger className="flex items-center gap-2 text-sm font-semibold text-muted-foreground w-full [&[data-state=open]>svg]:rotate-90">
                  <ChevronRight className="h-4 w-4 transition-transform duration-200" />
                  {category} ({groupedTasks[category].length})
                </CollapsibleTrigger>
                <CollapsibleContent className="pl-6 space-y-2">
                  <AnimatePresence>
                    {groupedTasks[category].map((task) => (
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
                          onArchiveTask={() => onArchiveTask(task.id)}
                          onUpdateTask={onUpdateTask}
                          onTagsUpdate={onTagsUpdate}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </CollapsibleContent>
              </Collapsible>
            ))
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