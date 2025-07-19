import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { GridBackground } from "@/components/layout/GridBackground";
import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { PomodoroSettings } from '@/components/pomodoro/SettingsDialog';
import ProjectPage from './ProjectPage';

const PomodoroPageContent = () => {
  const {
    lists,
    activeList,
    activeListId,
    loading,
    setActiveListId,
    handleCreateList,
    handleDeleteList,
    handleAddTask,
    handleToggleTask,
    handleDeleteTask,
    handleUpdateTask,
    handleRenameList,
    fetchLists,
  } = useTaskLists();

  const { settings, setSettings } = useSettings();

  const handleSaveSettings = (newSettings: PomodoroSettings) => {
    setSettings(newSettings);
  };

  if (activeList?.list_type === 'project') {
    return <ProjectPage />;
  }

  return (
    <GridBackground>
      <AppLayout
        lists={lists}
        activeListId={activeListId}
        onSelectList={setActiveListId}
        onCreateList={handleCreateList}
        onDeleteList={handleDeleteList}
        isLoading={loading}
        showInfo
      >
        <PomodoroApp 
          key={activeListId} // Re-mount component when list changes
          activeList={activeList}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onUpdateTask={handleUpdateTask}
          onRenameList={handleRenameList}
          onListSettingsChange={fetchLists}
          settings={settings}
          onSaveSettings={handleSaveSettings}
        />
      </AppLayout>
    </GridBackground>
  );
}

const Index = () => {
  return (
    <SettingsProvider>
      <PomodoroPageContent />
    </SettingsProvider>
  );
};

export default Index;