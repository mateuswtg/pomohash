import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TodoList, TaskList as ITaskList } from '@/components/pomodoro/TodoList';
import { ActiveListHeader } from '@/components/pomodoro/ActiveListHeader';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { KanbanView } from '@/components/project/KanbanView';
import { TableView } from '@/components/project/TableView';
import { CalendarView } from '@/components/project/CalendarView';
import { ProjectChartsView } from '@/components/project/ProjectChartsView';
import { GanttChartView } from '@/components/project/GanttChartView';
import { DragEndEvent } from '@dnd-kit/core';
import { Task } from '@/components/pomodoro/TaskItem';
import { KanbanStageManager } from '@/components/project/KanbanStageManager';
import { Button } from '@/components/ui/button';
import { ReportView } from '@/components/project/ReportView';

const ProjectPageContent = () => {
  const {
    lists,
    setLists,
    activeList,
    activeListId,
    loading,
    setActiveListId,
    fetchLists,
    handleCreateList,
    handleDeleteList,
    handleAddTask,
    handleToggleTask,
    handleDeleteTask,
    handleUpdateTask,
    handleRenameList,
  } = useTaskLists();

  const { settings } = useSettings();
  const [activeTab, setActiveTab] = useState('list');

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || !activeList) return;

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
      setLists(updatedLists as ITaskList[]);
      handleUpdateTask(activeId, { stage_id: newStageId as string });
    }
  };

  if (!activeList) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Selecione um projeto para começar ou crie um novo.</p>
      </div>
    );
  }

  return (
    <AppLayout
      lists={lists}
      activeListId={activeListId}
      onSelectList={setActiveListId}
      onCreateList={handleCreateList}
      onDeleteList={handleDeleteList}
      isLoading={loading}
    >
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <ActiveListHeader 
              activeList={activeList}
              pomodoroSettings={settings}
              onRenameList={handleRenameList}
              onListSettingsChange={fetchLists}
            />
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="list" value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="flex justify-between items-center border-b">
                <TabsList className="border-b-0 p-0">
                  <TabsTrigger value="list">Tarefas</TabsTrigger>
                  <TabsTrigger value="kanban">Kanban</TabsTrigger>
                  <TabsTrigger value="table">Tabela</TabsTrigger>
                  <TabsTrigger value="calendar">Calendário</TabsTrigger>
                  <TabsTrigger value="charts">Gráficos</TabsTrigger>
                  <TabsTrigger value="gantt">Gantt</TabsTrigger>
                  <TabsTrigger value="report">Relatório</TabsTrigger>
                </TabsList>
                {activeTab === 'kanban' && (
                  <KanbanStageManager list={activeList} onUpdate={fetchLists}>
                    <Button variant="outline" size="sm">Gerenciar Etapas</Button>
                  </KanbanStageManager>
                )}
              </div>
              <TabsContent value="list" className="pt-4">
                <TodoList 
                  list={activeList} 
                  onAddTask={handleAddTask} 
                  onToggleTask={handleToggleTask} 
                  onDeleteTask={handleDeleteTask} 
                  onUpdateTask={handleUpdateTask}
                  onTagsUpdate={fetchLists}
                />
              </TabsContent>
              <TabsContent value="kanban" className="pt-4">
                <KanbanView list={activeList} onDragEnd={handleDragEnd} />
              </TabsContent>
              <TabsContent value="table" className="pt-4">
                <TableView list={activeList} onToggleTask={handleToggleTask} onUpdateTask={handleUpdateTask} />
              </TabsContent>
              <TabsContent value="calendar" className="pt-4">
                <CalendarView list={activeList} />
              </TabsContent>
              <TabsContent value="charts" className="pt-4">
                <ProjectChartsView list={activeList} />
              </TabsContent>
              <TabsContent value="gantt" className="pt-4">
                <GanttChartView list={activeList} />
              </TabsContent>
              <TabsContent value="report" className="pt-4">
                <ReportView list={activeList} onArchive={fetchLists} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

const ProjectPage = () => {
  return (
    <SettingsProvider>
      <ProjectPageContent />
    </SettingsProvider>
  );
};

export default ProjectPage;