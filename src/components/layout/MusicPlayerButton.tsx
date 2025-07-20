import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Music } from 'lucide-react';

export function MusicPlayerButton() {
  const navigate = useNavigate();

  return (
    <Button variant="ghost" size="icon" onClick={() => navigate('/music')}>
      <Music className="h-5 w-5" />
    </Button>
  );
}