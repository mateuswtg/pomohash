import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TodoList } from '@/components/pomodoro/TodoList';
import { ActiveListHeader } from '@/components/pomodoro/ActiveListHeader';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { KanbanView } from '@/components/project/KanbanView';
import { TableView } from '@/components/project/TableView';
import { CalendarView } from '@/components/project/CalendarView';
import { ProjectChartsView } from '@/components/project/ProjectChartsView';
import { GanttChartView } from '@/components/project/GanttChartView';

const ProjectPageContent = () => {
  const {
    lists,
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
            <Tabs defaultValue="list" className="w-full">
              <TabsList>
                <TabsTrigger value="list">Tarefas</TabsTrigger>
                <TabsTrigger value="kanban">Kanban</TabsTrigger>
                <TabsTrigger value="table">Tabela</TabsTrigger>
                <TabsTrigger value="calendar">Calendário</TabsTrigger>
                <TabsTrigger value="charts">Gráficos</TabsTrigger>
                <TabsTrigger value="gantt">Gantt</TabsTrigger>
              </TabsList>
              <TabsContent value="list">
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
                <KanbanView list={activeList} onUpdateTask={handleUpdateTask} />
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