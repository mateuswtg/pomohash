import { useState } from "react";
import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { useTaskList } from "@/context/TaskListContext";
import { PomodoroTimer } from "@/components/pomodoro/PomodoroTimer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarView } from "@/components/project/CalendarView";
import { useTaskModal } from "@/context/TaskModalContext";
import { useView } from "@/context/ViewContext";
import { useTranslation } from "react-i18next";

const Index = () => {
  const {
    activeList,
    activeListId,
    fetchLists,
    handleAddTask,
    handleToggleTask,
    handleDeleteTask,
    handleArchiveTask,
    handleUpdateTask,
    handleRenameList,
    handleArchiveCompleted,
  } = useTaskList();
  
  const { openModal } = useTaskModal();
  const { viewMode } = useView();
  const [tabMode, setTabMode] = useState('list');
  const { t } = useTranslation();

  const pomodoroAppComponent = (
    <PomodoroApp 
      key={activeListId}
      activeList={activeList}
      onAddTask={handleAddTask}
      onToggleTask={handleToggleTask}
      onDeleteTask={handleDeleteTask}
      onArchiveTask={handleArchiveTask}
      onUpdateTask={handleUpdateTask}
      onRenameList={handleRenameList}
      onListSettingsChange={fetchLists}
      onArchiveCompleted={handleArchiveCompleted}
      onTasksUpdate={fetchLists}
    />
  );

  if (viewMode === 'focus') {
    return (
      <div className="w-full max-w-2xl mx-auto">
        {pomodoroAppComponent}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl">
        <PomodoroTimer />
      </div>
      <div className="w-full max-w-4xl">
        <Tabs value={tabMode} onValueChange={setTabMode} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="list">{t('index.tabs.list')}</TabsTrigger>
            <TabsTrigger value="calendar">{t('index.tabs.calendar')}</TabsTrigger>
          </TabsList>
          <TabsContent value="list">
            <div className="w-full max-w-2xl mx-auto">
              {pomodoroAppComponent}
            </div>
          </TabsContent>
          <TabsContent value="calendar">
            {activeList && <CalendarView list={activeList} onTaskClick={openModal} />}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default Index;