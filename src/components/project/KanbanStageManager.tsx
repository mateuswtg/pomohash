import { useState, useEffect } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TaskList } from '@/components/pomodoro/TodoList';
import { KanbanStage } from '@/components/pomodoro/TaskItem';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';
import { SortableStageItem } from '@/components/project/SortableStageItem';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface KanbanStageManagerProps {
  list: TaskList;
  onUpdate: () => void;
  children: React.ReactNode;
}

export function KanbanStageManager({ list, onUpdate, children }: KanbanStageManagerProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [stages, setStages] = useState<KanbanStage[]>([]);
  const [newStageName, setNewStageName] = useState('');

  useEffect(() => {
    if (list.stages) {
      setStages([...list.stages].sort((a, b) => a.position - b.position));
    }
  }, [list.stages, isOpen]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = stages.findIndex((s) => s.id === active.id);
      const newIndex = stages.findIndex((s) => s.id === over.id);
      const reorderedStages = arrayMove(stages, oldIndex, newIndex);
      setStages(reorderedStages);

      const updatePromises = reorderedStages.map((stage, index) =>
        supabase.from('kanban_stages').update({ position: index }).eq('id', stage.id)
      );
      const results = await Promise.all(updatePromises);
      const firstError = results.find((result) => result.error);

      if (firstError) {
        showError('Erro ao reordenar etapas.');
      } else {
        showSuccess('Etapas reordenadas.');
      }
      onUpdate();
    }
  };

  const handleAddStage = async () => {
    if (!newStageName.trim()) return;
    const maxPosition = stages.reduce((max, s) => Math.max(max, s.position), -1);
    const { data, error } = await supabase
      .from('kanban_stages')
      .insert({ list_id: list.id, name: newStageName, position: maxPosition + 1 })
      .select()
      .single();
    if (error) {
      showError('Erro ao adicionar etapa.');
    } else if (data) {
      setStages([...stages, data]);
      setNewStageName('');
      onUpdate();
    }
  };

  const handleRenameStage = async (stageId: string, newName: string) => {
    const { error } = await supabase.from('kanban_stages').update({ name: newName }).eq('id', stageId);
    if (error) {
      showError('Erro ao renomear etapa.');
    } else {
      onUpdate();
    }
  };

  const handleDeleteStage = async (stageId: string) => {
    const { count } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('stage_id', stageId);
    if (count !== null && count > 0) {
      showError('Não é possível excluir uma etapa que contém tarefas.');
      return;
    }
    const { error } = await supabase.from('kanban_stages').delete().eq('id', stageId);
    if (error) {
      showError('Erro ao excluir etapa.');
    } else {
      setStages(stages.filter((s) => s.id !== stageId));
      showSuccess('Etapa excluída.');
      onUpdate();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('kanbanStageManager.title')}</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={stages.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {stages.map((stage) => (
                  <SortableStageItem
                    key={stage.id}
                    stage={stage}
                    onRename={handleRenameStage}
                    onDelete={handleDeleteStage}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <div className="flex gap-2 pt-4 border-t">
            <Input
              placeholder={t('kanbanStageManager.newStagePlaceholder')}
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddStage()}
            />
            <Button onClick={handleAddStage}><Plus className="h-4 w-4 mr-2" /> {t('kanbanStageManager.addButton')}</Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>{t('kanbanStageManager.closeButton')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}