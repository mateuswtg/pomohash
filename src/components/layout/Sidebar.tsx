import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ModernModal, ModalHeader, ModalTitle, ModalBody, ModalFooter, ModalDescription } from '@/components/ui/ModernModal';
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
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [listToDelete, setListToDelete] = useState<TaskList | null>(null);
  const [newListName, setNewListName] = useState('');

  const handleCreate = () => {
    if (newListName.trim()) {
      onCreateList(newListName.trim());
      setNewListName('');
      setIsCreateOpen(false);
    }
  };

  const openDeleteModal = (list: TaskList) => {
    setListToDelete(list);
    setIsDeleteOpen(true);
  };

  const handleDelete = () => {
    if (listToDelete) {
      onDeleteList(listToDelete.id);
      setListToDelete(null);
      setIsDeleteOpen(false);
    }
  };

  return (
    <>
      <aside className={cn("h-full grid grid-rows-[auto_1fr_auto] bg-background/80 backdrop-blur-xl", className)}>
        {/* Header */}
        <div className="p-4 pb-2">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold px-2">Minhas Listas</h2>
            <Button variant="ghost" size="icon" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4" />
            </Button>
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
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 flex-shrink-0 opacity-0 group-hover:opacity-100"
                      onClick={() => openDeleteModal(list)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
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

      {/* Modals */}
      <ModernModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <ModalHeader>
          <ModalTitle>Criar Nova Lista</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <Label htmlFor="new-list-name">Nome da Lista</Label>
          <Input
            id="new-list-name"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="Ex: Estudos"
          />
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
          <Button onClick={handleCreate}>Criar</Button>
        </ModalFooter>
      </ModernModal>

      {listToDelete && (
        <ModernModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)}>
          <ModalHeader>
            <ModalTitle>Confirmar Exclusão</ModalTitle>
            <ModalDescription>
              Tem certeza que deseja excluir a lista "{listToDelete.name}"? Esta ação não pode ser desfeita.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setIsDeleteOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Excluir</Button>
          </ModalFooter>
        </ModernModal>
      )}
    </>
  );
}