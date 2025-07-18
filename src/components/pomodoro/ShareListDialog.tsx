import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';
import { UserPlus } from 'lucide-react';
import { TaskList } from './TodoList';
import { useAuth } from '@/context/AuthContext';
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody } from '@/components/ui/ModernModal';

interface ShareListDialogProps {
  list: TaskList;
  children: React.ReactNode;
}

export function ShareListDialog({ list, children }: ShareListDialogProps) {
  const { user: currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [inviteUsername, setInviteUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInvite = async () => {
    if (!inviteUsername.trim() || !currentUser) return;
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
    
    if (userToInvite.id === currentUser.id) {
      showError('Você não pode convidar a si mesmo.');
      setLoading(false);
      return;
    }

    const { error: inviteError } = await supabase
      .from('list_invitations')
      .insert({
        list_id: list.id,
        inviter_id: currentUser.id,
        invitee_id: userToInvite.id,
      });

    if (inviteError) {
      if (inviteError.code === '23505') {
        showError('Este usuário já foi convidado ou já é membro desta lista.');
      } else {
        showError(`Erro ao enviar convite: ${inviteError.message}`);
      }
    } else {
      showSuccess(`Convite enviado para ${inviteUsername}!`);
      setInviteUsername('');
      setIsOpen(false);
    }
    setLoading(false);
  };

  return (
    <>
      <div onClick={() => setIsOpen(true)}>{children}</div>
      <ModernModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalHeader>
          <ModalTitle>Convidar para "{list.name}"</ModalTitle>
          <ModalDescription>
            Envie um convite para outro usuário colaborar nesta lista.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="flex items-center space-x-2">
            <Input
              value={inviteUsername}
              onChange={(e) => setInviteUsername(e.target.value)}
              placeholder="Nome de usuário do convidado"
            />
            <Button onClick={handleInvite} disabled={loading}>
              <UserPlus className="h-4 w-4 mr-2" />
              {loading ? 'Enviando...' : 'Convidar'}
            </Button>
          </div>
        </ModalBody>
      </ModernModal>
    </>
  );
}