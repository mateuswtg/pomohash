import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Share2, Trash2, Users, Settings } from 'lucide-react';
import { TaskList } from './TodoList';
import { ShareListDialog } from './ShareListDialog';
import { useAuth } from '@/context/AuthContext';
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
import { ListMembersManager } from './ListMembersManager';
import { ListSettingsDialog } from './ListSettingsDialog';
import { PomodoroSettings } from './SettingsDialog';

interface TaskListManagerProps {
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
  onCreateList: (listName: string) => void;
  onDeleteList: (listId: string) => void;
  pomodoroSettings: PomodoroSettings;
  onListSettingsChange: () => void;
}

export function TaskListManager({ lists, activeListId, onSelectList, onCreateList, onDeleteList, pomodoroSettings, onListSettingsChange }: TaskListManagerProps) {
  const { user } = useAuth();
  const [newListName, setNewListName] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
  
  const activeList = lists.find(l => l.id === activeListId);

  const handleCreate = () => {
    if (newListName.trim()) {
      onCreateList(newListName.trim());
      setNewListName('');
      setIsCreateDialogOpen(false);
    }
  };

  return (
    <div className="w-full flex items-center gap-2">
      <Select value={activeListId ?? ''} onValueChange={onSelectList}>
        <SelectTrigger className="flex-1">
          <SelectValue placeholder="Selecione uma lista" />
        </SelectTrigger>
        <SelectContent>
          {lists.map((list) => (
            <SelectItem key={list.id} value={list.id}>
              {list.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {activeList && user && (
        <>
          <Dialog open={isMembersDialogOpen} onOpenChange={setIsMembersDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Users className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Membros da Lista</DialogTitle>
              </DialogHeader>
              <ListMembersManager list={activeList} onClose={() => setIsMembersDialogOpen(false)} />
            </DialogContent>
          </Dialog>

          {activeList.owner_id === user.id && (
            <>
              <ListSettingsDialog list={activeList} pomodoroSettings={pomodoroSettings} onSettingsChange={onListSettingsChange}>
                <Button variant="outline" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </ListSettingsDialog>
              <ShareListDialog list={activeList}>
                <Button variant="outline" size="icon">
                  <Share2 className="h-4 w-4" />
                </Button>
              </ShareListDialog>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação não pode ser desfeita. Isso excluirá permanentemente a lista "{activeList.name}" e todas as suas tarefas.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDeleteList(activeList.id)}>Excluir</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </>
      )}

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Criar Nova Lista de Tarefas</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="list-name">Nome da Lista</Label>
              <Input
                id="list-name"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Ex: Tarefas do Trabalho"
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">Cancelar</Button>
            </DialogClose>
            <Button type="button" onClick={handleCreate}>Criar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}