import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface AddTaskFormProps {
  onAddTask: (taskText: string) => void;
}

export function AddTaskForm({ onAddTask }: AddTaskFormProps) {
  const { t } = useTranslation();
  const [taskText, setTaskText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (taskText.trim()) {
      onAddTask(taskText.trim());
      setTaskText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
      <Input
        id="add-task-input"
        type="text"
        placeholder={t('addTaskForm.placeholder')}
        value={taskText}
        onChange={(e) => setTaskText(e.target.value)}
        className="flex-1"
      />
      <Button type="submit" size="icon">
        <Plus className="h-4 w-4" />
      </Button>
    </form>
  );
}