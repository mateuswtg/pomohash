import { useRef, useState, useCallback } from 'react';
import { useMusic } from '@/context/MusicContext';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { Button } from '../ui/button';
import { X, Minimize2, Maximize2, GripVertical, RefreshCw, Volume2 } from 'lucide-react';
import { Slider } from '../ui/slider';

export function GlobalMusicPlayer() {
  const { playerMode, setPlayerMode } = useMusic();
  const constraintsRef = useRef(null);
  const dragControls = useDragControls();
  const [iframeKey, setIframeKey] = useState(Date.now());
  const [volume, setVolume] = useState([70]);

  const handleRefresh = useCallback(() => {
    setIframeKey(Date.now());
  }, []);

  const handleVolumeChange = useCallback((newVolume: number[]) => {
    setVolume(newVolume);
    // Note: Volume control for iframe is limited, but we keep the UI for future enhancements
  }, []);

  const iframe = (
    <iframe
      key={iframeKey}
      src="https://www.lofi.cafe/"
      className="w-full h-full border-0 bg-black"
      title="Lofi Cafe Radio"
      allow="autoplay; encrypted-media"
      loading="lazy"
    />
  );

  return (
    <div ref={constraintsRef} className="fixed inset-0 pointer-events-none z-40">
      <AnimatePresence>
        {playerMode === 'modal' && (
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlayerMode('hidden')}
          >
            <motion.div
              className="relative w-[90vw] h-[80vh] max-w-4xl bg-card rounded-xl shadow-2xl overflow-hidden border"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-3 right-3 z-50 flex gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="bg-background/80 hover:bg-background/90 rounded-full backdrop-blur-sm" 
                  onClick={() => setPlayerMode('pip')}
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="bg-background/80 hover:bg-background/90 rounded-full backdrop-blur-sm" 
                  onClick={() => setPlayerMode('hidden')}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Header com controles */}
              <div className="absolute top-3 left-3 z-50 flex items-center gap-3 bg-background/80 backdrop-blur-sm rounded-full px-3 py-2">
                <Volume2 className="h-4 w-4 text-muted-foreground" />
                <Slider
                  value={volume}
                  onValueChange={handleVolumeChange}
                  max={100}
                  step={1}
                  className="w-20"
                />
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleRefresh}>
                  <RefreshCw className="h-3 w-3" />
                </Button>
              </div>
              
              {iframe}
            </motion.div>
          </motion.div>
        )}

        {playerMode === 'pip' && (
          <motion.div
            className="absolute bottom-6 left-6 w-80 h-52 bg-card rounded-xl shadow-2xl overflow-hidden pointer-events-auto flex flex-col border"
            drag
            dragConstraints={constraintsRef}
            dragListener={false}
            dragControls={dragControls}
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            whileHover={{ scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            <motion.div
              className="bg-muted/80 backdrop-blur-sm p-2 flex justify-between items-center cursor-grab border-b"
              onPointerDown={(e) => dragControls.start(e)}
              whileHover={{ backgroundColor: 'hsl(var(--muted))' }}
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
            <div className="flex-grow">
              {iframe}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}