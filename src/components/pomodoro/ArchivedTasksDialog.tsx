import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Task } from './TaskItem';
import { showError, showSuccess } from '@/utils/toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ArchiveRestore } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ArchivedTasksDialogProps {
  listId: string;
  onUpdate: () => void;
  children: React.ReactNode;
}

export function ArchivedTasksDialog({ listId, onUpdate, children }: ArchivedTasksDialogProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [archivedTasks, setArchivedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchArchivedTasks = useCallback(async () => {
    if (!isOpen) return;
    setLoading(true);
    const { data, error } = await supabase.rpc('get_archived_tasks', { p_list_id: listId });
    if (error) {
      showError('Erro ao buscar tarefas arquivadas.');
    } else {
      setArchivedTasks(data || []);
    }
    setLoading(false);
  }, [listId, isOpen]);

  useEffect(() => {
    fetchArchivedTasks();
  }, [fetchArchivedTasks]);

  const handleUnarchive = async (taskId: string) => {
    const { error } = await supabase.from('tasks').update({ archived: false }).eq('id', taskId);
    if (error) {
      showError('Erro ao restaurar tarefa.');
    } else {
      showSuccess('Tarefa restaurada.');
      fetchArchivedTasks();
      onUpdate();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tarefas Arquivadas</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-2 max-h-96 overflow-y-auto">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
          ) : archivedTasks.length > 0 ? (
            archivedTasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-2 rounded-md hover:bg-accent">
                <span className="text-sm text-muted-foreground line-through">{task.text}</span>
                <Button variant="ghost" size="icon" onClick={() => handleUnarchive(task.id)}>
                  <ArchiveRestore className="h-4 w-4" />
                </Button>
              </div>
            ))
          ) : (
            <p className="text-center text-sm text-muted-foreground py-8">Nenhuma tarefa arquivada.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}