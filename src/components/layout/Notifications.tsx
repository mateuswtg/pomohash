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
import { useTranslation, Trans } from 'react-i18next';
import { useTaskList } from "@/context/TaskListContext";

export interface Invitation {
  id: string;
  list_id: string;
  list_name: string | null;
  inviter_username: string;
}

export function Notifications() {
  const { t } = useTranslation();
  const { invitations, handleInvitationResponse } = useTaskList();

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
                <Button size="sm" variant="outline" onClick={() => handleInvitationResponse(inv, false)} data-gtm-id={`click-decline-invite-${inv.id}`}>{t('notifications.declineButton')}</Button>
                <Button size="sm" onClick={() => handleInvitationResponse(inv, true)} disabled={!inv.list_name} data-gtm-id={`click-accept-invite-${inv.id}`}>{t('notifications.acceptButton')}</Button>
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