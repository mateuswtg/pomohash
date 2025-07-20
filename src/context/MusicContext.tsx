import { createContext, useContext, useState, ReactNode } from 'react';
import { MusicTrack } from '@/lib/music';

interface MusicContextType {
  isPlayerOpen: boolean;
  isPipVisible: boolean;
  currentTrack: MusicTrack | null;
  openPlayer: () => void;
  closePlayer: () => void;
  enablePip: () => void;
  disablePip: () => void;
  setCurrentTrack: (track: MusicTrack | null) => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isPipVisible, setIsPipVisible] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);

  const openPlayer = () => setIsPlayerOpen(true);
  const closePlayer = () => setIsPlayerOpen(false);

  const enablePip = () => {
    setIsPlayerOpen(false);
    if (currentTrack) {
      setIsPipVisible(true);
    }
  };

  const disablePip = () => {
    setIsPipVisible(false);
    setCurrentTrack(null);
  };

  const value = {
    isPlayerOpen,
    isPipVisible,
    currentTrack,
    openPlayer,
    closePlayer,
    enablePip,
    disablePip,
    setCurrentTrack,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
    </MusicContext.Provider>
  );
}

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};