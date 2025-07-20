import { createContext, useContext, ReactNode, useEffect } from 'react';
import TagManager from 'react-gtm-module';

const GTMContext = createContext<null>(null);

export const useGTM = () => {
  return useContext(GTMContext);
};

interface GTMProviderProps {
  children: ReactNode;
}

const gtmId = import.meta.env.VITE_GTM_ID;

export const GTMProvider = ({ children }: GTMProviderProps) => {
  useEffect(() => {
    if (gtmId) {
      TagManager.initialize({ gtmId });
    }
  }, []);

  return (
    <GTMContext.Provider value={null}>
      {children}
    </GTMContext.Provider>
  );
};