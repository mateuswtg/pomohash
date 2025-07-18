import { TaskList } from './TodoList';
import { PomodoroSettings } from './SettingsDialog';
import { EditableText } from '@/components/ui/EditableText';
import { Button } from '@/components/ui/button';
import { Share2, Users, Settings } from 'lucide-react';
import { ShareListDialog } from './ShareListDialog';
import { ListSettingsDialog } from './ListSettingsDialog';
import { useAuth } from '@/context/AuthContext';

interface ActiveListHeaderProps {
  activeList: TaskList;
  pomodoroSettings: PomodoroSettings;
  onRenameList: (newName: string) => void;
  onListSettingsChange: () => void;
  onOpenMembers: () => void;
}

export function ActiveListHeader({ activeList, pomodoroSettings, onRenameList, onListSettingsChange, onOpenMembers }: ActiveListHeaderProps) {
  const { user } = useAuth();
  const isOwner = user?.id === activeList.owner_id;

  return (
    <div className="w-full flex justify-between items-center gap-4 px-1">
      <EditableText
        tag="h3"
        initialValue={activeList.name}
        onSave={onRenameList}
        className="text-xl font-semibold text-foreground truncate"
        inputClassName="text-xl"
      />
      {user && (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onOpenMembers}>
            <Users className="h-5 w-5 text-muted-foreground" />
          </Button>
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
        </div>
      )}
    </div>
  );
}