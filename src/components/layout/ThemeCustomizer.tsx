import { Button } from '@/components/ui/button';
import { Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function ThemeCustomizer() {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/settings', { state: { defaultTab: 'appearance' } });
  };

  return (
    <Button variant="ghost" size="icon" onClick={handleClick}>
      <Palette className="h-5 w-5" />
    </Button>
  );
}