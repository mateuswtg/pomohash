import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

interface SidebarProps {
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
  onCreateList: (listName: string) => void;
  onDeleteList: (listId: string) => void;
  isLoading: boolean;
  className?: string;
}

export function Sidebar({ lists, activeListId, onSelectList, onCreateList, onDeleteList, isLoading, className }: SidebarProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newListName, setNewListName] = useState('');

  const handleCreate = () => {
    if (newListName.trim()) {
      onCreateList(newListName.trim());
      setNewListName('');
      setIsCreateOpen(false);
    }
  };

  return (
    <aside className={cn("h-full grid grid-rows-[auto_1fr_auto] bg-background/80 backdrop-blur-xl", className)}>
      {/* Header */}
      <div className="p-4 pb-2">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold px-2">Minhas Listas</h2>
          <Popover open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 mr-4">
              <div className="grid gap-4">
                <div className="space-y-1">
                  <h4 className="font-medium leading-none">Criar Nova Lista</h4>
                  <p className="text-sm text-muted-foreground">Dê um nome para sua nova lista.</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="new-list-name">Nome da Lista</Label>
                  <Input
                    id="new-list-name"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                    placeholder="Ex: Estudos"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
                  <Button onClick={handleCreate}>Criar</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      
      {/* Scrollable List */}
      <div className="overflow-y-auto px-4">
        <nav className="grid items-start gap-1">
          {isLoading ? (
            <div className="space-y-2 pt-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <AnimatePresence>
              {lists.map((list) => (
                <motion.div
                  key={list.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                  className="group grid grid-cols-[1fr_auto] items-center w-full rounded-lg"
                >
                  <Button
                    variant={activeListId === list.id ? 'secondary' : 'ghost'}
                    className="justify-start overflow-hidden text-left"
                    onClick={() => onSelectList(list.id)}
                  >
                    <span className="truncate">{list.name}</span>
                  </Button>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0 opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-60 mr-4">
                      <div className="grid gap-4">
                        <div className="space-y-1">
                          <h4 className="font-medium leading-none">Confirmar Exclusão</h4>
                          <p className="text-sm text-muted-foreground">
                            Excluir a lista "{list.name}"?
                          </p>
                        </div>
                        <Button variant="destructive" className="w-full" onClick={() => onDeleteList(list.id)}>
                          Sim, Excluir
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-4 border-t">
        <Link to="/" className="text-xl font-bold text-foreground px-2">
          Pomodoro
        </Link>
      </div>
    </aside>
  );
}