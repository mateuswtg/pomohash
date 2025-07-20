import { useMusic } from '@/context/MusicContext';
import { Button } from '@/components/ui/button';
import { Music } from 'lucide-react';

export function MusicPlayerButton() {
  const { setIsPlayerVisible } = useMusic();

  return (
    <Button variant="ghost" size="icon" onClick={() => setIsPlayerVisible(true)}>
      <Music className="h-5 w-5" />
    </Button>
  );
}