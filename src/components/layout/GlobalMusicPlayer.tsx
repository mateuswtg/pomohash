import { useRef, useState } from 'react';
import { useMusic } from '@/context/MusicContext';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { Button } from '../ui/button';
import { X, Minimize2, Maximize2, GripVertical, RefreshCw } from 'lucide-react';

export function GlobalMusicPlayer() {
  const { playerMode, setPlayerMode } = useMusic();
  const constraintsRef = useRef(null);
  const dragControls = useDragControls();
  const [iframeKey, setIframeKey] = useState(Date.now());

  const handleRefresh = () => {
    setIframeKey(Date.now());
  };

  const iframe = (
    <iframe
      key={iframeKey}
      src="https://www.lofi.cafe/"
      className="w-full h-full border-0 bg-black"
      title="Lofi Cafe Radio"
      allow="autoplay"
    />
  );

  return (
    <div ref={constraintsRef} className="fixed inset-0 pointer-events-none z-40">
      <AnimatePresence>
        {playerMode === 'modal' && (
          <motion.div
            className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlayerMode('hidden')}
          >
            <motion.div
              className="relative w-[90vw] h-[80vh] max-w-4xl bg-card rounded-lg shadow-2xl overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-2 right-2 z-50 flex gap-2">
                <Button variant="ghost" size="icon" className="bg-background/50 hover:bg-background/80 rounded-full" onClick={() => setPlayerMode('pip')}>
                  <Minimize2 className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="bg-background/50 hover:bg-background/80 rounded-full" onClick={() => setPlayerMode('hidden')}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              {iframe}
            </motion.div>
          </motion.div>
        )}

        {playerMode === 'pip' && (
          <motion.div
            className="absolute bottom-6 left-6 w-80 h-52 bg-card rounded-lg shadow-2xl overflow-hidden pointer-events-auto flex flex-col"
            drag
            dragConstraints={constraintsRef}
            dragListener={false}
            dragControls={dragControls}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
          >
            <motion.div
              className="bg-muted/50 p-1 flex justify-between items-center cursor-grab"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="flex items-center gap-1 text-muted-foreground">
                <GripVertical className="h-5 w-5" />
                <span className="text-xs font-semibold">Lofi Music</span>
              </div>
              <div className="flex">
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleRefresh}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlayerMode('modal')}>
                  <Maximize2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlayerMode('hidden')}>
                  <X className="h-4 w-4" />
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