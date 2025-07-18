import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';
import { UserPlus, X } from 'lucide-react';
import { TaskList } from './TodoList';
import { useAuth } from '@/context/AuthContext';

interface ShareListDialogProps {
  list: TaskList;
  children: React.ReactNode;
}

interface Member {
  user_id: string;
  profile: {
    username: string;
  } | null;
}

export function ShareListDialog({ list, children }: ShareListDialogProps) {
  const { user: currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [inviteUsername, setInviteUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchMembers = async () => {
    const { data, error } = await supabase
      .from('list_members')
      .select('user_id, profile:profiles(username)')
      .eq('list_id', list.id);
    
    if (error) {
      showError('Erro ao buscar membros.');
    } else if (data) {
      setMembers(data as any);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMembers();
    }
  }, [isOpen, list.id]);

  const handleInvite = async () => {
    if (!inviteUsername.trim()) return;
    setLoading(true);

    const { data: userToInvite, error: findError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', inviteUsername.trim())
      .single();

    if (findError || !userToInvite) {
      showError('Usuário não encontrado.');
      setLoading(false);
      return;
    }

    const { error: inviteError } = await supabase
      .from('list_members')
      .insert({ list_id: list.id, user_id: userToInvite.id });

    if (inviteError) {
      showError('Erro ao convidar usuário. Ele já pode ser um membro.');
    } else {
      showSuccess(`${inviteUsername} foi convidado com sucesso!`);
      setInviteUsername('');
      fetchMembers();
    }
    setLoading(false);
  };

  const handleRemoveMember = async (userId: string) => {
    const { error } = await supabase
      .from('list_members')
      .delete()
      .eq('list_id', list.id)
      .eq('user_id', userId);

    if (error) {
      showError('Erro ao remover membro.');
    } else {
      showSuccess('Membro removido.');
      fetchMembers();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Compartilhar "{list.name}"</DialogTitle>
          <DialogDescription>
            Convide outros usuários para colaborar nesta lista de tarefas.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center space-x-2">
            <Input
              value={inviteUsername}
              onChange={(e) => setInviteUsername(e.target.value)}
              placeholder="Nome de usuário"
            />
            <Button onClick={handleInvite} disabled={loading}>
              <UserPlus className="h-4 w-4 mr-2" />
              Convidar
            </Button>
          </div>
          <div>
            <h4 className="text-sm font-medium mb-2">Membros</h4>
            <div className="space-y-2">
              {members.map(({ user_id, profile }) => (
                <div key={user_id} className="flex items-center justify-between bg-muted p-2 rounded-md">
                  <span>{profile?.username || 'Usuário desconhecido'}</span>
                  {list.owner_id === currentUser?.id && list.owner_id !== user_id && (
                     <Button variant="ghost" size="icon" onClick={() => handleRemoveMember(user_id)}>
                        <X className="h-4 w-4" />
                     </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}