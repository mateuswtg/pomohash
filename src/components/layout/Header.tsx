import { useAuth } from '@/context/AuthContext';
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
import { LogOut, User as UserIcon, HelpCircle, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import { Notifications } from './Notifications';
import { ThemeCustomizer } from './ThemeCustomizer';
import { useIsMobile } from '@/hooks/use-mobile';

interface HeaderProps {
  onInfoClick?: () => void;
  onMenuClick?: () => void;
}

export function Header({ onInfoClick, onMenuClick }: HeaderProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getInitials = (email: string | undefined) => {
    if (!email) return 'U';
    return email[0].toUpperCase();
  }

  return (
    <header className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex justify-between items-center z-10">
      <div className="flex items-center gap-2">
        {isMobile && onMenuClick && (
          <Button variant="ghost" size="icon" onClick={onMenuClick}>
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <Link to="/" className="text-xl font-bold text-white">
          Pomodoro
        </Link>
      </div>
      <div className="flex items-center gap-1 sm:gap-2">
        <ThemeCustomizer />
        {onInfoClick && (
          <Button variant="ghost" size="icon" onClick={onInfoClick}>
            <HelpCircle className="h-5 w-5" />
          </Button>
        )}
        {user ? (
          <>
            <Notifications />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Avatar className="h-10 w-10 cursor-pointer">
                    <AvatarImage src={user.user_metadata?.avatar_url} alt={user.email} />
                    <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
                  </Avatar>
                </motion.button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">Logado como</p>
                    <p className="text-xs leading-none text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button onClick={() => navigate('/login')} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Fazer Login
            </Button>
          </motion.div>
        )}
      </div>
    </header>
  );
}