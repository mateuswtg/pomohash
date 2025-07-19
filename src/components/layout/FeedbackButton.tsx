import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { MessageSquare } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { pushToDataLayer } from '@/lib/gtm';
import { showSuccess } from '@/utils/toast';

export function FeedbackButton() {
  const [feedback, setFeedback] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = () => {
    if (feedback.trim()) {
      pushToDataLayer({
        event_name: 'feedback_submit',
        feedback_length: feedback.length,
      });
      console.log('Feedback submitted:', feedback);
      showSuccess('Obrigado pelo seu feedback!');
      setFeedback('');
      setIsOpen(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" data-gtm-id="open-feedback">
          <MessageSquare className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Feedback ou Sugestão</h4>
            <p className="text-sm text-muted-foreground">
              Adoramos ouvir nossos usuários!
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="feedback-text">Sua mensagem</Label>
            <Textarea
              id="feedback-text"
              placeholder="Digite seu feedback aqui..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </div>
          <Button onClick={handleSubmit} data-gtm-id="submit-feedback">Enviar Feedback</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}