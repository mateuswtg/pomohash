import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TodoList, TaskList as ITaskList } from '@/components/pomodoro/TodoList';
import { ActiveListHeader } from '@/components/pomodoro/ActiveListHeader';
import { KanbanView } from '@/components/project/KanbanView';
import { TableView } from '@/components/project/TableView';
import { CalendarView } from '@/components/project/CalendarView';
import { ProjectChartsView } from '@/components/project/ProjectChartsView';
import { GanttChartView } from '@/components/project/GanttChartView';
import { DragEndEvent } from '@dnd-kit/core';
import { KanbanStageManager } from '@/components/project/KanbanStageManager';
import { Button } from '@/components/ui/button';
import { ReportView } from '@/components/project/ReportView';
import { PomodoroSettings } from '../pomodoro/SettingsDialog';
import { Task } from '../pomodoro/TaskItem';
import { MiniPomodoro } from './MiniPomodoro';
import { useTranslation } from 'react-i18next';
import { TaskDetailsModal } from '../pomodoro/TaskDetailsModal';
import { FilterBar } from './FilterBar';
import useLocalStorage from '@/hooks/useLocalStorage';

interface ProjectViewProps {
  lists: ITaskList[];
  setLists: React.Dispatch<React.SetStateAction<ITaskList[]>>;
  activeList: ITaskList;
  settings: PomodoroSettings;
  fetchLists: () => void;
  handleAddTask: (taskData: Partial<Task> & { text: string; }) => void;
  handleToggleTask: (taskId: string) => void;
  handleDeleteTask: (taskId: string) => void;
  handleUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  handleRenameList: (newName: string) => void;
  handleArchiveCompleted: () => void;
}

export function ProjectView({
  lists,
  setLists,
  activeList,
  settings,
  fetchLists,
  handleAddTask,
  handleToggleTask,
  handleDeleteTask,
  handleUpdateTask,
  handleRenameList,
  handleArchiveCompleted,
}: ProjectViewProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useLocalStorage(`project-tab-${activeList.id}`, 'list');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(null);

  const filteredList = useMemo(() => {
    if (!activeList) return null;

    let filteredTasks = activeList.tasks;

    if (searchTerm) {
      filteredTasks = filteredTasks.filter(task =>
        task.text.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedAssignee) {
      filteredTasks = filteredTasks.filter(task => task.assignee?.id === selectedAssignee);
    }

    if (selectedTags.length > 0) {
      filteredTasks = filteredTasks.filter(task =>
        selectedTags.every(tagId =>
          task.tags?.some(taskTag => taskTag.id === tagId)
        )
      );
    }

    return { ...activeList, tasks: filteredTasks };
  }, [activeList, searchTerm, selectedTags, selectedAssignee]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedTags([]);
    setSelectedAssignee(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const newStageId = over.data.current?.sortable?.containerId || over.id;
    
    const activeTask = activeList.tasks.find(t => t.id === activeId);

    if (activeTask && newStageId && activeTask.stage_id !== newStageId) {
      const updatedLists = lists.map(list => {
        if (list.id === activeList.id) {
          return {
            ...list,
            tasks: list.tasks.map(task => 
              task.id === activeId ? { ...task, stage_id: newStageId as string } : task
            )
          };
        }
        return list;
      });
      setLists(updatedLists);
      handleUpdateTask(activeId, { stage_id: newStageId as string });
    }
  };

  if (!filteredList) return null;

  return (
    <>
      {editingTask && (
        <TaskDetailsModal
          isOpen={!!editingTask}
          onOpenChange={(isOpen) => !isOpen && setEditingTask(null)}
          task={editingTask}
          onSave={handleUpdateTask}
          onTagsUpdate={fetchLists}
        >
          <></>
        </TaskDetailsModal>
      )}
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start gap-4">
              <div className="flex-grow">
                <ActiveListHeader 
                  activeList={activeList}
                  pomodoroSettings={settings}
                  onRenameList={handleRenameList}
                  onListSettingsChange={fetchLists}
                  onArchiveCompleted={handleArchiveCompleted}
                />
              </div>
              <MiniPomodoro settings={settings} activeList={activeList} />
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="list" value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="flex flex-wrap justify-between items-center gap-4 border-b">
                <TabsList className="border-b-0 p-0 bg-transparent">
                  <TabsTrigger value="list">{t('projectView.tabTasks')}</TabsTrigger>
                  <TabsTrigger value="kanban">{t('projectView.tabKanban')}</TabsTrigger>
                  <TabsTrigger value="table">{t('projectView.tabTable')}</TabsTrigger>
                  <TabsTrigger value="calendar">{t('projectView.tabCalendar')}</TabsTrigger>
                  <TabsTrigger value="charts">{t('projectView.tabCharts')}</TabsTrigger>
                  <TabsTrigger value="gantt">{t('projectView.tabGantt')}</TabsTrigger>
                  <TabsTrigger value="report">{t('projectView.tabReport')}</TabsTrigger>
                </TabsList>
                {activeTab === 'kanban' && (
                  <KanbanStageManager list={activeList} onUpdate={fetchLists}>
                    <Button variant="outline" size="sm">{t('projectView.manageStages')}</Button>
                  </KanbanStageManager>
                )}
              </div>
              <FilterBar
                list={activeList}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                selectedTags={selectedTags}
                onTagChange={setSelectedTags}
                selectedAssignee={selectedAssignee}
                onAssigneeChange={setSelectedAssignee}
                onClearFilters={handleClearFilters}
              />
              <TabsContent value="list" className="pt-4">
                <TodoList 
                  list={filteredList} 
                  onAddTask={handleAddTask} 
                  onToggleTask={handleToggleTask} 
                  onDeleteTask={handleDeleteTask} 
                  onUpdateTask={handleUpdateTask}
                  onTagsUpdate={fetchLists}
                />
              </TabsContent>
              <TabsContent value="kanban" className="pt-4">
                <KanbanView list={filteredList} onDragEnd={handleDragEnd} onTaskClick={setEditingTask} />
              </TabsContent>
              <TabsContent value="table" className="pt-4">
                <TableView list={filteredList} onToggleTask={handleToggleTask} onUpdateTask={handleUpdateTask} onTaskClick={setEditingTask} onTagsUpdate={fetchLists} />
              </TabsContent>
              <TabsContent value="calendar" className="pt-4">
                <CalendarView list={filteredList} onTaskClick={setEditingTask} />
              </TabsContent>
              <TabsContent value="charts" className="pt-4">
                <ProjectChartsView list={filteredList} />
              </TabsContent>
              <TabsContent value="gantt" className="pt-4">
                <GanttChartView list={filteredList} />
              </TabsContent>
              <TabsContent value="report" className="pt-4">
                <ReportView list={filteredList} onArchive={fetchLists} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </>
  );
}