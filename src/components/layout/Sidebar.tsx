import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Plus, Trash2 } from 'lucide-react';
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
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation, Trans } from 'react-i18next';
import { useIsMobile } from '@/hooks/use-mobile';
import { FeedbackButton } from '@/components/layout/FeedbackButton';
import { LanguageSelector } from '@/components/layout/LanguageSelector';
import { ThemeCustomizer } from '@/components/layout/ThemeCustomizer';
import { Notifications } from '@/components/layout/Notifications';
import { MyDayPopover } from '@/components/layout/MyDayPopover';
import { MusicPlayerButton } from '@/components/layout/MusicPlayerButton';
import { listTemplates, ListTemplate } from '@/lib/templates';

interface SidebarProps {
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
  onCreateList: (listName: string, templateId?: string) => void;
  onDeleteList: (listId: string) => void;
  isLoading: boolean;
  onNavigate?: () => void;
  className?: string;
}

export function Sidebar({ lists, activeListId, onSelectList, onCreateList, onDeleteList, isLoading, onNavigate, className }: SidebarProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<ListTemplate | null>(null);

  const handleSelectTemplate = (template: ListTemplate) => {
    setSelectedTemplate(template);
    setNewListName(template.name);
  };

  const handleCreate = () => {
    if (newListName.trim()) {
      onCreateList(newListName.trim(), selectedTemplate?.id);
      setNewListName('');
      setSelectedTemplate(null);
      setIsCreateOpen(false);
    }
  };

  const resetCreation = () => {
    setNewListName('');
    setSelectedTemplate(null);
  };

  const handleSelectList = (listId: string) => {
    onSelectList(listId);
    if (location.pathname !== '/') {
      navigate('/');
    }
    if (isMobile && onNavigate) {
      onNavigate();
    }
  };

  const showLoading = isLoading && lists.length === 0;
  const showEmptyState = !isLoading && lists.length === 0;
  const showLists = lists.length > 0;

  return (
    <aside className={cn("h-full flex flex-col bg-background/80 backdrop-blur-xl", className)}>
      {/* Header */}
      <div className="p-4 pb-2">
        <div className="px-2 mb-4">
          <Link to="/" className="text-2xl font-bold text-primary uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
            POMO#
          </Link>
        </div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold px-2">{t('sidebar.title')}</h2>
          {!isMobile && (
            <Popover open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" data-gtm-id="open-createlist-popover">
                  <Plus className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-96 mr-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedTemplate ? 'form' : 'templates'}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {selectedTemplate ? (
                      <div className="grid gap-4">
                        <div className="space-y-1">
                          <h4 className="font-medium leading-none">{t('sidebar.createFromTemplate', 'Criar lista "{{name}}"', { name: selectedTemplate.name })}</h4>
                          <p className="text-sm text-muted-foreground">{t('sidebar.giveListName', 'Dê um nome para sua nova lista.')}</p>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="new-list-name">{t('sidebar.listNameLabel', 'Nome da Lista')}</Label>
                          <Input
                            id="new-list-name"
                            value={newListName}
                            onChange={(e) => setNewListName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" onClick={resetCreation} data-gtm-id="click-createlist-back">{t('sidebar.backButton', 'Voltar')}</Button>
                          <Button onClick={handleCreate} data-gtm-id="submit-createlist">{t('sidebar.createListButton', 'Criar Lista')}</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid gap-4">
                        <div className="space-y-1">
                          <h4 className="font-medium leading-none">{t('sidebar.createNewList', 'Criar Nova Lista')}</h4>
                          <p className="text-sm text-muted-foreground">{t('sidebar.startFromScratch', 'Comece do zero ou use um modelo.')}</p>
                        </div>
                        <Button variant="outline" onClick={() => onCreateList(t('sidebar.newListDefault', 'Nova Lista'))} data-gtm-id="click-createlist-blank">
                          <Plus className="mr-2 h-4 w-4" /> {t('sidebar.blankList', 'Lista em Branco')}
                        </Button>
                        <div className="space-y-2 pt-2">
                          <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('sidebar.readyMadeTemplates')}</h5>
                          <div className="grid grid-cols-2 gap-2">
                            {listTemplates.map(template => (
                              <Button key={template.id} variant="ghost" className="h-auto p-3 flex flex-col gap-2 items-center justify-center" onClick={() => handleSelectTemplate(template)} data-gtm-id={`click-createlist-template-${template.id}`}>
                                <span className="text-2xl">{template.icon}</span>
                                <span className="text-xs text-center">{template.name}</span>
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </PopoverContent>
            </Popover>
          )}
        </div>

        {/* Mobile Create Button */}
        {isMobile && (
          <Popover open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <PopoverTrigger asChild>
              <Button className="w-full mb-4" size="sm" data-gtm-id="open-createlist-popover-mobile">
                <Plus className="mr-2 h-4 w-4" />
                {t('sidebar.createNewList', 'Criar Nova Lista')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 ml-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedTemplate ? 'form' : 'templates'}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  {selectedTemplate ? (
                    <div className="grid gap-4">
                      <div className="space-y-1">
                        <h4 className="font-medium leading-none">{t('sidebar.createFromTemplate', 'Criar lista "{{name}}"', { name: selectedTemplate.name })}</h4>
                        <p className="text-sm text-muted-foreground">{t('sidebar.giveListName', 'Dê um nome para sua nova lista.')}</p>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="new-list-name-mobile">{t('sidebar.listNameLabel', 'Nome da Lista')}</Label>
                        <Input
                          id="new-list-name-mobile"
                          value={newListName}
                          onChange={(e) => setNewListName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={resetCreation} data-gtm-id="click-createlist-back-mobile">{t('sidebar.backButton', 'Voltar')}</Button>
                        <Button onClick={handleCreate} data-gtm-id="submit-createlist-mobile">{t('sidebar.createListButton', 'Criar Lista')}</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      <div className="space-y-1">
                        <h4 className="font-medium leading-none">{t('sidebar.createNewList', 'Criar Nova Lista')}</h4>
                        <p className="text-sm text-muted-foreground">{t('sidebar.startFromScratch', 'Comece do zero ou use um modelo.')}</p>
                      </div>
                      <Button variant="outline" onClick={() => onCreateList(t('sidebar.newListDefault', 'Nova Lista'))} data-gtm-id="click-createlist-blank-mobile">
                        <Plus className="mr-2 h-4 w-4" /> {t('sidebar.blankList', 'Lista em Branco')}
                      </Button>
                      <div className="space-y-2 pt-2">
                        <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('sidebar.readyMadeTemplates')}</h5>
                        <div className="grid grid-cols-2 gap-2">
                          {listTemplates.map(template => (
                            <Button key={template.id} variant="ghost" className="h-auto p-3 flex flex-col gap-2 items-center justify-center" onClick={() => handleSelectTemplate(template)} data-gtm-id={`click-createlist-template-${template.id}-mobile`}>
                              <span className="text-2xl">{template.icon}</span>
                              <span className="text-xs text-center">{template.name}</span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </PopoverContent>
          </Popover>
        )}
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
              <Button onClick={() => setIsCreateOpen(true)} className="w-full" data-gtm-id="click-onboarding-createlist">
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
                      onClick={() => handleSelectList(list.id)}
                      data-gtm-id={`select-list-${list.id}`}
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
                        data-gtm-id={`open-deletelist-dialog-${list.id}`}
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
                        <AlertDialogAction onClick={() => onDeleteList(list.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" data-gtm-id={`submit-deletelist-${list.id}`}>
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
        <Trans i18nKey="sidebar.footer.text">
          Tool made by <a href="https://perhash.com.br" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Perhash</a>. Build yours today.
        </Trans>
      </div>
    </aside>
  );
}