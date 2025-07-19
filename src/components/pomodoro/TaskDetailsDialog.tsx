import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Task } from './TaskItem';
import { useTranslation } from 'react-i18next';

interface TaskDetailsDialogProps {
  task: Task;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (taskId: string, updates: Partial<Task>) => void;
  children: React.ReactNode;
}

export function TaskDetailsDialog({ task, isOpen, onOpenChange, onSave, children }: TaskDetailsDialogProps) {
  const { t } = useTranslation();

  const taskDetailsSchema = z.object({
    text: z.string().min(1, t('taskDetailsDialog.emptyTaskError')),
    notes: z.string().optional(),
    due_date: z.date().optional().nullable(),
  });
  
  type TaskDetailsFormValues = z.infer<typeof taskDetailsSchema>;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<TaskDetailsFormValues>({
    resolver: zodResolver(taskDetailsSchema),
    defaultValues: {
      text: task.text,
      notes: task.notes || '',
      due_date: task.due_date ? new Date(task.due_date) : null,
    },
  });

  const dueDate = watch('due_date');

  const onSubmit = (values: TaskDetailsFormValues) => {
    onSave(task.id, {
      ...values,
      due_date: values.due_date ? format(values.due_date, 'yyyy-MM-dd') : null,
    });
    onOpenChange(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none">{t('taskDetailsDialog.title')}</h4>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="text">{t('taskDetailsDialog.taskLabel')}</Label>
              <Input id="text" {...register('text')} />
              {errors.text && <p className="text-sm text-red-500">{errors.text.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">{t('taskDetailsDialog.notesLabel')}</Label>
              <Textarea id="notes" {...register('notes')} placeholder={t('taskDetailsDialog.notesPlaceholder')} />
            </div>
            <div className="grid gap-2">
              <Label>{t('taskDetailsDialog.dueDateLabel')}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : <span>{t('taskDetailsDialog.dueDatePlaceholder')}</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={dueDate || undefined} onSelect={(date) => setValue('due_date', date)} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>{t('taskDetailsDialog.cancelButton')}</Button>
              <Button type="submit">{t('taskDetailsDialog.saveButton')}</Button>
            </div>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}