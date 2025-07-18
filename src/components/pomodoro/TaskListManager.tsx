import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Share2, Trash2, Users, Settings } from 'lucide-react';
import { TaskList } from './TodoList';
import { ShareListDialog } from './ShareListDialog';
import { useAuth } from '@/context/AuthContext';
import { ListMembersManager } from './ListMembersManager';
import { ListSettingsDialog } from './ListSettingsDialog';
import { PomodoroSettings } from './SettingsDialog';
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from '@/components/ui/ModernModal';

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
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const activeList = lists.find(l => l.id === activeListId);

  const handleCreate = () => {
    if (newListName.trim()) {
      onCreateList(newListName.trim());
      setNewListName('');
      setIsCreateDialogOpen(false);
    }
  };

  const handleDelete = () => {
    if (activeList) {
      onDeleteList(activeList.id);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <>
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
            <Button variant="outline" size="icon" onClick={() => setIsMembersDialogOpen(true)}>
              <Users className="h-4 w-4" />
            </Button>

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
                <Button variant="destructive" size="icon" onClick={() => setIsDeleteDialogOpen(true)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </>
        )}

        <Button variant="outline" size="icon" onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Create List Modal */}
      <ModernModal isOpen={isCreateDialogOpen} onClose={() => setIsCreateDialogOpen(false)}>
        <ModalHeader>
          <ModalTitle>Criar Nova Lista de Tarefas</ModalTitle>
        </ModalHeader>
        <ModalBody>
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
        </ModalBody>
        <ModalFooter>
          <Button type="button" variant="secondary" onClick={() => setIsCreateDialogOpen(false)}>Cancelar</Button>
          <Button type="button" onClick={handleCreate}>Criar</Button>
        </ModalFooter>
      </ModernModal>

      {/* Members Modal */}
      {activeList && (
        <ModernModal isOpen={isMembersDialogOpen} onClose={() => setIsMembersDialogOpen(false)}>
          <ModalHeader>
            <ModalTitle>Membros da Lista</ModalTitle>
          </ModalHeader>
          <ModalBody>
            <ListMembersManager list={activeList} onClose={() => setIsMembersDialogOpen(false)} />
          </ModalBody>
        </ModernModal>
      )}

      {/* Delete List Modal */}
      {activeList && (
        <ModernModal isOpen={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)}>
          <ModalHeader>
            <ModalTitle>Tem certeza?</ModalTitle>
            <ModalDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente a lista "{activeList.name}" e todas as suas tarefas.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Excluir</Button>
          </ModalFooter>
        </ModernModal>
      )}
    </>
  );
}