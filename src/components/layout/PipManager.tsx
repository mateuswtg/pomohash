import { useEffect, useState, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { PictureInPictureView } from '@/components/pomodoro/PictureInPictureView';
import { PomodoroProvider } from '@/context/PomodoroContext';
import { ThemeProvider } from '@/context/ThemeProvider';
import { SettingsProvider } from '@/context/SettingsContext';

export function PipManager({ children }: { children: React.ReactNode }) {
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const rootRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const openPipWindow = useCallback(async () => {
    if (!('documentPictureInPicture' in window)) {
      console.log('Document Picture-in-Picture API is not supported.');
      return;
    }

    if (pipWindow) {
      console.log('PiP window already open');
      return;
    }

    try {
      console.log('Opening PiP window...');
      const newPipWindow = await (window.documentPictureInPicture as any).requestWindow({
        width: 320,
        height: 240,
      });

      // Copy stylesheets
      [...document.styleSheets].forEach((styleSheet) => {
        try {
          const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
          const style = newPipWindow.document.createElement('style');
          style.textContent = cssRules;
          newPipWindow.document.head.appendChild(style);
        } catch (e) {
          const link = newPipWindow.document.createElement('link');
          link.rel = 'stylesheet';
          link.type = styleSheet.type;
          link.media = styleSheet.media.mediaText;
          link.href = styleSheet.href!;
          newPipWindow.document.head.appendChild(link);
        }
      });

      const pipRootElement = newPipWindow.document.createElement('div');
      pipRootElement.id = 'pip-root';
      pipRootElement.style.width = '100%';
      pipRootElement.style.height = '100%';
      newPipWindow.document.body.appendChild(pipRootElement);
      newPipWindow.document.body.style.margin = '0';
      newPipWindow.document.body.style.padding = '0';

      rootRef.current = createRoot(pipRootElement);
      rootRef.current.render(
        <ThemeProvider>
          <SettingsProvider>
            <PomodoroProvider>
              <PictureInPictureView onClose={() => newPipWindow.close()} />
            </PomodoroProvider>
          </SettingsProvider>
        </ThemeProvider>
      );

      newPipWindow.addEventListener('pagehide', () => {
        console.log('PiP window closed');
        setPipWindow(null);
        if (rootRef.current) {
          rootRef.current.unmount();
          rootRef.current = null;
        }
      });

      setPipWindow(newPipWindow);
      console.log('PiP window opened successfully');
    } catch (error) {
      console.error('Failed to open PiP window:', error);
    }
  }, [pipWindow]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      console.log('Visibility changed:', document.visibilityState);
      
      if (document.visibilityState === 'hidden') {
        // Delay para evitar abrir PiP em mudanças rápidas de aba
        timeoutRef.current = setTimeout(() => {
          if (document.visibilityState === 'hidden' && !pipWindow) {
            console.log('Tab hidden for 500ms, opening PiP...');
            openPipWindow();
          }
        }, 500);
      } else if (document.visibilityState === 'visible') {
        // Cancelar timeout se voltou para a aba
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        
        // Fechar PiP se voltou para a aba principal
        if (pipWindow) {
          console.log('Tab visible, closing PiP...');
          pipWindow.close();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (pipWindow) {
        pipWindow.close();
      }
    };
  }, [pipWindow, openPipWindow]);

  return <>{children}</>;
}