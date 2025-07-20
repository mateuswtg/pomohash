import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Task } from './TaskItem';
import { useTranslation } from 'react-i18next';
import { TagManager } from './TagManager';
import { Separator } from '../ui/separator';
import { AssigneeSelector } from '../project/AssigneeSelector';

interface TaskDetailsModalProps {
  task: Task;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (taskId: string, updates: Partial<Task> & { assignee_id?: string | null }) => void;
  onTagsUpdate?: () => void;
  children: React.ReactNode;
}

export function TaskDetailsModal({ task, isOpen, onOpenChange, onSave, onTagsUpdate, children }: TaskDetailsModalProps) {
  const { t } = useTranslation();

  const taskDetailsSchema = z.object({
    text: z.string().min(1, t('taskDetailsDialog.emptyTaskError')),
    notes: z.string().optional(),
    start_date: z.date().optional().nullable(),
    end_date: z.date().optional().nullable(),
    assignee_id: z.string().optional().nullable(),
    priority: z.enum(['low', 'medium', 'high']).optional().nullable(),
  });
  
  type TaskDetailsFormValues = z.infer<typeof taskDetailsSchema>;

  const { register, handleSubmit, watch, control, formState: { errors } } = useForm<TaskDetailsFormValues>({
    resolver: zodResolver(taskDetailsSchema),
    defaultValues: {
      text: task.text,
      notes: task.notes || '',
      start_date: task.start_date ? new Date(task.start_date) : null,
      end_date: task.end_date ? new Date(task.end_date) : null,
      assignee_id: task.assignee?.id,
      priority: task.priority,
    },
  });

  const startDate = watch('start_date');
  const endDate = watch('end_date');

  const onSubmit = (values: TaskDetailsFormValues) => {
    onSave(task.id, {
      ...values,
      start_date: values.start_date ? format(values.start_date, 'yyyy-MM-dd') : null,
      end_date: values.end_date ? format(values.end_date, 'yyyy-MM-dd') : null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>{t('taskDetailsDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('taskDetailsDialog.description')}
          </DialogDescription>
        </DialogHeader>
        <form id="task-details-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="text">{t('taskDetailsDialog.taskLabel')}</Label>
            <Input id="text" {...register('text')} />
            {errors.text && <p className="text-sm text-red-500">{errors.text.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">{t('taskDetailsDialog.notesLabel')}</Label>
            <Textarea id="notes" {...register('notes')} placeholder={t('taskDetailsDialog.notesPlaceholder')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>{t('taskDetailsDialog.assigneeLabel')}</Label>
              <Controller
                control={control}
                name="assignee_id"
                render={({ field }) => (
                  <AssigneeSelector
                    listId={task.list_id}
                    currentAssignee={task.assignee}
                    onSelectAssignee={(assigneeId) => field.onChange(assigneeId)}
                  />
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label>{t('taskDetailsDialog.priorityLabel')}</Label>
              <Controller
                control={control}
                name="priority"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('taskDetailsDialog.priorityPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t('taskDetailsDialog.priorityLow')}</SelectItem>
                      <SelectItem value="medium">{t('taskDetailsDialog.priorityMedium')}</SelectItem>
                      <SelectItem value="high">{t('taskDetailsDialog.priorityHigh')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>{t('taskDetailsDialog.startDateLabel')}</Label>
              <Controller
                control={control}
                name="start_date"
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, "dd/MM/yy") : <span>{t('taskDetailsDialog.datePlaceholder')}</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus /></PopoverContent>
                  </Popover>
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label>{t('taskDetailsDialog.endDateLabel')}</Label>
              <Controller
                control={control}
                name="end_date"
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, "dd/MM/yy") : <span>{t('taskDetailsDialog.datePlaceholder')}</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus /></PopoverContent>
                  </Popover>
                )}
              />
            </div>
          </div>
          {onTagsUpdate && (
            <>
              <Separator className="my-4" />
              <div className="space-y-2">
                  <Label>{t('taskDetailsDialog.tagsLabel')}</Label>
                  <TagManager 
                      taskId={task.id}
                      listId={task.list_id}
                      assignedTags={task.tags || []}
                      onTagsUpdate={onTagsUpdate}
                  />
              </div>
            </>
          )}
        </form>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>{t('taskDetailsDialog.cancelButton')}</Button>
          <Button type="submit" form="task-details-form">{t('taskDetailsDialog.saveButton')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}