import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import { SettingsProvider } from '@/context/SettingsContext';
import { TodayView } from '@/components/today/TodayView';
import { useNavigate } from 'react-router-dom';

const TodayContent = () => {
  const navigate = useNavigate();
  const {
    lists,
    loading,
    setActiveListId,
    handleCreateList,
    handleDeleteList,
    handleToggleTask,
    handleUpdateTask,
    handleDeleteTask,
  } = useTaskLists();

  const handleSelectList = (listId: string) => {
    // Define o ID da lista ativa, que é salvo no localStorage pelo hook
    setActiveListId(listId);
    // Navega para a página principal, que irá ler o ID da lista ativa e exibi-la
    navigate('/');
  };

  return (
    <AppLayout
      lists={lists}
      activeListId={null} // Nenhuma lista está ativa nesta página
      onSelectList={handleSelectList}
      onCreateList={handleCreateList}
      onDeleteList={handleDeleteList}
      isLoading={loading}
      showInfo={false}
    >
      <TodayView 
        lists={lists}
        isLoading={loading}
        onToggleTask={handleToggleTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
      />
    </AppLayout>
  );
}

const Today = () => {
  return (
    <SettingsProvider>
      <TodayContent />
    </SettingsProvider>
  );
};

export default Today;