import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EditableText } from '@/components/ui/EditableText';
import { KanbanStage } from '@/components/pomodoro/TaskItem';

interface SortableStageItemProps {
  stage: KanbanStage;
  onRename: (stageId: string, newName: string) => void;
  onDelete: (stageId: string) => void;
}

export function SortableStageItem({ stage, onRename, onDelete }: SortableStageItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: stage.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 p-2 rounded-md bg-muted/50"
    >
      <button {...attributes} {...listeners} className="cursor-grab p-1">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </button>
      <EditableText
        tag="div"
        initialValue={stage.name}
        onSave={(newName) => onRename(stage.id, newName)}
        className="flex-grow font-medium"
        inputClassName="font-medium"
      />
      <Button variant="ghost" size="icon" onClick={() => onDelete(stage.id)}>
        <Trash2 className="h-4 w-4 text-red-500" />
      </Button>
    </div>
  );
}