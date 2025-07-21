import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { showError, showSuccess } from '@/utils/toast';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Member {
  user_id: string;
  username: string;
  full_name: string;
}

interface ListMembersManagerProps {
  list: TaskList;
  onClose: () => void;
  onListUpdate: () => void;
}

const broadcastUpdate = () => {
  const channel = supabase.channel('realtime-app');
  channel.send({
    type: 'broadcast',
    event: 'update',
    payload: { message: 'A change occurred' },
  });
};

export function ListMembersManager({ list, onClose, onListUpdate }: ListMembersManagerProps) {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc('get_list_members', { p_list_id: list.id });
    if (error) {
      showError(t('listMembersManager.errorFetchMembers'));
    } else {
      setMembers(data || []);
    }
    setLoading(false);
  }, [list.id, t]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleRemoveMember = async (memberId: string) => {
    const { error } = await supabase.rpc('remove_list_member_and_invitation', {
      p_list_id: list.id,
      p_user_id: memberId,
    });

    if (error) {
      showError(t('listMembersManager.errorRemoveMember', { message: error.message }));
    } else {
      showSuccess(t('listMembersManager.successRemoveMember'));
      fetchMembers(); // Refresh the list
      broadcastUpdate();
    }
  };

  const handleLeaveList = async () => {
    if (!currentUser) return;
    const { error } = await supabase.rpc('leave_list', { p_list_id: list.id });

    if (error) {
      showError(t('listMembersManager.errorLeaveList'));
    } else {
      showSuccess(t('listMembersManager.successLeaveList'));
      broadcastUpdate();
      onListUpdate();
      onClose();
    }
  };

  const getInitials = (name: string) => name.charAt(0).toUpperCase();

  const isOwner = currentUser?.id === list.owner_id;

  return (
    <div className="space-y-4">
      {loading ? (
        Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
      ) : (
        <div className="space-y-2">
          {members.map((member) => (
            <div key={member.user_id} className="flex items-center justify-between p-2 rounded-md hover:bg-accent">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{getInitials(member.username)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{member.full_name}</p>
                  <p className="text-sm text-muted-foreground">@{member.username}</p>
                </div>
              </div>
              {isOwner && member.user_id !== currentUser?.id && (
                <Button variant="ghost" size="icon" onClick={() => handleRemoveMember(member.user_id)} data-gtm-id={`click-remove-member-${member.user_id}`}>
                  <X className="h-4 w-4 text-red-500" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
      {!isOwner && (
        <Button variant="destructive" className="w-full" onClick={handleLeaveList} data-gtm-id="click-leave-list">
          {t('listMembersManager.leaveListButton')}
        </Button>
      )}
    </div>
  );
}