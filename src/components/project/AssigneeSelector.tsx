import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, UserPlus } from 'lucide-react';
import { showError } from '@/utils/toast';
import { Assignee } from '@/components/pomodoro/TaskItem';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface AssigneeSelectorProps {
  listId: string;
  currentAssignee?: Assignee | null;
  onSelectAssignee: (assigneeId: string | null) => void;
}

export function AssigneeSelector({ listId, currentAssignee, onSelectAssignee }: AssigneeSelectorProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [members, setMembers] = useState<Assignee[]>([]);

  const fetchMembers = useCallback(async () => {
    const { data, error } = await supabase.rpc('get_list_members', { p_list_id: listId });
    if (error) {
      showError('Erro ao buscar membros do projeto.');
    } else {
      setMembers(data.map((m: any) => ({ id: m.user_id, username: m.username, full_name: m.full_name })));
    }
  }, [listId]);

  useEffect(() => {
    if (isOpen) {
      fetchMembers();
    }
  }, [isOpen, fetchMembers]);

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start">
          {currentAssignee ? (
            <>
              <Avatar className="mr-2 h-5 w-5">
                <AvatarFallback>{getInitials(currentAssignee.full_name)}</AvatarFallback>
              </Avatar>
              {currentAssignee.full_name}
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-4 w-4" />
              {t('assigneeSelector.buttonText')}
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder={t('assigneeSelector.searchPlaceholder')} />
          <CommandList>
            <CommandEmpty>{t('assigneeSelector.empty')}</CommandEmpty>
            <CommandGroup>
              <CommandItem onSelect={() => { onSelectAssignee(null); setIsOpen(false); }} className="cursor-pointer">
                <UserPlus className="mr-2 h-4 w-4" />
                {t('assigneeSelector.unassigned')}
              </CommandItem>
              {members.map((member) => (
                <CommandItem
                  key={member.id}
                  onSelect={() => {
                    onSelectAssignee(member.id);
                    setIsOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  <Avatar className="mr-2 h-5 w-5">
                    <AvatarFallback>{getInitials(member.full_name)}</AvatarFallback>
                  </Avatar>
                  <span>{member.full_name}</span>
                  {currentAssignee?.id === member.id && (
                    <Check className={cn("ml-auto h-4 w-4")} />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}