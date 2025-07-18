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
import { Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { showError, showSuccess } from '@/utils/toast';

interface Invitation {
  id: string;
  list_id: string;
  list_name: string | null;
  inviter_username: string;
}

export function Notifications() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);

  const fetchInvitations = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase.rpc('get_my_invitations');
    
    if (error) {
      showError("Erro ao buscar convites.");
    } else {
      setInvitations(data || []);
    }
  }, [user]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  useEffect(() => {
    if (!user) return;

    const handleInviteChange = (payload: any) => {
      fetchInvitations();
      if (payload.eventType === 'INSERT') {
        showSuccess("Você recebeu um novo convite!");
      }
    };

    const invitationsChannel = supabase
      .channel('public:list_invitations')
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
      supabase.removeChannel(invitationsChannel);
    };
  }, [user, fetchInvitations]);

  const handleResponse = async (invitation: Invitation, accept: boolean) => {
    if (!user) return;

    if (accept) {
      const { error: memberError } = await supabase
        .from('list_members')
        .insert({ list_id: invitation.list_id, user_id: user.id });

      if (memberError) {
        showError("Erro ao aceitar convite. Verifique suas permissões.");
        return;
      }
    }

    const { error: updateError } = await supabase
      .from('list_invitations')
      .update({ status: accept ? 'accepted' : 'declined' })
      .eq('id', invitation.id);
    
    if (updateError) {
      showError("Erro ao responder ao convite.");
    } else {
      showSuccess(`Convite ${accept ? 'aceito' : 'recusado'}!`);
      setInvitations(invs => invs.filter(i => i.id !== invitation.id));
      if (accept) {
        // Broadcast an event to tell other components to refetch lists AND switch to it
        supabase.channel('public-db-changes').send({
          type: 'broadcast',
          event: 'list-joined',
          payload: { listId: invitation.list_id },
        });
      }
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {invitations.length > 0 && (
            <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs">
              {invitations.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notificações</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {invitations.length > 0 ? (
          invitations.map(inv => (
            <DropdownMenuItem key={inv.id} onSelect={(e) => e.preventDefault()} className="flex flex-col items-start gap-2 p-2">
              <p className="text-sm whitespace-normal">
                <span className="font-semibold">{inv.inviter_username || 'Alguém'}</span> convidou você para a lista <span className="font-semibold">"{inv.list_name || 'excluída'}"</span>.
              </p>
              <div className="flex gap-2 self-end">
                <Button size="sm" variant="outline" onClick={() => handleResponse(inv, false)}>Recusar</Button>
                <Button size="sm" onClick={() => handleResponse(inv, true)} disabled={!inv.list_name}>Aceitar</Button>
              </div>
            </DropdownMenuItem>
          ))
        ) : (
          <p className="p-4 text-center text-sm text-muted-foreground">Nenhuma notificação nova.</p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}