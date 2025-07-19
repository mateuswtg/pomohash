import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';
import { UserPlus } from 'lucide-react';
import { TaskList } from './TodoList';
import { useAuth } from '@/context/AuthContext';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';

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

    const { data: userToInvite, error: findError } = await supabase.from('profiles').select('id').eq('username', inviteUsername.trim()).single();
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
    const { data: existingMember } = await supabase.from('list_members').select('user_id').eq('list_id', list.id).eq('user_id', userToInvite.id).single();
    if (existingMember) {
      showError('Este usuário já é um membro desta lista.');
      setLoading(false);
      return;
    }
    const { data: existingInvitation, error: selectError } = await supabase.from('list_invitations').select('id, status').eq('list_id', list.id).eq('invitee_id', userToInvite.id).single();
    if (selectError && selectError.code !== 'PGRST116') {
      showError(`Erro ao verificar convite: ${selectError.message}`);
      setLoading(false);
      return;
    }
    if (existingInvitation) {
      if (existingInvitation.status === 'pending') {
        showSuccess('Este usuário já tem um convite pendente.');
      } else {
        const { error: updateError } = await supabase.from('list_invitations').update({ status: 'pending', inviter_id: currentUser.id }).eq('id', existingInvitation.id);
        if (updateError) { showError(`Erro ao reenviar convite: ${updateError.message}`); } 
        else { showSuccess(`Convite reenviado para ${inviteUsername}!`); setInviteUsername(''); setIsOpen(false); }
      }
    } else {
      const { error: insertError } = await supabase.from('list_invitations').insert({ list_id: list.id, inviter_id: currentUser.id, invitee_id: userToInvite.id });
      if (insertError) { showError(`Erro ao enviar convite: ${insertError.message}`); } 
      else { showSuccess(`Convite enviado para ${inviteUsername}!`); setInviteUsername(''); setIsOpen(false); }
    }
    setLoading(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Convidar para "{list.name}"</h4>
            <p className="text-sm text-muted-foreground">Envie um convite para outro usuário colaborar.</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="username">Nome de usuário</Label>
            <div className="flex items-center space-x-2">
              <Input id="username" value={inviteUsername} onChange={(e) => setInviteUsername(e.target.value)} placeholder="Nome de usuário" />
              <Button onClick={handleInvite} disabled={loading} size="icon"><UserPlus className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}