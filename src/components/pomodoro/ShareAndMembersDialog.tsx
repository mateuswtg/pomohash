import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus } from 'lucide-react';
import { TaskList } from '@/components/pomodoro/TodoList';
import { ListMembersManager } from '@/components/pomodoro/ListMembersManager';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { showError, showSuccess } from '@/utils/toast';
import { useTranslation } from 'react-i18next';

interface ShareAndMembersDialogProps {
  list: TaskList;
  onListUpdate: () => void;
  children: React.ReactNode;
}

function InviteForm({ list, onInviteSent }: { list: TaskList, onInviteSent: () => void }) {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const [inviteUsername, setInviteUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInvite = async () => {
    if (!inviteUsername.trim() || !currentUser) return;
    setLoading(true);

    const { data: userToInvite, error: findError } = await supabase.from('profiles').select('id').eq('username', inviteUsername.trim()).single();
    if (findError || !userToInvite) {
      showError(t('shareListDialog.inviteErrorUserNotFound'));
      setLoading(false);
      return;
    }
    if (userToInvite.id === currentUser.id) {
      showError(t('shareListDialog.inviteErrorSelf'));
      setLoading(false);
      return;
    }
    const { data: existingMember } = await supabase.from('list_members').select('user_id').eq('list_id', list.id).eq('user_id', userToInvite.id).single();
    if (existingMember) {
      showError(t('shareListDialog.inviteErrorAlreadyMember'));
      setLoading(false);
      return;
    }
    const { data: existingInvitation, error: selectError } = await supabase.from('list_invitations').select('id, status').eq('list_id', list.id).eq('invitee_id', userToInvite.id).single();
    if (selectError && selectError.code !== 'PGRST116') {
      showError(t('shareListDialog.inviteErrorCheck', { message: selectError.message }));
      setLoading(false);
      return;
    }
    if (existingInvitation) {
      if (existingInvitation.status === 'pending') {
        showSuccess(t('shareListDialog.inviteSuccessPending'));
      } else {
        const { error: updateError } = await supabase.from('list_invitations').update({ status: 'pending', inviter_id: currentUser.id }).eq('id', existingInvitation.id);
        if (updateError) { showError(t('shareListDialog.inviteErrorResend', { message: updateError.message })); } 
        else { showSuccess(t('shareListDialog.inviteSuccessResent', { username: inviteUsername })); setInviteUsername(''); onInviteSent(); }
      }
    } else {
      const { error: insertError } = await supabase.from('list_invitations').insert({ list_id: list.id, inviter_id: currentUser.id, invitee_id: userToInvite.id });
      if (insertError) { showError(t('shareListDialog.inviteErrorSend', { message: insertError.message })); } 
      else { showSuccess(t('shareListDialog.inviteSuccessSent', { username: inviteUsername })); setInviteUsername(''); onInviteSent(); }
    }
    setLoading(false);
  };

  return (
    <div className="grid gap-4 py-4">
      <p className="text-sm text-muted-foreground">{t('shareListDialog.description')}</p>
      <div className="grid gap-2">
        <Label htmlFor="username">{t('shareListDialog.usernameLabel')}</Label>
        <div className="flex items-center space-x-2">
          <Input id="username" value={inviteUsername} onChange={(e) => setInviteUsername(e.target.value)} placeholder={t('shareListDialog.usernamePlaceholder')} />
          <Button onClick={handleInvite} disabled={loading} size="icon" data-gtm-id="submit-share-invite"><UserPlus className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );
}

export function ShareAndMembersDialog({ list, onListUpdate, children }: ShareAndMembersDialogProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const isOwner = user?.id === list.owner_id;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('shareAndMembersDialog.title', { listName: list.name })}</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="members" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="members">{t('shareAndMembersDialog.membersTab')}</TabsTrigger>
            {isOwner && <TabsTrigger value="invite">{t('shareAndMembersDialog.inviteTab')}</TabsTrigger>}
          </TabsList>
          <TabsContent value="members" className="mt-4">
            <ListMembersManager list={list} onClose={() => setIsOpen(false)} onListUpdate={onListUpdate} />
          </TabsContent>
          {isOwner && (
            <TabsContent value="invite">
              <InviteForm list={list} onInviteSent={() => onListUpdate()} />
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}