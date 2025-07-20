import { useState, useEffect, useCallback } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { showError, showSuccess } from '@/utils/toast';
import { useTranslation, Trans } from 'react-i18next';

interface Invitation {
  id: string;
  list_id: string;
  list_name: string | null;
  inviter_username: string;
}

const broadcastUpdate = () => {
  const channel = supabase.channel('realtime-app');
  channel.send({
    type: 'broadcast',
    event: 'update',
    payload: { message: 'A change occurred' },
  });
};

export function Notifications() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);

  const fetchInvitations = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase.rpc('get_my_invitations');
    
    if (error) {
      showError(t('notifications.errorFetch'));
    } else {
      setInvitations(data || []);
    }
  }, [user, t]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase.channel('realtime-app');
    
    const handleInviteChange = (payload: any) => {
      fetchInvitations();
      if (payload.eventType === 'INSERT') {
        showSuccess(t('notifications.successNewInvite'));
      }
    };

    const invitationsSubscription = channel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'list_invitations',
          filter: `invitee_id=eq.${user.id}`,
        },
        handleInviteChange
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchInvitations, t]);

  const handleResponse = async (invitation: Invitation, accept: boolean) => {
    if (!user) return;

    if (accept) {
      const { error: memberError } = await supabase
        .from('list_members')
        .insert({ list_id: invitation.list_id, user_id: user.id });

      if (memberError) {
        showError(t('notifications.errorAccept'));
        return;
      }
    }

    const { error: updateError } = await supabase
      .from('list_invitations')
      .update({ status: accept ? 'accepted' : 'declined' })
      .eq('id', invitation.id);
    
    if (updateError) {
      showError(t('notifications.errorRespond'));
    } else {
      showSuccess(accept ? t('notifications.successAccepted') : t('notifications.successDeclined'));
      setInvitations(invs => invs.filter(i => i.id !== invitation.id));
      broadcastUpdate();
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Users className="h-5 w-5" />
          {invitations.length > 0 && (
            <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs">
              {invitations.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>{t('notifications.title')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {invitations.length > 0 ? (
          invitations.map(inv => (
            <DropdownMenuItem key={inv.id} onSelect={(e) => e.preventDefault()} className="flex flex-col items-start gap-2 p-2">
              <p className="text-sm whitespace-normal">
                <Trans i18nKey="notifications.invitationText"
                  values={{ 
                    inviter: inv.inviter_username || t('notifications.inviterUnknown'),
                    listName: inv.list_name || t('notifications.listDeleted')
                  }}
                  components={[<span className="font-semibold" />, <></>, <span className="font-semibold" />]}
                />
              </p>
              <div className="flex gap-2 self-end">
                <Button size="sm" variant="outline" onClick={() => handleResponse(inv, false)} data-gtm-id={`click-decline-invite-${inv.id}`}>{t('notifications.declineButton')}</Button>
                <Button size="sm" onClick={() => handleResponse(inv, true)} disabled={!inv.list_name} data-gtm-id={`click-accept-invite-${inv.id}`}>{t('notifications.acceptButton')}</Button>
              </div>
            </DropdownMenuItem>
          ))
        ) : (
          <p className="p-4 text-center text-sm text-muted-foreground">{t('notifications.empty')}</p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}