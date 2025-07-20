import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import UpdatePassword from "./pages/UpdatePassword";
import Profile from "./pages/Profile";
import SettingsPage from "./pages/Settings";
import { AuthProvider } from "./context/AuthContext";
import { AuthHandler } from "@/components/auth/AuthHandler";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { ThemeProvider } from "./context/ThemeProvider";
import { ProfileProvider } from "./context/ProfileContext";
import { useTranslation } from "react-i18next";
import { SettingsProvider } from "./context/SettingsContext";
import { PomodoroProvider } from "./context/PomodoroContext";
import { MusicProvider } from "./context/MusicContext";
import { TaskModalProvider } from "./context/TaskModalContext";
import { TaskListProvider, useTaskList } from "./context/TaskListContext";
import { AppLayout } from "./components/layout/AppLayout";

const queryClient = new QueryClient();

const AppWithLayout = () => {
  const {
    lists,
    activeListId,
    loading,
    setActiveListId,
    handleCreateList,
    handleDeleteList,
  } = useTaskList();

  return (
    <AppLayout
      lists={lists}
      activeListId={activeListId}
      onSelectList={setActiveListId}
      onCreateList={handleCreateList}
      onDeleteList={handleDeleteList}
      isLoading={loading}
      showInfo={lists.find(l => l.id === activeListId)?.list_type !== 'project'}
    >
      <Outlet />
    </AppLayout>
  );
};

const AppRoutes = () => {
  const { handleUpdateTask, fetchLists } = useTaskList();
  return (
    <TaskModalProvider onSaveTask={handleUpdateTask} onTagsUpdate={fetchLists}>
      <Routes>
        {/* Public Routes without layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />
        
        {/* Routes with Layout */}
        <Route element={<AppWithLayout />}>
          <Route path="/" element={<Index />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </TaskModalProvider>
  );
};

const App = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.dir(i18n.language);
  }, [i18n, i18n.language]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <ProfileProvider>
                <SettingsProvider>
                  <PomodoroProvider>
                    <MusicProvider>
                      <TaskListProvider>
                        <AuthHandler>
                          <AppRoutes />
                        </AuthHandler>
                      </TaskListProvider>
                    </MusicProvider>
                  </PomodoroProvider>
                </SettingsProvider>
              </ProfileProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;