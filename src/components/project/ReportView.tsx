import { useMemo } from 'react';
import { TaskList } from '@/components/pomodoro/TodoList';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Archive } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';

interface ReportViewProps {
  list: TaskList;
  onArchive: () => void;
}

export function ReportView({ list, onArchive }: ReportViewProps) {
  const completedTasks = useMemo(() => {
    return list.tasks.filter(task => task.completed);
  }, [list.tasks]);

  const handleArchive = async () => {
    const { error } = await supabase.rpc('archive_completed_tasks', { p_list_id: list.id });
    if (error) {
      showError(`Erro ao arquivar tarefas: ${error.message}`);
    } else {
      showSuccess('Tarefas concluídas foram arquivadas.');
      onArchive(); // This will trigger a refetch
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Relatório de Tarefas Concluídas</CardTitle>
            <CardDescription>
              Aqui estão todas as tarefas marcadas como concluídas neste projeto.
            </CardDescription>
          </div>
          <Button onClick={handleArchive} disabled={completedTasks.length === 0}>
            <Archive className="mr-2 h-4 w-4" />
            Arquivar Concluídas
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {completedTasks.length > 0 ? (
          <ul className="space-y-2">
            {completedTasks.map(task => (
              <li key={task.id} className="text-sm p-2 rounded-md bg-muted/50 line-through text-muted-foreground">
                {task.text}
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhuma tarefa concluída para exibir.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}