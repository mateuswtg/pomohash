import { useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, UserPlus, X } from 'lucide-react';
import { Assignee } from '@/components/pomodoro/TaskItem';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';

interface AssigneeSelectorProps {
  members: Assignee[];
  selectedIds: string[];
  onSelectionChange: (assigneeIds: string[]) => void;
}

export function AssigneeSelector({ members, selectedIds, onSelectionChange }: AssigneeSelectorProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '';

  const handleSelect = (memberId: string) => {
    const newSelectedIds = selectedIds.includes(memberId)
      ? selectedIds.filter(id => id !== memberId)
      : [...selectedIds, memberId];
    onSelectionChange(newSelectedIds);
  };

  const selectedMembers = members.filter(m => selectedIds.includes(m.id));

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start h-auto min-h-10 py-1">
          <div className="flex flex-wrap items-center gap-1">
            {selectedMembers.length > 0 ? (
              selectedMembers.map(member => (
                <Badge key={member.id} variant="secondary" className="flex items-center gap-1 pr-1">
                  <Avatar className="mr-1 h-4 w-4">
                    <AvatarFallback className="text-xs">{getInitials(member.full_name)}</AvatarFallback>
                  </Avatar>
                  {member.full_name}
                </Badge>
              ))
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                {t('assigneeSelector.buttonText')}
              </>
            )}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder={t('assigneeSelector.searchPlaceholder')} />
          <CommandList>
            <CommandEmpty>{t('assigneeSelector.empty')}</CommandEmpty>
            <CommandGroup>
              {members.map((member) => (
                <CommandItem
                  key={member.id}
                  onSelect={() => handleSelect(member.id)}
                  className="cursor-pointer"
                >
                  <div
                    className={cn(
                      "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                      selectedIds.includes(member.id)
                        ? "bg-primary text-primary-foreground"
                        : "opacity-50 [&_svg]:invisible"
                    )}
                  >
                    <Check className="h-4 w-4" />
                  </div>
                  <Avatar className="mr-2 h-5 w-5">
                    <AvatarFallback>{getInitials(member.full_name)}</AvatarFallback>
                  </Avatar>
                  <span>{member.full_name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}