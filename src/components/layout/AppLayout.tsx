import { useState, useEffect } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { TaskList } from '../pomodoro/TodoList';
import { GridBackground } from './GridBackground';
import { usePomodoro } from '@/context/PomodoroContext';
import { GlobalMusicPlayer } from './GlobalMusicPlayer';
import { PomodoroTimer } from '../pomodoro/PomodoroTimer';

interface AppLayoutProps {
  children: React.ReactNode;
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
  onCreateList: (listName: string, listType: 'standard' | 'project') => void;
  onDeleteList: (listId: string) => void;
  isLoading: boolean;
  showInfo?: boolean;
}

export function AppLayout({ children, lists, activeListId, onSelectList, onCreateList, onDeleteList, isLoading, showInfo }: AppLayoutProps) {
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { time, mode, formatTime, toggleTimer } = usePomodoro();

  useEffect(() => {
    document.title = `${formatTime(time)} - ${mode === 'pomodoro' ? 'Foco' : 'Pausa'}`;
  }, [time, mode, formatTime]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        toggleTimer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTimer]);

  const sidebarContent = (
    <Sidebar
      lists={lists}
      activeListId={activeListId}
      onSelectList={(id) => {
        onSelectList(id);
        if (isMobile) setIsSidebarOpen(false);
      }}
      onCreateList={onCreateList}
      onDeleteList={onDeleteList}
      isLoading={isLoading}
      onNavigate={isMobile ? () => setIsSidebarOpen(false) : undefined}
    />
  );

  const mainContent = (
    <div className="pt-24 pb-10">
      <div className="flex flex-col items-center gap-8">
        <PomodoroTimer />
        <div className="w-full px-4 sm:px-6">
          {children}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <GridBackground>
        <div className="min-h-screen w-full">
          {isMobile ? (
            <div className="flex flex-col">
              <Header onMenuClick={() => setIsSidebarOpen(true)} showInfo={showInfo} lists={lists} />
              <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
                <SheetContent side="left" className="p-0 w-72 bg-background/80 backdrop-blur-xl border-r">
                  {sidebarContent}
                </SheetContent>
              </Sheet>
              <main>{mainContent}</main>
            </div>
          ) : (
            <div className="grid grid-cols-[280px_1fr]">
              <div className="border-r">{sidebarContent}</div>
              <div className="relative h-screen overflow-y-auto">
                <Header showInfo={showInfo} lists={lists} />
                <main>{mainContent}</main>
              </div>
            </div>
          )}
        </div>
      </GridBackground>
      <GlobalMusicPlayer />
    </>
  );
}