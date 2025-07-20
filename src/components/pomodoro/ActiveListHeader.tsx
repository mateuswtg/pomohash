import { useState } from 'react';
import { TaskList } from './TodoList';
import { PomodoroSettings } from '@/context/SettingsContext';
import { EditableText } from '@/components/ui/EditableText';
import { Button } from '@/components/ui/button';
import { Share2, Users, Settings, Archive } from 'lucide-react';
import { ShareListDialog } from './ShareListDialog';
import { ListSettingsDialog } from './ListSettingsDialog';
import { useAuth } from '@/context/AuthContext';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { ListMembersManager } from './ListMembersManager';

interface ActiveListHeaderProps {
  activeList: TaskList;
  pomodoroSettings: PomodoroSettings;
  onRenameList: (newName: string) => void;
  onListSettingsChange: () => void;
  onArchiveCompleted: () => void;
}

export function ActiveListHeader({ activeList, pomodoroSettings, onRenameList, onListSettingsChange, onArchiveCompleted }: ActiveListHeaderProps) {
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
        {activeList.list_type === 'standard' && hasCompletedTasks && (
          <Button variant="ghost" size="icon" onClick={onArchiveCompleted}>
            <Archive className="h-5 w-5 text-muted-foreground" />
          </Button>
        )}
        {user && (
          <>
            <Popover open={isMembersOpen} onOpenChange={setIsMembersOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Users className="h-5 w-5 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <ListMembersManager list={activeList} onClose={() => setIsMembersOpen(false)} />
              </PopoverContent>
            </Popover>

            {isOwner && (
              <>
                <ListSettingsDialog list={activeList} pomodoroSettings={pomodoroSettings} onSettingsChange={onListSettingsChange}>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </ListSettingsDialog>
                <ShareListDialog list={activeList}>
                  <Button variant="ghost" size="icon">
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