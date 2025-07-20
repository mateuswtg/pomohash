import { createContext, useContext, useState, ReactNode } from 'react';
import { MusicTrack } from '@/lib/music';

interface MusicContextType {
  currentTrack: MusicTrack | null;
  setCurrentTrack: (track: MusicTrack | null) => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);

  const value = {
    currentTrack,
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