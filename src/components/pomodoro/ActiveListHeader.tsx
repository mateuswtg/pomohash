import { useState } from 'react';
import { TaskList } from './TodoList';
import { PomodoroSettings } from '@/context/SettingsContext';
import { EditableText } from '@/components/ui/EditableText';
import { Button } from '@/components/ui/button';
import { Share2, Users, Settings, Archive, ArchiveX } from 'lucide-react';
import { ShareListDialog } from './ShareListDialog';
import { ListSettingsDialog } from './ListSettingsDialog';
import { useAuth } from '@/context/AuthContext';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { ListMembersManager } from './ListMembersManager';
import { ArchivedTasksDialog } from './ArchivedTasksDialog';

interface ActiveListHeaderProps {
  activeList: TaskList;
  pomodoroSettings: PomodoroSettings;
  onRenameList: (newName: string) => void;
  onListSettingsChange: () => void;
  onArchiveCompleted: () => void;
  onTasksUpdate: () => void;
}

export function ActiveListHeader({ activeList, pomodoroSettings, onRenameList, onListSettingsChange, onArchiveCompleted, onTasksUpdate }: ActiveListHeaderProps) {
  const { user } = useAuth();
  const isOwner = user?.id === activeList.owner_id;
  const [isMembersOpen, setIsMembersOpen] = useState(false);
  const hasCompletedTasks = activeList.tasks.some(task => task.completed);

  return (
    <div className="w-full flex justify-between items-center gap-4 px-1">
      <EditableText
        tag="h3"
        initialValue={activeList.name}
        onSave={onRenameList}
        className="text-xl font-semibold text-foreground truncate"
        inputClassName="text-xl"
      />
      <div className="flex items-center gap-1">
        {hasCompletedTasks && (
          <Button variant="ghost" size="icon" onClick={onArchiveCompleted} data-gtm-id="click-archive-completed">
            <ArchiveX className="h-5 w-5 text-muted-foreground" />
          </Button>
        )}
        <ArchivedTasksDialog listId={activeList.id} onUpdate={onTasksUpdate}>
          <Button variant="ghost" size="icon" data-gtm-id="open-archived-tasks-dialog">
            <Archive className="h-5 w-5 text-muted-foreground" />
          </Button>
        </ArchivedTasksDialog>
        {user && (
          <>
            <Popover open={isMembersOpen} onOpenChange={setIsMembersOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" data-gtm-id="open-members-popover">
                  <Users className="h-5 w-5 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <ListMembersManager 
                  list={activeList} 
                  onClose={() => setIsMembersOpen(false)} 
                  onListUpdate={onTasksUpdate}
                />
              </PopoverContent>
            </Popover>

            {isOwner && (
              <>
                <ListSettingsDialog list={activeList} pomodoroSettings={pomodoroSettings} onSettingsChange={onListSettingsChange}>
                  <Button variant="ghost" size="icon" data-gtm-id="open-listsettings-dialog">
                    <Settings className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </ListSettingsDialog>
                <ShareListDialog list={activeList}>
                  <Button variant="ghost" size="icon" data-gtm-id="open-sharelist-dialog">
                    <Share2 className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </ShareListDialog>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}