import { useAuth } from '@/context/AuthContext';
import { useProfile } from '@/context/ProfileContext';
import { supabase } from '@/integrations/supabase/client';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, User as UserIcon, Menu, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { Notifications } from '@/components/layout/Notifications';
import { ThemeCustomizer } from '@/components/layout/ThemeCustomizer';
import { useIsMobile } from '@/hooks/use-mobile';
import { PomodoroInfo } from '@/components/pomodoro/PomodoroInfo';
import { useTranslation } from 'react-i18next';
import { LanguageSelector } from '@/components/layout/LanguageSelector';
import { FeedbackButton } from '@/components/layout/FeedbackButton';
import { MyDayPopover } from '@/components/layout/MyDayPopover';
import { TaskList } from '@/components/pomodoro/TodoList';
import { MusicPlayerButton } from '@/components/layout/MusicPlayerButton';

interface HeaderProps {
  showInfo?: boolean;
  onMenuClick?: () => void;
  lists: TaskList[];
}

export function Header({ showInfo = false, onMenuClick, lists }: HeaderProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getInitials = () => {
    if (profile?.full_name) {
      const names = profile.full_name.split(' ');
      const firstInitial = names[0]?.[0] || '';
      const lastInitial = names.length > 1 ? names[names.length - 1]?.[0] : '';
      return `${firstInitial}${lastInitial}`.toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return 'U';
  }

  return (
    <header className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex justify-between items-center z-20">
      {isMobile ? (
        <Button variant="ghost" size="icon" onClick={onMenuClick} data-gtm-id="open-mobile-menu">
          <Menu className="h-5 w-5" />
        </Button>
      ) : (
        <div /> 
      )}
      <div className="flex items-center gap-1 sm:gap-2">
        {!isMobile && (
          <>
            <FeedbackButton />
            <LanguageSelector />
            <MusicPlayerButton />
            <ThemeCustomizer />
            {showInfo && <PomodoroInfo />}
            {user && <MyDayPopover lists={lists} />}
            {user && <Notifications />}
          </>
        )}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} data-gtm-id="open-user-menu">
                <Avatar className="h-10 w-10 cursor-pointer">
                  <AvatarImage src={user.user_metadata?.avatar_url} alt={user.email} />
                  <AvatarFallback>{getInitials()}</AvatarFallback>
                </Avatar>
              </motion.button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{profile?.full_name || 'Usuário'}</p>
                  <p className="text-xs leading-none text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer" data-gtm-id="navigate-profile">
                <UserIcon className="mr-2 h-4 w-4" />
                <span>{t('header.profile')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/settings')} className="cursor-pointer" data-gtm-id="navigate-settings">
                <Settings className="mr-2 h-4 w-4" />
                <span>{t('header.settings', 'Configurações')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer" data-gtm-id="logout">
                <LogOut className="mr-2 h-4 w-4" />
                <span>{t('header.logout')}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button onClick={() => navigate('/login')} className="bg-primary hover:bg-primary/90 text-primary-foreground" data-gtm-id="navigate-login">
              {t('header.login')}
            </Button>
          </motion.div>
        )}
      </div>
    </header>
  );
}