import { useEffect, useState, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { PictureInPictureView } from '../pomodoro/PictureInPictureView';
import { PomodoroProvider } from '@/context/PomodoroContext';
import { ThemeProvider } from '@/context/ThemeProvider';
import { SettingsProvider } from '@/context/SettingsContext';

export function PipManager({ children }: { children: React.ReactNode }) {
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const rootRef = useRef<any>(null);

  const openPipWindow = useCallback(async () => {
    if (!('documentPictureInPicture' in window)) {
      console.log('Document Picture-in-Picture API is not supported.');
      return;
    }

    try {
      const newPipWindow = await (window.documentPictureInPicture as any).requestWindow({
        width: 300,
        height: 300,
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
      newPipWindow.document.body.appendChild(pipRootElement);
      newPipWindow.document.body.style.margin = '0';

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
        setPipWindow(null);
        if (rootRef.current) {
          rootRef.current.unmount();
          rootRef.current = null;
        }
      });

      setPipWindow(newPipWindow);
    } catch (error) {
      console.error('Failed to open PiP window:', error);
    }
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && !pipWindow) {
        openPipWindow();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (pipWindow) {
        pipWindow.close();
      }
    };
  }, [pipWindow, openPipWindow]);

  return <>{children}</>;
}