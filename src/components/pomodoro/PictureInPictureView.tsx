import { usePomodoro } from '@/context/PomodoroContext';
import { useTheme } from '@/context/ThemeProvider';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useSettings } from '@/context/SettingsContext';

interface PictureInPictureViewProps {
  onClose: () => void;
}

export function PictureInPictureView({ onClose }: PictureInPictureViewProps) {
  const { time, mode, formatTime } = usePomodoro();
  const { settings } = useSettings();
  const { theme } = useTheme();

  const timeString = formatTime(time);

  const duration = useMemo(() => {
    return (settings[mode] || 0) * 60;
  }, [mode, settings]);

  const progress = duration > 0 ? (duration - time) / duration : 0;

  useEffect(() => {
    document.title = `${timeString} - Pomo#`;
  }, [timeString]);

  return (
    <div 
      className="w-full h-full flex flex-col items-center justify-center p-4 bg-background text-foreground"
      style={{
        '--primary-color': `hsl(${theme.primary})`,
        '--background-color': `hsl(var(--background-values))`
      } as React.CSSProperties}
    >
      <div className="relative w-48 h-48 flex items-center justify-center">
        <motion.svg className="absolute w-full h-full" viewBox="0 0 100 100">
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            stroke="hsl(var(--muted))"
            strokeWidth="8"
            fill="transparent"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            stroke="var(--primary-color)"
            strokeWidth="8"
            fill="transparent"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - progress}
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 1 - progress }}
            transition={{ duration: 0.5 }}
          />
        </motion.svg>
        <div className="z-10 text-center">
          <div className="text-4xl font-bold font-sans">{timeString}</div>
          <div className="text-sm uppercase tracking-wider text-muted-foreground">{mode}</div>
        </div>
      </div>
      <button 
        onClick={onClose} 
        className="absolute top-2 right-2 p-1 rounded-full hover:bg-muted"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}