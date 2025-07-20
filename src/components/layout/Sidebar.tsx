import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Plus, Trash2, List as ListIcon, KanbanSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from 'react-i18next';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useIsMobile } from '@/hooks/use-mobile';
import { FeedbackButton } from './FeedbackButton';
import { LanguageSelector } from './LanguageSelector';
import { ThemeCustomizer } from './ThemeCustomizer';
import { Notifications } from './Notifications';
import { MyDayPopover } from './MyDayPopover';
import { MusicPlayerButton } from './MusicPlayerButton';

interface SidebarProps {
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
  onCreateList: (listName: string, listType: 'standard' | 'project') => void;
  onDeleteList: (listId: string) => void;
  isLoading: boolean;
  onNavigate?: () => void;
  className?: string;
}

export function Sidebar({ lists, activeListId, onSelectList, onCreateList, onDeleteList, isLoading, onNavigate, className }: SidebarProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [listType, setListType] = useState<'standard' | 'project'>('standard');

  const handleCreate = () => {
    if (newListName.trim()) {
      onCreateList(newListName.trim(), listType);
      setNewListName('');
      setListType('standard');
      setIsCreateOpen(false);
    }
  };

  // Melhor lógica para determinar o estado de carregamento
  const showLoading = isLoading && lists.length === 0;
  const showEmptyState = !isLoading && lists.length === 0;
  const showLists = lists.length > 0;

  return (
    <aside className={cn("h-full flex flex-col bg-background/80 backdrop-blur-xl", className)}>
      {/* Header */}
      <div className="p-4 pb-2">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold px-2">{t('sidebar.title')}</h2>
          <Popover open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 mr-4">
              <div className="grid gap-4">
                <div className="space-y-1">
                  <h4 className="font-medium leading-none">{t('sidebar.createListPopover.title')}</h4>
                  <p className="text-sm text-muted-foreground">{t('sidebar.createListPopover.description')}</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="new-list-name">{t('sidebar.createListPopover.label')}</Label>
                  <Input
                    id="new-list-name"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                    placeholder={t('sidebar.createListPopover.placeholder')}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t('sidebar.listType')}</Label>
                  <RadioGroup defaultValue="standard" value={listType} onValueChange={(value) => setListType(value as 'standard' | 'project')} className="grid grid-cols-2 gap-2">
                    <Label htmlFor="standard" className="cursor-pointer rounded-md border-2 border-muted bg-popover p-3 flex flex-col items-center justify-center gap-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                      <RadioGroupItem value="standard" id="standard" className="sr-only" />
                      <ListIcon className="h-6 w-6" />
                      <span className="font-semibold">{t('sidebar.listTypeStandard')}</span>
                      <span className="text-xs text-center text-muted-foreground">{t('sidebar.listTypeStandardDesc')}</span>
                    </Label>
                    <Label htmlFor="project" className="cursor-pointer rounded-md border-2 border-muted bg-popover p-3 flex flex-col items-center justify-center gap-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                      <RadioGroupItem value="project" id="project" className="sr-only" />
                      <KanbanSquare className="h-6 w-6" />
                      <span className="font-semibold">{t('sidebar.listTypeProject')}</span>
                      <span className="text-xs text-center text-muted-foreground">{t('sidebar.listTypeProjectDesc')}</span>
                    </Label>
                  </RadioGroup>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>{t('sidebar.createListPopover.cancel')}</Button>
                  <Button onClick={handleCreate}>{t('sidebar.createListPopover.create')}</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Mobile Actions */}
      {isMobile && (
        <div className="px-4 pb-2 border-b">
          <div className="flex items-center justify-around bg-muted/50 p-1 rounded-md">
            <FeedbackButton />
            <LanguageSelector />
            <MusicPlayerButton onClick={onNavigate} />
            <ThemeCustomizer onClick={onNavigate} />
            <MyDayPopover lists={lists} />
            <Notifications />
          </div>
        </div>
      )}
      
      {/* Scrollable List */}
      <div className="flex-grow overflow-y-auto px-4 pt-2">
        <nav className="grid items-start gap-1">
          {showLoading && (
            <div className="space-y-2 pt-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          )}
          
          {showEmptyState && (
            <div className="text-center p-4 space-y-4">
              <p className="text-sm text-muted-foreground">{t('sidebar.onboarding.title')}</p>
              <Button onClick={() => setIsCreateOpen(true)} className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                {t('sidebar.onboarding.button')}
              </Button>
            </div>
          )}
          
          {showLists && (
            <AnimatePresence mode="popLayout">
              {lists.map((list) => (
                <motion.div
                  key={list.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="group grid grid-cols-[1fr_auto] items-center w-full rounded-lg"
                >
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full">
                    <Button
                      variant={activeListId === list.id && location.pathname !== '/today' ? 'secondary' : 'ghost'}
                      className="justify-start overflow-hidden text-left w-full"
                      onClick={() => onSelectList(list.id)}
                    >
                      <span className="truncate">{list.name}</span>
                    </Button>
                  </motion.div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('sidebar.deleteListDialog.title')}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t('sidebar.deleteListDialog.description', { listName: list.name })}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t('sidebar.deleteListDialog.cancel')}</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDeleteList(list.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          {t('sidebar.deleteListDialog.confirm')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-4 border-t text-center text-xs text-muted-foreground">
        Ferramenta feita por <a href="https://perhash.com.br" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Perhash</a>.
        <br />
        Construa a sua hoje.
      </div>
    </aside>
  );
}