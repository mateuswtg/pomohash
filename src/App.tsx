import { useEffect } from 'react';
import { Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from './context/AuthContext';
import { TaskListProvider } from './context/TaskListContext';
import { supabase } from './integrations/supabase/client';
import { useTranslation } from 'react-i18next';
import { GTMProvider } from './context/GTMContext';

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
        // A lógica de fetch já é tratada pelo TaskListProvider
        // quando o `user` muda.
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

function App() {
  return (
    <GTMProvider>
      <AuthProvider>
        <TaskListProvider>
          <AppContent />
        </TaskListProvider>
      </AuthProvider>
    </GTMProvider>
  );
}

export default App;