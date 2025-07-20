import { useMusic } from '@/context/MusicContext';
import { Button } from '@/components/ui/button';
import { Music } from 'lucide-react';

interface MusicPlayerButtonProps {
  onClick?: () => void;
}

export function MusicPlayerButton({ onClick }: MusicPlayerButtonProps) {
  const { openPlayer } = useMusic();

  const handleClick = () => {
    openPlayer();
    onClick?.();
  };

  return (
    <Button variant="ghost" size="icon" onClick={handleClick}>
      <Music className="h-5 w-5" />
    </Button>
  );
}