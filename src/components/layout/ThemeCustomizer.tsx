import { Button } from '@/components/ui/button';
import { Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ThemeCustomizerProps {
  onClick?: () => void;
}

export function ThemeCustomizer({ onClick }: ThemeCustomizerProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/settings', { state: { defaultTab: 'appearance' } });
    onClick?.();
  };

  return (
    <Button variant="ghost" size="icon" onClick={handleClick}>
      <Palette className="h-5 w-5" />
    </Button>
  );
}