import { useEffect, Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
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
import { Skeleton } from "./components/ui/skeleton";
import { ViewProvider } from "./context/ViewContext";
import { PipManager } from "./components/layout/PipManager";

// Lazy loading das páginas
const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const SignUp = lazy(() => import("./pages/SignUp"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const UpdatePassword = lazy(() => import("./pages/UpdatePassword"));
const Profile = lazy(() => import("./pages/Profile"));
const SettingsPage = lazy(() => import("./pages/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Componente de loading otimizado
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="space-y-4 w-full max-w-md">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-8 w-3/4" />
    </div>
  </div>
);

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
  const { handleUpdateTask, fetchLists, activeList } = useTaskList();
  return (
    <TaskModalProvider onSaveTask={handleUpdateTask} onTagsUpdate={fetchLists} activeList={activeList}>
      <Suspense fallback={<PageLoader />}>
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
      </Suspense>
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
                      <ViewProvider>
                        <TaskListProvider>
                          <AuthHandler>
                            <PipManager>
                              <AppRoutes />
                            </PipManager>
                          </AuthHandler>
                        </TaskListProvider>
                      </ViewProvider>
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