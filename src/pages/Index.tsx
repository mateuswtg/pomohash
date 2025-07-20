import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { GridBackground } from "@/components/layout/GridBackground";
import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { PomodoroSettings } from '@/components/pomodoro/SettingsDialog';
import { ProjectView } from '@/components/project/ProjectView';

const IndexContent = () => {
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
    handleArchiveCompleted,
  } = useTaskLists();

  const { settings, setSettings } = useSettings();

  const handleSaveSettings = (newSettings: PomodoroSettings) => {
    setSettings(newSettings);
  };

  return (
    <AppLayout
      lists={lists}
      activeListId={activeListId}
      onSelectList={setActiveListId}
      onCreateList={handleCreateList}
      onDeleteList={handleDeleteList}
      isLoading={loading}
      showInfo={activeList?.list_type !== 'project'}
    >
      {activeList?.list_type === 'project' ? (
        <ProjectView
          key={activeListId}
          lists={lists}
          setLists={setLists}
          activeList={activeList}
          settings={settings}
          fetchLists={fetchLists}
          handleAddTask={handleAddTask}
          handleToggleTask={handleToggleTask}
          handleDeleteTask={handleDeleteTask}
          handleUpdateTask={handleUpdateTask}
          handleRenameList={handleRenameList}
          handleArchiveCompleted={handleArchiveCompleted}
        />
      ) : (
        <GridBackground>
          <PomodoroApp 
            key={activeListId}
            activeList={activeList}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onUpdateTask={handleUpdateTask}
            onRenameList={handleRenameList}
            onListSettingsChange={fetchLists}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onArchiveCompleted={handleArchiveCompleted}
          />
        </GridBackground>
      )}
    </AppLayout>
  );
}

const Index = () => {
  return (
    <SettingsProvider>
      <IndexContent />
    </SettingsProvider>
  );
};

export default Index;