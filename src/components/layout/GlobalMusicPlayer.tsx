import { useRef, useState, useCallback } from 'react';
import { useMusic } from '@/context/MusicContext';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { Button } from '../ui/button';
import { X, Minimize2, Maximize2, GripVertical, RefreshCw } from 'lucide-react';

export function GlobalMusicPlayer() {
  const { playerMode, setPlayerMode } = useMusic();
  const constraintsRef = useRef(null);
  const dragControls = useDragControls();
  const [iframeKey, setIframeKey] = useState(Date.now());

  const handleRefresh = useCallback(() => {
    setIframeKey(Date.now());
  }, []);

  return (
    <div ref={constraintsRef} className="fixed inset-0 pointer-events-none z-40">
      <AnimatePresence>
        {playerMode === 'modal' && (
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlayerMode('pip')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {playerMode !== 'hidden' && (
          <motion.div
            className="absolute bg-card rounded-xl shadow-2xl overflow-hidden pointer-events-auto flex flex-col border"
            drag={playerMode === 'pip'}
            dragConstraints={constraintsRef}
            dragListener={false}
            dragControls={dragControls}
            layout
            variants={{
              modal: {
                width: '90vw', height: '80vh', maxWidth: '1024px',
                top: '50%', left: '50%',
                x: '-50%', y: '-50%',
                bottom: 'auto',
              },
              pip: {
                width: '400px', height: '300px',
                bottom: '1.5rem', left: '1.5rem',
                top: 'auto', x: 0, y: 0,
              }
            }}
            animate={playerMode}
            initial="pip"
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* PiP Header */}
            <motion.div
              className="bg-muted/80 backdrop-blur-sm p-2 flex justify-between items-center cursor-grab border-b"
              onPointerDown={(e) => dragControls.start(e)}
              style={{ display: playerMode === 'pip' ? 'flex' : 'none' }}
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <GripVertical className="h-4 w-4" />
                <span className="text-xs font-semibold">Lofi Music</span>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleRefresh}>
                  <RefreshCw className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlayerMode('modal')}>
                  <Maximize2 className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlayerMode('hidden')}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </motion.div>

            {/* Modal Header */}
            <div className="absolute top-3 right-3 z-10 flex gap-2" style={{ display: playerMode === 'modal' ? 'flex' : 'none' }}>
              <Button variant="ghost" size="icon" className="bg-background/80 hover:bg-background/90 rounded-full backdrop-blur-sm" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="bg-background/80 hover:bg-background/90 rounded-full backdrop-blur-sm" onClick={() => setPlayerMode('pip')}>
                <Minimize2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="bg-background/80 hover:bg-background/90 rounded-full backdrop-blur-sm" onClick={() => setPlayerMode('hidden')}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* The persistent iframe */}
            <div className="flex-grow" style={{ minHeight: playerMode === 'pip' ? '250px' : '400px' }}>
              <iframe
                key={iframeKey}
                src="https://www.lofi.cafe/"
                className="w-full h-full border-0 bg-black"
                title="Lofi Cafe Radio"
                allow="autoplay; encrypted-media"
                loading="lazy"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}