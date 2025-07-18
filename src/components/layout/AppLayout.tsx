import { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { TaskList } from '../pomodoro/TodoList';

interface AppLayoutProps {
  children: React.ReactNode;
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
  onCreateList: (listName: string) => void;
  onDeleteList: (listId: string) => void;
  isLoading: boolean;
  showInfo?: boolean;
}

export function AppLayout({ children, lists, activeListId, onSelectList, onCreateList, onDeleteList, isLoading, showInfo }: AppLayoutProps) {
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
    />
  );

  if (isMobile) {
    return (
      <div className="min-h-screen w-full bg-background">
        <Header onMenuClick={() => setIsSidebarOpen(true)} showInfo={showInfo} />
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetContent side="left" className="p-0 w-72 bg-transparent border-none">
            {sidebarContent}
          </SheetContent>
        </Sheet>
        <main className="pt-20">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background grid grid-cols-[280px_1fr]">
      <div className="border-r">
        {sidebarContent}
      </div>
      <div className="relative">
        <Header showInfo={showInfo} />
        <main className="pt-20">{children}</main>
      </div>
    </div>
  );
}