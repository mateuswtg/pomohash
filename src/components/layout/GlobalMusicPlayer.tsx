import { useRef } from 'react';
import { useMusic } from '@/context/MusicContext';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { Button } from '../ui/button';
import { X, Minimize2, Maximize2, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

export function GlobalMusicPlayer() {
  const { playerMode, setPlayerMode } = useMusic();
  const constraintsRef = useRef(null);
  const dragControls = useDragControls();

  const iframe = (
    <iframe
      src="https://www.lofi.cafe/"
      className="w-full h-full border-0 bg-black"
      title="Lofi Cafe Radio"
      allow="autoplay"
    />
  );

  const variants = {
    hidden: {
      opacity: 0,
      scale: 0.8,
      transition: { duration: 0.2 },
      pointerEvents: 'none' as const,
    },
    modal: {
      opacity: 1,
      scale: 1,
      width: '90vw',
      height: '80vh',
      maxWidth: '1024px',
      top: '50%',
      left: '50%',
      x: '-50%',
      y: '-50%',
      bottom: 'auto',
      right: 'auto',
      pointerEvents: 'auto' as const,
    },
    pip: {
      opacity: 1,
      scale: 1,
      width: '320px',
      height: '208px',
      top: 'auto',
      left: 'auto',
      x: 0,
      y: 0,
      bottom: '24px',
      right: '24px',
      pointerEvents: 'auto' as const,
    },
  };

  return (
    <div ref={constraintsRef} className="fixed inset-0 pointer-events-none z-50">
      <AnimatePresence>
        {playerMode === 'modal' && (
          <motion.div
            className="absolute inset-0 bg-black/50 pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlayerMode('pip')}
          />
        )}
      </AnimatePresence>

      <motion.div
        className="fixed flex flex-col bg-card shadow-2xl rounded-lg overflow-hidden"
        variants={variants}
        animate={playerMode}
        transition={{ type: 'spring', stiffness: 400, damping: 40 }}
        drag={playerMode === 'pip'}
        dragConstraints={constraintsRef}
        dragListener={false}
        dragControls={dragControls}
      >
        <motion.div
          className="bg-muted/50 p-1 flex justify-between items-center"
          onPointerDown={(e) => playerMode === 'pip' && dragControls.start(e)}
        >
          <div className={cn("flex items-center gap-1 text-muted-foreground", playerMode === 'pip' && "cursor-grab")}>
            <GripVertical className="h-5 w-5" />
            <span className="text-xs font-semibold">Lofi Music</span>
          </div>
          <div className="flex">
            {playerMode === 'pip' && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlayerMode('modal')}>
                <Maximize2 className="h-4 w-4" />
              </Button>
            )}
            {playerMode === 'modal' && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlayerMode('pip')}>
                <Minimize2 className="h-4 w-4" />
              </Button>
            )}
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPlayerMode('hidden')}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
        <div className="flex-grow">
          {iframe}
        </div>
      </motion.div>
    </div>
  );
}