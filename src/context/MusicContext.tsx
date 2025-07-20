import { createContext, useContext, useState, ReactNode } from 'react';

type PlayerMode = 'hidden' | 'modal' | 'pip';

interface MusicContextType {
  playerMode: PlayerMode;
  setPlayerMode: (mode: PlayerMode) => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [playerMode, setPlayerMode] = useState<PlayerMode>('hidden');

  const value = {
    playerMode,
    setPlayerMode,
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