import { TaskList } from '@/components/pomodoro/TodoList';
import { EditableText } from '@/components/ui/EditableText';
import { Button } from '@/components/ui/button';
import { Users, Archive, ArchiveX, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ArchivedTasksDialog } from '@/components/pomodoro/ArchivedTasksDialog';
import { ShareAndMembersDialog } from '@/components/pomodoro/ShareAndMembersDialog';

interface ActiveListHeaderProps {
  activeList: TaskList;
  onRenameList: (newName: string) => void;
  onArchiveCompleted: () => void;
  onTasksUpdate: () => void;
}

export function ActiveListHeader({ activeList, onRenameList, onArchiveCompleted, onTasksUpdate }: ActiveListHeaderProps) {
  const { user } = useAuth();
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
        <Button variant="ghost" size="icon" onClick={onTasksUpdate} data-gtm-id="click-refresh-list">
          <RefreshCw className="h-5 w-5 text-muted-foreground" />
        </Button>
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
          <ShareAndMembersDialog list={activeList} onListUpdate={onTasksUpdate}>
            <Button variant="ghost" size="icon" data-gtm-id="open-share-members-dialog">
              <Users className="h-5 w-5 text-muted-foreground" />
            </Button>
          </ShareAndMembersDialog>
        )}
      </div>
    </div>
  );
}