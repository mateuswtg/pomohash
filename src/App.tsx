import { useEffect, ReactNode } from 'react';
import { Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { TaskListProvider, useTaskList } from '@/context/TaskListContext';
import { supabase } from '@/integrations/supabase/client';
import { useTranslation } from 'react-i18next';
import { GTMProvider } from '@/context/GTMContext';
import { ThemeProvider } from '@/context/ThemeProvider';
import { SettingsProvider } from '@/context/SettingsContext';
import { ProfileProvider } from '@/context/ProfileContext';
import { PomodoroProvider } from '@/context/PomodoroContext';
import { ViewProvider } from '@/context/ViewContext';
import { MusicProvider } from '@/context/MusicContext';
import { TaskModalProvider } from '@/context/TaskModalContext';
import { TaskList } from './components/pomodoro/TodoList';
import { Task } from './components/pomodoro/TaskItem';

function AppContent() {
  const { i18n } = useTranslation();
  const { user } = useAuth();

  useEffect(() => {
    const savedLang = localStorage.getItem('i18nextLng');
    if (savedLang && i18n.language !== savedLang) {
      i18n.changeLanguage(savedLang);
    }
  }, [i18n]);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth event:', event);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [user]);

  return (
    <TooltipProvider>
      <Outlet />
      <Toaster />
    </TooltipProvider>
  );
}

interface AppWithTaskModalProviderProps {
  children: ReactNode;
}

function AppWithTaskModalProvider({ children }: AppWithTaskModalProviderProps) {
  const { handleUpdateTask, fetchData, activeList } = useTaskList();
  
  const handleSaveTask = (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => {
    handleUpdateTask(taskId, updates);
  };

  return (
    <TaskModalProvider onSaveTask={handleSaveTask} onTagsUpdate={fetchData} activeList={activeList}>
      {children}
    </TaskModalProvider>
  );
}

function App() {
  return (
    <GTMProvider>
      <ThemeProvider>
        <SettingsProvider>
          <AuthProvider>
            <ProfileProvider>
              <PomodoroProvider>
                <ViewProvider>
                  <MusicProvider>
                    <TaskListProvider>
                      <AppWithTaskModalProvider>
                        <AppContent />
                      </AppWithTaskModalProvider>
                    </TaskListProvider>
                  </MusicProvider>
                </ViewProvider>
              </PomodoroProvider>
            </ProfileProvider>
          </AuthProvider>
        </SettingsProvider>
      </ThemeProvider>
    </GTMProvider>
  );
}

export default App;