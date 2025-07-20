import { createContext, useContext, useState, ReactNode } from 'react';

interface MusicContextType {
  isPlayerVisible: boolean;
  setIsPlayerVisible: (isVisible: boolean) => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [isPlayerVisible, setIsPlayerVisible] = useState(false);

  const value = {
    isPlayerVisible,
    setIsPlayerVisible,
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