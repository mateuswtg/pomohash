import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { TaskList } from '@/components/pomodoro/TodoList';
import { GridBackground } from '@/components/layout/GridBackground';
import { usePomodoro } from '@/context/PomodoroContext';
import { GlobalMusicPlayer } from '@/components/layout/GlobalMusicPlayer';
import { useView } from '@/context/ViewContext';
import { PomodoroTimer } from '@/components/pomodoro/PomodoroTimer';
import { FocusListSelector } from '@/components/layout/FocusListSelector';
import { useTheme } from '@/context/ThemeProvider';
import { hslToHex, parseHslString } from '@/lib/utils';

interface AppLayoutProps {
  children: React.ReactNode;
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
  onCreateList: (listName: string, templateId?: string) => void;
  onDeleteList: (listId: string) => void;
  isLoading: boolean;
  showInfo?: boolean;
}

export function AppLayout({ children, lists, activeListId, onSelectList, onCreateList, onDeleteList, isLoading, showInfo }: AppLayoutProps) {
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { time, mode, formatTime, toggleTimer } = usePomodoro();
  const { viewMode } = useView();
  const { theme } = useTheme();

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

  useEffect(() => {
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!favicon) return;

    const hslParts = parseHslString(theme.primary);
    if (!hslParts) return;

    const hexColor = hslToHex(hslParts.h, hslParts.s, hslParts.l);

    const svgTemplate = `<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" rx="20" fill="${hexColor}"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-family="Impact, sans-serif" font-size="70" fill="white" dy=".05em">P</text></svg>`;

    const newFaviconHref = `data:image/svg+xml;base64,${btoa(svgTemplate)}`;
    
    if (favicon.href !== newFaviconHref) {
      favicon.href = newFaviconHref;
    }
  }, [theme]);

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

  const renderContent = () => {
    if (viewMode === 'timerOnly') {
      return (
        <GridBackground>
          <div className="flex items-center justify-center min-h-screen w-full p-4">
            <div className="w-full max-w-2xl">
              <PomodoroTimer />
            </div>
          </div>
        </GridBackground>
      );
    }
  
    if (viewMode === 'focus') {
      return (
        <GridBackground>
          <div className="flex flex-col items-center justify-center min-h-screen w-full gap-8 p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-2xl">
              <PomodoroTimer />
            </div>
            <FocusListSelector 
              lists={lists}
              activeListId={activeListId}
              onSelectList={onSelectList}
            />
            <div className="w-full max-w-4xl">
              {children}
            </div>
          </div>
        </GridBackground>
      );
    }
  
    return (
      <GridBackground>
        <div className="min-h-screen w-full">
          {isMobile ? (
            <>
              <Header onMenuClick={() => setIsSidebarOpen(true)} showInfo={showInfo} lists={lists} />
              <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
                <SheetContent side="left" className="p-0 w-72 bg-background/80 backdrop-blur-xl border-r">
                  {sidebarContent}
                </SheetContent>
              </Sheet>
              <main className="pt-16">{children}</main>
            </>
          ) : (
            <div className="grid grid-cols-[280px_1fr]">
              <div className="border-r">{sidebarContent}</div>
              <div className="relative">
                <Header showInfo={showInfo} lists={lists} />
                <main className="pt-20">{children}</main>
              </div>
            </div>
          )}
        </div>
      </GridBackground>
    );
  }

  return (
    <>
      {renderContent()}
      <GlobalMusicPlayer />
    </>
  );
}