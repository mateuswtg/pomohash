import { createContext, useContext, useState, ReactNode } from 'react';
import { MusicTrack } from '@/lib/music';
import useLocalStorage from '@/hooks/useLocalStorage';

interface MusicContextType {
  currentTrack: MusicTrack | null;
  setCurrentTrack: (track: MusicTrack | null) => void;
  isPlayerVisible: boolean;
  setIsPlayerVisible: (visible: boolean) => void;
  volume: number;
  setVolume: (volume: number) => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [isPlayerVisible, setIsPlayerVisible] = useState(false);
  const [volume, setVolume] = useLocalStorage<number>('music-player-volume', 50);

  const value = {
    currentTrack,
    setCurrentTrack,
    isPlayerVisible,
    setIsPlayerVisible,
    volume,
    setVolume,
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